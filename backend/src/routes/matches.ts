import { Router } from 'express';
import { z } from 'zod';
import { airtable } from '../airtable/airtableClient.js';
import { env } from '../env.js';
import { bot, buildConfirmKeyboard } from '../bot/bot.js';
import { createSetScores } from '../airtable/setScoresRepo.js';
import { telegramAuth } from '../middleware/telegramAuth.js';

const router = Router();

// Schema for creating a match.  Uses Zod to enforce that pair IDs and
// set scores are provided and valid.
const CreateMatchSchema = z.object({
  pair1Id: z.string(),
  pair2Id: z.string(),
  initiatedByPlayerId: z.string(),
  setScores: z
    .array(
      z.object({
        setNo: z.number().int().min(1).max(5),
        p1: z.number().int().min(0).max(7),
        p2: z.number().int().min(0).max(7)
      })
    )
    .min(1)
    .max(5)
});

// Endpoint to create a pending match.  It records the match in Airtable,
// stores the set scores in the Notes field as JSON for later confirmation,
// and sends a Telegram message to the opponent pair to confirm the result.
// Apply telegramAuth middleware only to the creation route.  Confirmation is handled by the bot.
router.post('/', telegramAuth, async (req, res, next) => {
  try {
    const body = CreateMatchSchema.parse(req.body);
    const { pair1Id, pair2Id, initiatedByPlayerId, setScores } = body;

    // Compose the human‑readable score string (e.g. "6-4 7-5")
    const scoreStr = setScores.map((s) => `${s.p1}-${s.p2}`).join(' ');

    const matchPayload = {
      records: [
        {
          fields: {
            'Pair 1': [pair1Id],
            'Pair 2': [pair2Id],
            'Initiated By': [initiatedByPlayerId],
            Status: 'PENDING',
            Score: scoreStr,
            Notes: JSON.stringify({ setScores })
          }
        }
      ]
    };

    const { data: created } = await airtable.post<{ records: { id: string; fields: any }[] }>(
      `/${env.AIRTABLE_TABLE_MATCHES}`,
      matchPayload
    );
    const matchRecord = created.records[0];

    // Lookup opponent players via the pair record.  We assume the pair has
    // two linked player IDs under fields 'Player 1' and 'Player 2'.
    const { data: pair2 } = await airtable.get<{ fields: { 'Player 1'?: string[]; 'Player 2'?: string[] } }>(
      `/${env.AIRTABLE_TABLE_PAIRS}/${pair2Id}`
    );
    const opponentPlayerIds: string[] = [];
    if (pair2.fields['Player 1']) opponentPlayerIds.push(...pair2.fields['Player 1']!);
    if (pair2.fields['Player 2']) opponentPlayerIds.push(...pair2.fields['Player 2']!);

    // Send notification to each opponent player via the bot.  We load
    // the player's Telegram ID from Airtable and then call sendMessage.
    for (const playerRecordId of opponentPlayerIds) {
      try {
        const { data: playerRec } = await airtable.get<{ fields: { 'Telegram ID'?: number } }>(
          `/${env.AIRTABLE_TABLE_PLAYERS}/${playerRecordId}`
        );
        const tgId = playerRec.fields['Telegram ID'];
        if (typeof tgId === 'number') {
          await bot.api.sendMessage(
            tgId,
            `A new match has been reported and awaits your confirmation.\nScore: ${scoreStr}\nMatch ID: ${matchRecord.id}`,
            {
              reply_markup: buildConfirmKeyboard(matchRecord.id)
            }
          );
        }
      } catch (err) {
        // Ignore notification errors; the match is still recorded.
        console.error('Failed to notify player', err);
      }
    }

    res.json({ matchId: matchRecord.id, status: 'PENDING' });
  } catch (err) {
    next(err);
  }
});

// Endpoint used internally by the bot to confirm a match.  It reads the
// stored set scores from the Notes field, creates SetScores records,
// and updates the match status to CONFIRMED.
router.post('/:matchId/confirm', async (req, res, next) => {
  try {
    const matchId = req.params.matchId;
    const confirmerPlayerId = z.string().parse(req.body.confirmerPlayerId);

    // Load the match to access the stored notes and links.
    const { data: match } = await airtable.get<{ fields: any }>(
      `/${env.AIRTABLE_TABLE_MATCHES}/${matchId}`
    );
    const payload = JSON.parse(match.fields?.Notes || '{}');
    const setScores: { setNo: number; p1: number; p2: number }[] = payload.setScores || [];

    // Create SetScores records
    const setScoreIds = await createSetScores(matchId, setScores);

    // Update match with confirmation status and linked SetScores
    await airtable.patch(`/${env.AIRTABLE_TABLE_MATCHES}`, {
      records: [
        {
          id: matchId,
          fields: {
            Status: 'CONFIRMED',
            'Confirmed By': [confirmerPlayerId],
            SetScores: setScoreIds
          }
        }
      ]
    });

    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

export default router;
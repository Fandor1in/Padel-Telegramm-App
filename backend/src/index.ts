import express from 'express';
import cors from 'cors';
import { env } from './env.js';
import { telegramAuth } from './middleware/telegramAuth.js';
import playersRouter from './routes/players.js';
import pairsRouter from './routes/pairs.js';
import matchesRouter from './routes/matches.js';
import { telegramWebhookHandler } from './bot/webhook.js';
import { bot } from './bot/bot.js';
import { airtable } from './airtable/airtableClient.js';
import axios from 'axios';

const app = express();
app.use(cors());
app.use(express.json());

// Health check endpoint; unauthenticated
app.get('/health', (_req, res) => {
  res.json({ ok: true });
});

// Telegram webhook endpoint
app.post('/bot/webhook', telegramWebhookHandler);

// API endpoints that require Telegram auth
app.post('/api/me/join', telegramAuth, async (req, res, next) => {
  try {
    const tgUser = (req as any).tgUser as { id: number; username?: string };
    const { findPlayerByTelegramId, createPlayerFromTelegram } = await import('./airtable/playersRepo.js');
    let player = await findPlayerByTelegramId(tgUser.id);
    if (!player) {
      player = await createPlayerFromTelegram(tgUser.id, tgUser.username);
    }
    res.json({ playerId: player.id, player: player.fields });
  } catch (err) {
    next(err);
  }
});

app.use('/api/players', telegramAuth, playersRouter);
app.use('/api/pairs', telegramAuth, pairsRouter);
// Mount the matches router without telegramAuth.  The router applies telegramAuth
// only to the creation route; the confirmation route is used internally by
// the bot and does not require user auth.
app.use('/api/matches', matchesRouter);

// global error handler
app.use((err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error(err);
  res.status(500).json({ error: err?.message || 'Internal server error' });
});

// Bot callback query handlers
bot.on('callback_query:data', async (ctx) => {
  const data = ctx.callbackQuery.data;
  if (!data) return;
  if (data.startsWith('match_confirm:')) {
    const matchId = data.split(':')[1];
    try {
      // Find the player record ID for the confirmer by Telegram ID
      const tgId = ctx.from?.id;
      if (!tgId) throw new Error('Missing Telegram user ID');
      const formula = `{Telegram ID} = ${tgId}`;
      const { data: found } = await airtable.get<{ records: { id: string }[] }>(
        `/${env.AIRTABLE_TABLE_PLAYERS}`,
        { params: { filterByFormula: formula, maxRecords: 1 } }
      );
      const confirmer = found.records?.[0];
      if (!confirmer) {
        await ctx.answerCallbackQuery({ text: 'You must join the league first.' });
        return;
      }
      // Call the internal confirm endpoint on our own API.  We call
      // http://localhost because this code runs in the same container.  You may
      // need to adjust the base URL if running behind a reverse proxy.
      await axios.post(
        `http://127.0.0.1:${env.PORT}/api/matches/${matchId}/confirm`,
        { confirmerPlayerId: confirmer.id }
      );
    } catch (err) {
      console.error(err);
    }
    await ctx.answerCallbackQuery({ text: 'Confirmed.' });
    try {
      await ctx.editMessageText('✅ Match confirmed.');
    } catch {
      /* ignore */
    }
  } else if (data.startsWith('match_dispute:')) {
    await ctx.answerCallbackQuery({ text: 'Dispute noted.  Please contact an admin.' });
  }
});

app.listen(Number(env.PORT), () => {
  console.log(`Backend listening on port ${env.PORT}`);
});
import { Router } from 'express';
import { listPlayers } from '../airtable/playersRepo.js';

const router = Router();

// Returns a list of players with a subset of fields.  Useful for displaying
// player lists in the mini‑app.  Expand this endpoint to support paging
// and searching as needed.
router.get('/', async (_req, res, next) => {
  try {
    const records = await listPlayers();
    const players = records.map((rec) => ({
      id: rec.id,
      name: rec.fields.Name ?? '',
      rating: rec.fields['Individual Rating'] ?? null,
      wins: rec.fields['Wins'] ?? 0,
      losses: rec.fields['Losses'] ?? 0,
      gamesPlayed: rec.fields['Games Played'] ?? 0
    }));
    res.json({ players });
  } catch (err) {
    next(err);
  }
});

export default router;
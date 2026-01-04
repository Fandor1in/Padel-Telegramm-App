import { Router } from 'express';
import { listPairs } from '../airtable/pairsRepo.js';

const router = Router();

// Returns all pairs with names and player names.  Extend this to support
// creation and deletion of pairs as needed.
router.get('/', async (_req, res, next) => {
  try {
    const pairs = await listPairs();
    res.json({ pairs });
  } catch (err) {
    next(err);
  }
});

export default router;
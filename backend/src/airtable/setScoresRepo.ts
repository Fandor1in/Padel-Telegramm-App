import { airtable } from './airtableClient.js';
import { env } from '../env.js';

export interface SetScoreFields {
  'Set Nº': number;
  'Pair 1 Score': number;
  'Pair 2 Score': number;
  'Linked to Match': string[];
}

const TABLE = env.AIRTABLE_TABLE_SET_SCORES;

/**
 * Creates multiple set score records for a match.  Accepts an array of
 * objects describing the set number and the scores for each pair and
 * returns the created record IDs.
 */
export async function createSetScores(matchId: string, setScores: { setNo: number; p1: number; p2: number }[]) {
  const payload = {
    records: setScores.map((s) => ({
      fields: {
        'Set Nº': s.setNo,
        'Pair 1 Score': s.p1,
        'Pair 2 Score': s.p2,
        'Linked to Match': [matchId]
      }
    }))
  };
  const { data } = await airtable.post<{ records: { id: string }[] }>(`/${TABLE}`, payload);
  return data.records.map((r) => r.id);
}
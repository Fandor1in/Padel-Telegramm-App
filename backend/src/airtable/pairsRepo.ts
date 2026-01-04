import { airtable, AirtableRecord } from './airtableClient.js';
import { env } from '../env.js';

export interface PairFields {
  'Player 1'?: string[];
  'Player 2'?: string[];
  'Pair Rating'?: number;
  'Wins'?: number;
  'Losses'?: number;
  'Games Played'?: number;
}

export interface PairRecord {
  id: string;
  name: string;
  players: string[];
}

const TABLE = env.AIRTABLE_TABLE_PAIRS;
const PLAYERS_TABLE = env.AIRTABLE_TABLE_PLAYERS;

/**
 * Lists all pairs along with the names of their constituent players.  The
 * Airtable record contains only record IDs for the linked players, so
 * this function fetches each player record to obtain the display name.
 */
export async function listPairs(): Promise<PairRecord[]> {
  const { data } = await airtable.get<{ records: AirtableRecord<PairFields>[] }>(`/${TABLE}`);
  const pairs: PairRecord[] = [];
  for (const record of data.records) {
    const playerIds: string[] = [];
    if (record.fields['Player 1']) playerIds.push(...record.fields['Player 1']!);
    if (record.fields['Player 2']) playerIds.push(...record.fields['Player 2']!);
    const names: string[] = [];
    for (const id of playerIds) {
      try {
        const { data: playerRec } = await airtable.get<{ fields: { Name?: string } }>(`/${PLAYERS_TABLE}/${id}`);
        names.push(playerRec.fields.Name ?? id);
      } catch {
        names.push(id);
      }
    }
    pairs.push({ id: record.id, name: names.join(' / '), players: names });
  }
  return pairs;
}

/**
 * Creates a new pair by linking two players.  Additional fields can be
 * provided via the second argument.
 */
export async function createPair(player1Id: string, player2Id: string, extraFields: Record<string, any> = {}) {
  const payload = {
    records: [
      {
        fields: {
          'Player 1': [player1Id],
          'Player 2': [player2Id],
          ...extraFields
        }
      }
    ]
  };
  const { data } = await airtable.post(`/${TABLE}`, payload);
  return data.records[0];
}
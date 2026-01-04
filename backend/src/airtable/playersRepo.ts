import { airtable, AirtableRecord } from './airtableClient.js';
import { env } from '../env.js';

export interface PlayerFields {
  Name?: string;
  'Games Played'?: number;
  'Individual Rating'?: number;
  'Losses'?: number;
  'Wins'?: number;
  'Telegram ID'?: number;
  'Telegram Username'?: string;
  'Pairs'?: string[];
  'Matches'?: string[];
}

const TABLE = env.AIRTABLE_TABLE_PLAYERS;

/**
 * Finds a player by their Telegram ID.  Returns the Airtable record or
 * null if not found.
 */
export async function findPlayerByTelegramId(tgId: number) {
  const formula = `{Telegram ID} = ${tgId}`;
  const { data } = await airtable.get<{ records: AirtableRecord<PlayerFields>[] }>(`/${TABLE}`, {
    params: { filterByFormula: formula, maxRecords: 1 }
  });
  return data.records[0] ?? null;
}

/**
 * Creates a new player record from the Telegram user details.  The Name is
 * defaulted to the username prefixed with `@` or a fallback using the
 * Telegram ID.
 */
export async function createPlayerFromTelegram(tgId: number, username?: string) {
  const name = username ? `@${username}` : `tg:${tgId}`;
  const payload = {
    records: [
      {
        fields: {
          Name: name,
          'Telegram ID': tgId,
          'Telegram Username': username ?? ''
        }
      }
    ]
  };
  const { data } = await airtable.post<{ records: AirtableRecord<PlayerFields>[] }>(`/${TABLE}`, payload);
  return data.records[0];
}

/**
 * Returns a list of all players.  Only a subset of fields is returned to
 * reduce payload size.  You can extend this function to support paging
 * and filtering as needed.
 */
export async function listPlayers() {
  const { data } = await airtable.get<{ records: AirtableRecord<PlayerFields>[] }>(`/${TABLE}`);
  return data.records;
}
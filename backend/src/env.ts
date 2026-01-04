import 'dotenv/config';
import { z } from 'zod';

/**
 * Parses and validates environment variables for the backend using zod.
 * Many of the variables have sensible defaults for local development.  In
 * production you should provide your own values via a `.env` file or
 * process environment.
 */

const schema = z.object({
  PORT: z.string().default('8080'),
  TELEGRAM_BOT_TOKEN: z.string(),
  TELEGRAM_WEBHOOK_SECRET: z.string().min(12),
  AIRTABLE_API_KEY: z.string(),
  AIRTABLE_BASE_ID: z.string(),
  AIRTABLE_TABLE_PLAYERS: z.string().default('Players'),
  AIRTABLE_TABLE_PAIRS: z.string().default('Pairs'),
  AIRTABLE_TABLE_MATCHES: z.string().default('Matches'),
  AIRTABLE_TABLE_SET_SCORES: z.string().default('SetScores')
});

export const env = schema.parse(process.env);
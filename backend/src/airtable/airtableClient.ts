import axios from 'axios';
import { env } from '../env.js';

/**
 * Axios instance configured for Airtable API requests.  The base URL
 * includes the base ID and all requests include the bearer token for
 * authentication.
 */
export const airtable = axios.create({
  baseURL: `https://api.airtable.com/v0/${env.AIRTABLE_BASE_ID}`,
  headers: {
    Authorization: `Bearer ${env.AIRTABLE_API_KEY}`,
    'Content-Type': 'application/json'
  },
  timeout: 15000
});

// Generic Airtable record type.  Field types are not enforced here; each
// repository defines its own field interface.
export interface AirtableRecord<TFields> {
  id: string;
  createdTime: string;
  fields: TFields;
}
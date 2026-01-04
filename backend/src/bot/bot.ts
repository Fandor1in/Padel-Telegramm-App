import { Bot, InlineKeyboard } from 'grammy';
import { env } from '../env.js';

// Instantiate a grammY bot using the token from the environment.  The bot
// is used both to send messages from the server (notifications) and to
// handle incoming webhook updates (callback queries).
export const bot = new Bot(env.TELEGRAM_BOT_TOKEN);

/**
 * Builds an inline keyboard for match confirmation.  The callback data
 * includes the match ID and allows the bot to route the confirmation.
 */
export function buildConfirmKeyboard(matchId: string) {
  return new InlineKeyboard()
    .text('✅ Confirm', `match_confirm:${matchId}`)
    .text('⚠️ Dispute', `match_dispute:${matchId}`);
}
import type { Request, Response } from 'express';
import { bot } from './bot.js';
import { env } from '../env.js';

/**
 * Express handler for the Telegram webhook.  Telegram supports passing a
 * secret token when setting the webhook.  This handler verifies the
 * `x-telegram-bot-api-secret-token` header before passing the update to
 * grammY.  If the secret doesn’t match, the request is rejected.
 */
export async function telegramWebhookHandler(req: Request, res: Response) {
  const secret = req.header('x-telegram-bot-api-secret-token');
  if (secret !== env.TELEGRAM_WEBHOOK_SECRET) {
    res.status(401).send('Invalid secret');
    return;
  }
  try {
    await bot.handleUpdate(req.body);
  } catch (err) {
    console.error('Bot handleUpdate error', err);
  }
  res.send('ok');
}
import type { Request, Response, NextFunction } from 'express';
import { env } from '../env.js';
import { validateTelegramInitData } from '../utils/validateInitData.js';
import { parseTelegramUserFromInitData } from '../utils/parseTelegramUser.js';

/**
 * Express middleware that authenticates requests coming from the Telegram
 * WebApp.  It expects an `x-telegram-init-data` header containing the
 * initData string supplied by Telegram.  If the signature is valid and
 * the auth date has not expired, it attaches the parsed Telegram user
 * to `req.tgUser` and calls the next handler.  Otherwise a 401 error is
 * returned.
 */
export function telegramAuth(req: Request, res: Response, next: NextFunction) {
  const initData = req.header('x-telegram-init-data');
  if (!initData) {
    return res.status(401).json({ error: 'Missing x-telegram-init-data header' });
  }
  const verdict = validateTelegramInitData(initData, env.TELEGRAM_BOT_TOKEN);
  if (!verdict.ok) {
    return res.status(401).json({ error: verdict.reason });
  }
  const tgUser = parseTelegramUserFromInitData(initData);
  if (!tgUser?.id) {
    return res.status(401).json({ error: 'Invalid Telegram user' });
  }
  // Attach user to request for downstream handlers
  (req as any).tgUser = tgUser;
  next();
}
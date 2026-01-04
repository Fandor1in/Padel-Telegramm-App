import crypto from 'crypto';

/**
 * Validates the `initData` parameter sent by Telegram WebApps.  According to
 * Telegram’s documentation, the data is a URL‑encoded query string with a
 * signature.  This function reconstructs the data check string and compares
 * the computed HMAC against the provided hash.  Optionally checks the
 * freshness of the auth_date.
 *
 * See https://core.telegram.org/bots/webapps#validating-data-received-via-the-web-app
 */
export function validateTelegramInitData(initData: string, botToken: string, maxAgeSec = 60 * 60) {
  const params = new URLSearchParams(initData);
  const hash = params.get('hash');
  if (!hash) return { ok: false as const, reason: 'Missing hash' };

  // Check freshness
  const authDate = Number(params.get('auth_date') || '0');
  const now = Math.floor(Date.now() / 1000);
  if (!authDate || now - authDate > maxAgeSec) {
    return { ok: false as const, reason: 'initData expired' };
  }

  params.delete('hash');
  const dataCheckString = [...params.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([k, v]) => `${k}=${v}`)
    .join('\n');

  const secretKey = crypto
    .createHmac('sha256', 'WebAppData')
    .update(botToken)
    .digest();

  const computedHash = crypto
    .createHmac('sha256', secretKey)
    .update(dataCheckString)
    .digest('hex');

  const ok = crypto.timingSafeEqual(Buffer.from(computedHash), Buffer.from(hash));
  return ok ? { ok: true as const } : { ok: false as const, reason: 'Bad signature' };
}
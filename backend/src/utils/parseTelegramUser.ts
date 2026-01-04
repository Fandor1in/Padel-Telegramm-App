/**
 * Parses the `user` parameter from the Telegram WebApp initData query string.
 * Returns the Telegram user object or null if not present or invalid.
 */
export interface TelegramUser {
  id: number;
  username?: string;
  first_name?: string;
  last_name?: string;
}

export function parseTelegramUserFromInitData(initData: string): TelegramUser | null {
  const params = new URLSearchParams(initData);
  const userStr = params.get('user');
  if (!userStr) return null;
  try {
    return JSON.parse(userStr) as TelegramUser;
  } catch {
    return null;
  }
}
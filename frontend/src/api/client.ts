/**
 * API client wrapper for the mini‑app.
 *
 * All requests to the backend include the Telegram `initData` in the
 * `x-telegram-init-data` header so the server can verify the request came
 * from a legitimate Telegram WebApp.  The base URL for the backend API
 * is taken from the Vite environment variable `VITE_API_BASE` at build time.
 */

const API_BASE = import.meta.env.VITE_API_BASE as string;

export function tgInitData(): string {
  // In Telegram’s WebApp environment, `window.Telegram.WebApp.initData` holds
  // a URL‑encoded query string with a signature.  In development inside
  // a normal browser this will be undefined or empty, but the backend will
  // reject calls that require auth unless a valid initData is provided.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return (window as any)?.Telegram?.WebApp?.initData ?? '';
}

export async function api<T>(path: string, opts: RequestInit = {}): Promise<T> {
  const initData = tgInitData();
  const res = await fetch(`${API_BASE}${path}`, {
    ...opts,
    headers: {
      'Content-Type': 'application/json',
      ...(opts.headers || {}),
      'x-telegram-init-data': initData
    }
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || `HTTP ${res.status}`);
  }
  return (await res.json()) as T;
}
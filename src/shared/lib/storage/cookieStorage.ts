/**
 * Session-cookie-based storage with the same interface as sessionStorage/localStorage.
 *
 * Session cookies (no expires/max-age) are shared across all tabs of the same
 * origin AND are cleared when the browser closes. This avoids the per-tab
 * isolation of sessionStorage and the persistence-across-restarts of
 * localStorage, providing the best trade-off for auth tokens.
 */

const encode = encodeURIComponent;
const decode = decodeURIComponent;

export const cookieStorage = {
  getItem(key: string): string | null {
    if (typeof document === "undefined") return null;
    const match = document.cookie.match(
      new RegExp(`(?:^|; )${encode(key)}=([^;]*)`),
    );
    return match ? decode(match[1]) : null;
  },

  setItem(key: string, value: string): void {
    document.cookie = `${encode(key)}=${encode(value)}; path=/`;
  },

  removeItem(key: string): void {
    document.cookie = `${encode(key)}=; path=/; max-age=0`;
  },
};

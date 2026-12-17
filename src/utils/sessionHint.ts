/**
 * Non-sensitive boolean hint indicating whether the user previously signed in
 * on this browser so page reloads and browser restarts attempt silent HttpOnly
 * cookie refresh, while logged-out visitors skip unnecessary 401 refresh calls.
 *
 * SECURITY: Never stores access tokens, refresh tokens, user IDs, or credentials.
 */
export const SESSION_HINT_STORAGE_KEY = 'leadscope_has_session' as const;

export function hasSessionHint(): boolean {
  try {
    return typeof window !== 'undefined' && window.localStorage.getItem(SESSION_HINT_STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

export function setSessionHint(active: boolean): void {
  try {
    if (typeof window === 'undefined') {
      return;
    }
    if (active) {
      window.localStorage.setItem(SESSION_HINT_STORAGE_KEY, '1');
    } else {
      window.localStorage.removeItem(SESSION_HINT_STORAGE_KEY);
    }
  } catch {
    // Storage may be unavailable in restricted contexts; fail safely without breaking auth
  }
}

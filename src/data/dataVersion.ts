export const GAME_DATA_VERSION = 'season-2-clean-reset';
export const GAME_DATA_VERSION_KEY = 'GAME_DATA_VERSION';

let hasCheckedVersion = false;
let didPerformReset = false;

/**
 * Ensures browser storage matches the current `GAME_DATA_VERSION`.
 * Runs immediately at startup (before any game state is read from `localStorage`).
 * If the stored version differs or is missing, clears all old browser save keys
 * and records the new version so future reloads keep the fresh data.
 */
export function ensureGameDataVersion(): boolean {
  if (typeof window === 'undefined') return false;
  if (hasCheckedVersion) return didPerformReset;
  hasCheckedVersion = true;

  try {
    const storedVersion = window.localStorage.getItem(GAME_DATA_VERSION_KEY);
    if (storedVersion !== GAME_DATA_VERSION) {
      window.localStorage.clear();
      window.localStorage.setItem(GAME_DATA_VERSION_KEY, GAME_DATA_VERSION);
      try {
        window.sessionStorage.removeItem('ntku_admin_check_v1');
      } catch {
        // ignore sessionStorage errors
      }
      didPerformReset = true;
      return true;
    }
  } catch (e) {
    console.warn('Could not verify GAME_DATA_VERSION in localStorage:', e);
  }

  return false;
}

// Execute immediately when this module is imported so it runs before GameStore/App reads storage.
ensureGameDataVersion();

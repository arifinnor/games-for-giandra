import { LEVEL_COUNT } from './pathGenerator';

export const GAME_PROGRESS_STORAGE_KEY = 'jalur-siput-progress';

export interface SavedGameProgress {
  level: number;
  isReversed: boolean;
}

export function loadGameProgress(): SavedGameProgress {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return { level: 0, isReversed: false };
    }
    const raw = window.localStorage.getItem(GAME_PROGRESS_STORAGE_KEY);
    if (!raw) {
      return { level: 0, isReversed: false };
    }
    const data: unknown = JSON.parse(raw);
    if (
      typeof data === 'object' &&
      data !== null &&
      'level' in data &&
      'isReversed' in data &&
      typeof data.level === 'number' &&
      Number.isInteger(data.level) &&
      data.level >= 0 &&
      data.level < LEVEL_COUNT &&
      typeof data.isReversed === 'boolean'
    ) {
      return { level: data.level, isReversed: data.isReversed };
    }
  } catch {
    // Fallback to default on malformed JSON or storage access errors
  }
  return { level: 0, isReversed: false };
}

export function saveGameProgress(progress: SavedGameProgress): void {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(
        GAME_PROGRESS_STORAGE_KEY,
        JSON.stringify({
          level: progress.level,
          isReversed: progress.isReversed,
        })
      );
    }
  } catch {
    // Ignore storage quota or security errors
  }
}

export function resetGameProgress(): SavedGameProgress {
  const initial: SavedGameProgress = { level: 0, isReversed: false };
  saveGameProgress(initial);
  return initial;
}

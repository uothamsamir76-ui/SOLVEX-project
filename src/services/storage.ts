import type { AppSettings, SavedSnippet, ThemeMode, UserProgress } from '../types';

export const STORAGE_KEYS = {
  theme: 'solvex_theme',
  user: 'solvex_demo_user',
  usersDb: 'solvex_demo_users',
  progressPrefix: 'solvex_progress_',
  settingsPrefix: 'solvex_settings_',
  snippetsPrefix: 'solvex_snippets_',
  guestVerified: 'solvex_demo_verified',
} as const;

export function safeGetItem<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function safeSetItem<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore quota or private-mode errors gracefully
  }
}

export function safeRemoveItem(key: string): void {
  try {
    window.localStorage.removeItem(key);
  } catch {
    // Ignore
  }
}

export function getTodayIsoDate(): string {
  return new Date().toISOString().slice(0, 10);
}

/**
 * Clean zero-state progress for every new user (no fake/static seed data).
 */
export function createDefaultProgress(): UserProgress {
  return {
    solvedProblemSlugs: [],
    attemptedProblemSlugs: [],
    bookmarkedProblemSlugs: [],
    completedConceptIds: [],
    enrolledPathIds: [],
    completedModuleIds: [],
    unlockedAchievementIds: [],
    submissions: [],
    savedCodeByProblem: {},
    activityLog: [],
    xp: 0,
    streak: 0,
    maxStreak: 0,
    lastActiveDate: '',
  };
}

export function createDefaultSettings(theme: ThemeMode = 'dark'): AppSettings {
  return {
    theme,
    editorFontSize: 14,
    editorTabSize: 2,
    wordWrap: false,
    defaultLanguage: 'javascript',
    showHintsByDefault: false,
    emailNotifications: true,
    dailyGoalProblems: 2,
    soundEffects: false,
  };
}

/**
 * Clean empty snippets list for every new user (no fake/static seed data).
 */
export function createDefaultSnippets(): SavedSnippet[] {
  return [];
}

export function resetDemoData(uid = 'guest'): {
  progress: UserProgress;
  settings: AppSettings;
  snippets: SavedSnippet[];
} {
  const progress = createDefaultProgress();
  const settings = createDefaultSettings('dark');
  const snippets = createDefaultSnippets();

  safeSetItem(`${STORAGE_KEYS.progressPrefix}${uid}`, progress);
  safeSetItem(`${STORAGE_KEYS.settingsPrefix}${uid}`, settings);
  safeSetItem(`${STORAGE_KEYS.snippetsPrefix}${uid}`, snippets);

  return { progress, settings, snippets };
}

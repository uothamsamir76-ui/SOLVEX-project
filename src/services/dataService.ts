import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  setDoc,
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from '../lib/firebase';
import type {
  AppSettings,
  LeaderboardEntry,
  SavedSnippet,
  UserProfile,
  UserProgress,
} from '../types';
import {
  createDefaultProgress,
  createDefaultSettings,
  createDefaultSnippets,
  safeGetItem,
  safeSetItem,
  STORAGE_KEYS,
} from './storage';

const canUseFirestore = (uid: string | undefined): boolean =>
  Boolean(isFirebaseConfigured && db && uid && !uid.startsWith('demo') && uid !== 'guest');

const computeBadge = (xp: number): string =>
  xp >= 3000 ? 'Expert' : xp >= 1200 ? 'Specialist' : 'Coder';

const computeRating = (solvedCount: number, xp: number): number =>
  Math.max(1200, 1200 + solvedCount * 110 + Math.round(xp / 10));

export async function loadUserProfileDoc(uid: string): Promise<Partial<UserProfile> | null> {
  if (!canUseFirestore(uid) || !db) return null;
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    if (snap.exists()) {
      return snap.data() as Partial<UserProfile>;
    }
  } catch {
    // Non-fatal
  }
  return null;
}

export async function saveUserProfileDoc(uid: string, profile: UserProfile): Promise<void> {
  if (!canUseFirestore(uid) || !db) return;
  try {
    const payload: Record<string, unknown> = {
      displayName: profile.displayName.slice(0, 80),
      username: profile.username.slice(0, 30),
      email: profile.email.slice(0, 120),
      bio: (profile.bio ?? '').slice(0, 500),
      country: (profile.country ?? 'US').slice(0, 10),
      preferredLanguage: profile.preferredLanguage,
      role: 'learner',
      emailVerified: Boolean(profile.emailVerified),
      joinedAt: profile.joinedAt,
      updatedAt: new Date().toISOString(),
    };
    if (profile.avatarUrl) {
      payload.avatarUrl = profile.avatarUrl.slice(0, 500);
    }
    await setDoc(doc(db, 'users', uid), payload, { merge: true });
  } catch {
    // Non-fatal
  }
}

export async function loadProgress(uid = 'guest'): Promise<UserProgress> {
  const localKey = `${STORAGE_KEYS.progressPrefix}${uid}`;
  const fallback = createDefaultProgress();

  if (canUseFirestore(uid) && db) {
    try {
      const snap = await getDoc(doc(db, 'users', uid, 'app', 'progress'));
      if (snap.exists()) {
        const data = snap.data() as UserProgress;
        safeSetItem(localKey, data);
        return data;
      }
      // First time authenticated user — persist clean zero-state
      await setDoc(doc(db, 'users', uid, 'app', 'progress'), fallback, { merge: true });
      safeSetItem(localKey, fallback);
      return fallback;
    } catch {
      // Fall back to localStorage cleanly
    }
  }

  return safeGetItem<UserProgress>(localKey, fallback);
}

export async function saveProgress(uid = 'guest', progress: UserProgress): Promise<void> {
  const localKey = `${STORAGE_KEYS.progressPrefix}${uid}`;
  safeSetItem(localKey, progress);

  if (canUseFirestore(uid) && db) {
    try {
      await setDoc(doc(db, 'users', uid, 'app', 'progress'), progress, { merge: true });
    } catch {
      // Local copy already persisted
    }
  }
}

export async function loadSettings(uid = 'guest'): Promise<AppSettings> {
  const localKey = `${STORAGE_KEYS.settingsPrefix}${uid}`;
  const fallback = createDefaultSettings();

  if (canUseFirestore(uid) && db) {
    try {
      const snap = await getDoc(doc(db, 'users', uid, 'app', 'settings'));
      if (snap.exists()) {
        const data = snap.data() as AppSettings;
        safeSetItem(localKey, data);
        return data;
      }
      await setDoc(doc(db, 'users', uid, 'app', 'settings'), fallback, { merge: true });
      safeSetItem(localKey, fallback);
      return fallback;
    } catch {
      // Fall back to localStorage
    }
  }

  return safeGetItem<AppSettings>(localKey, fallback);
}

export async function saveSettings(uid = 'guest', settings: AppSettings): Promise<void> {
  const localKey = `${STORAGE_KEYS.settingsPrefix}${uid}`;
  safeSetItem(localKey, settings);

  if (canUseFirestore(uid) && db) {
    try {
      await setDoc(doc(db, 'users', uid, 'app', 'settings'), settings, { merge: true });
    } catch {
      // Local copy already persisted
    }
  }
}

export async function loadSnippets(uid = 'guest'): Promise<SavedSnippet[]> {
  const localKey = `${STORAGE_KEYS.snippetsPrefix}${uid}`;
  const fallback = createDefaultSnippets();

  if (canUseFirestore(uid) && db) {
    try {
      const snap = await getDoc(doc(db, 'users', uid, 'app', 'snippets'));
      if (snap.exists()) {
        const data = snap.data() as { items?: SavedSnippet[] };
        if (Array.isArray(data.items)) {
          safeSetItem(localKey, data.items);
          return data.items;
        }
      }
      await setDoc(
        doc(db, 'users', uid, 'app', 'snippets'),
        { items: fallback, updatedAt: new Date().toISOString() },
        { merge: true },
      );
      return fallback;
    } catch {
      // Fall back to localStorage
    }
  }

  return safeGetItem<SavedSnippet[]>(localKey, fallback);
}

export async function saveSnippets(uid = 'guest', snippets: SavedSnippet[]): Promise<void> {
  const localKey = `${STORAGE_KEYS.snippetsPrefix}${uid}`;
  safeSetItem(localKey, snippets);

  if (canUseFirestore(uid) && db) {
    try {
      await setDoc(
        doc(db, 'users', uid, 'app', 'snippets'),
        { items: snippets, updatedAt: new Date().toISOString() },
        { merge: true },
      );
    } catch {
      // Local copy already persisted
    }
  }
}

/**
 * Publishes ONLY public non-PII stats to /leaderboard/{uid} for the signed-in owner.
 */
export async function syncLeaderboardEntry(
  uid: string,
  currentUser: UserProfile | null,
  currentProgress: UserProgress,
): Promise<void> {
  if (!canUseFirestore(uid) || !db || !currentUser) return;
  try {
    const solvedCount = currentProgress.solvedProblemSlugs.length;
    const payload: Record<string, unknown> = {
      uid,
      displayName: currentUser.displayName.slice(0, 80),
      username: currentUser.username.slice(0, 30),
      country: (currentUser.country ?? 'US').slice(0, 10),
      rating: computeRating(solvedCount, currentProgress.xp),
      xp: Math.max(0, Math.round(currentProgress.xp)),
      solvedCount,
      streak: Math.max(0, Math.round(currentProgress.streak)),
      badge: computeBadge(currentProgress.xp),
      updatedAt: new Date().toISOString(),
    };
    if (currentUser.avatarUrl) {
      payload.avatarUrl = currentUser.avatarUrl.slice(0, 500);
    }
    await setDoc(doc(db, 'leaderboard', uid), payload, { merge: true });
  } catch {
    // Non-fatal
  }
}

/**
 * Builds the local leaderboard list containing ONLY real current user data (zero fake users).
 */
export function loadLeaderboard(
  currentUser: UserProfile | null,
  currentProgress: UserProgress,
): LeaderboardEntry[] {
  if (!currentUser && currentProgress.xp === 0 && currentProgress.solvedProblemSlugs.length === 0) {
    return [];
  }

  const solvedCount = currentProgress.solvedProblemSlugs.length;
  return [
    {
      rank: 1,
      uid: currentUser?.uid ?? 'guest',
      displayName: currentUser?.displayName ?? 'You',
      username: currentUser?.username ?? 'guest_coder',
      avatarUrl: currentUser?.avatarUrl,
      country: currentUser?.country ?? 'US',
      rating: computeRating(solvedCount, currentProgress.xp),
      xp: currentProgress.xp,
      solvedCount,
      streak: currentProgress.streak,
      badge: computeBadge(currentProgress.xp),
      isCurrentUser: true,
    },
  ];
}

/**
 * Fetches real ranked users from Firestore /leaderboard (authenticated read per firestore.rules).
 */
export async function fetchLeaderboardFromFirestore(
  currentUser: UserProfile | null,
  currentProgress: UserProgress,
): Promise<LeaderboardEntry[]> {
  if (!canUseFirestore(currentUser?.uid) || !db) {
    return loadLeaderboard(currentUser, currentProgress);
  }

  try {
    const q = query(collection(db, 'leaderboard'), orderBy('xp', 'desc'), limit(100));
    const snap = await getDocs(q);
    const entries: LeaderboardEntry[] = snap.docs.map((d) => {
      const data = d.data() as Omit<LeaderboardEntry, 'rank' | 'isCurrentUser'>;
      return {
        ...data,
        uid: data.uid || d.id,
        rank: 0,
        isCurrentUser: data.uid === currentUser?.uid || d.id === currentUser?.uid,
      };
    });

    if (entries.length === 0) {
      return loadLeaderboard(currentUser, currentProgress);
    }

    entries.sort((a, b) => {
      if (b.xp !== a.xp) return b.xp - a.xp;
      if (b.solvedCount !== a.solvedCount) return b.solvedCount - a.solvedCount;
      return b.streak - a.streak;
    });

    return entries.map((entry, idx) => ({
      ...entry,
      rank: idx + 1,
    }));
  } catch {
    return loadLeaderboard(currentUser, currentProgress);
  }
}

/**
 * Subscribes to live Firestore /leaderboard updates so newly registered users
 * and solved-problem XP changes appear instantly for every authenticated user.
 */
export function subscribeToLeaderboard(
  currentUser: UserProfile | null,
  onUpdate: (entries: LeaderboardEntry[]) => void,
): () => void {
  if (!canUseFirestore(currentUser?.uid) || !db) {
    return () => {};
  }

  const q = query(collection(db, 'leaderboard'), orderBy('xp', 'desc'), limit(100));
  return onSnapshot(
    q,
    (snap) => {
      const entries: LeaderboardEntry[] = snap.docs.map((d) => {
        const data = d.data() as Omit<LeaderboardEntry, 'rank' | 'isCurrentUser'>;
        return {
          ...data,
          uid: data.uid || d.id,
          rank: 0,
          isCurrentUser: data.uid === currentUser?.uid || d.id === currentUser?.uid,
        };
      });

      entries.sort((a, b) => {
        if (b.xp !== a.xp) return b.xp - a.xp;
        if (b.solvedCount !== a.solvedCount) return b.solvedCount - a.solvedCount;
        return b.streak - a.streak;
      });

      onUpdate(entries.map((entry, idx) => ({ ...entry, rank: idx + 1 })));
    },
    () => {
      // Non-fatal listener fallback
    },
  );
}

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { ACHIEVEMENTS } from '../data/achievements';
import { CONCEPTS } from '../data/concepts';
import { PROBLEMS } from '../data/problems';
import {
  fetchLeaderboardFromFirestore,
  loadLeaderboard,
  loadProgress,
  loadSettings,
  loadSnippets,
  saveProgress,
  saveSettings,
  saveSnippets,
  subscribeToLeaderboard,
  syncLeaderboardEntry,
} from '../services/dataService';
import {
  createDefaultProgress,
  createDefaultSettings,
  createDefaultSnippets,
  getTodayIsoDate,
  resetDemoData,
} from '../services/storage';
import type {
  AppSettings,
  CodeSubmission,
  Language,
  LeaderboardEntry,
  SavedSnippet,
  UserProgress,
} from '../types';
import { useAuth } from './AuthContext';

export interface RecordSubmissionInput {
  problemSlug: string;
  problemTitle: string;
  language: Language;
  code: string;
  status: CodeSubmission['status'];
  runtimeMs: number;
  memoryKb: number;
  passedTests: number;
  totalTests: number;
  output?: string;
}

export interface SaveSnippetInput {
  id?: string;
  title: string;
  language: Language;
  code: string;
  input?: string;
}

interface ProgressContextValue {
  progress: UserProgress;
  settings: AppSettings;
  snippets: SavedSnippet[];
  leaderboard: LeaderboardEntry[];
  markConceptComplete: (conceptId: string) => void;
  toggleConceptComplete: (conceptId: string) => void;
  recordSubmission: (submission: RecordSubmissionInput) => CodeSubmission;
  markPathEnrolled: (pathId: string) => void;
  updateSettings: (updates: Partial<AppSettings>) => void;
  saveSnippet: (snippet: SaveSnippetInput) => SavedSnippet;
  deleteSnippet: (snippetId: string) => void;
  resetAllDemoData: () => void;
}

const ProgressContext = createContext<ProgressContextValue | undefined>(undefined);

const computeStreakUpdate = (
  prev: UserProgress,
): { streak: number; maxStreak: number; lastActiveDate: string } => {
  const today = getTodayIsoDate();
  if (prev.lastActiveDate === today) {
    return { streak: prev.streak, maxStreak: prev.maxStreak, lastActiveDate: today };
  }

  const prevDate = new Date(prev.lastActiveDate + 'T00:00:00Z');
  const todayDate = new Date(today + 'T00:00:00Z');
  const diffDays = Math.round((todayDate.getTime() - prevDate.getTime()) / (1000 * 60 * 60 * 24));
  const nextStreak = diffDays === 1 ? prev.streak + 1 : 1;

  return {
    streak: nextStreak,
    maxStreak: Math.max(prev.maxStreak, nextStreak),
    lastActiveDate: today,
  };
};

const appendActivity = (progress: UserProgress, xpDelta: number): UserProgress['activityLog'] => {
  const today = getTodayIsoDate();
  const existingIndex = progress.activityLog.findIndex((entry) => entry.date === today);
  if (existingIndex >= 0) {
    return progress.activityLog.map((entry, idx) =>
      idx === existingIndex
        ? { ...entry, count: entry.count + 1, xp: entry.xp + xpDelta }
        : entry,
    );
  }
  return [...progress.activityLog, { date: today, count: 1, xp: xpDelta }];
};

const evaluateAchievements = (progress: UserProgress): { unlockedIds: string[]; bonusXp: number } => {
  const unlocked = new Set(progress.unlockedAchievementIds);
  let bonusXp = 0;

  for (const achievement of ACHIEVEMENTS) {
    if (unlocked.has(achievement.id)) continue;

    let current = 0;
    if (achievement.category === 'problems') current = progress.solvedProblemSlugs.length;
    else if (achievement.category === 'streak') current = progress.maxStreak;
    else if (achievement.category === 'concepts') current = progress.completedConceptIds.length;
    else if (achievement.category === 'paths') current = progress.enrolledPathIds.length;

    if (current >= achievement.targetValue) {
      unlocked.add(achievement.id);
      bonusXp += achievement.xpReward;
    }
  }

  return { unlockedIds: Array.from(unlocked), bonusXp };
};

export const ProgressProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const uid = user?.uid ?? 'guest';

  const [progress, setProgress] = useState<UserProgress>(() => createDefaultProgress());
  const [settings, setSettings] = useState<AppSettings>(() => createDefaultSettings());
  const [snippets, setSnippets] = useState<SavedSnippet[]>(() => createDefaultSnippets());
  const [remoteLeaderboard, setRemoteLeaderboard] = useState<LeaderboardEntry[] | null>(null);

  useEffect(() => {
    let active = true;
    void (async () => {
      const [loadedProgress, loadedSettings, loadedSnippets] = await Promise.all([
        loadProgress(uid),
        loadSettings(uid),
        loadSnippets(uid),
      ]);
      if (!active) return;
      setProgress(loadedProgress);
      setSettings(loadedSettings);
      setSnippets(loadedSnippets);

      if (user) {
        await syncLeaderboardEntry(uid, user, loadedProgress);
      }
      const board = await fetchLeaderboardFromFirestore(user, loadedProgress);
      if (active) setRemoteLeaderboard(board);
    })();

    const unsubscribeBoard = subscribeToLeaderboard(user, (entries) => {
      if (active && entries.length > 0) {
        setRemoteLeaderboard(entries);
      }
    });

    return () => {
      active = false;
      unsubscribeBoard();
    };
  }, [uid, user]);

  const commitProgress = useCallback(
    (updater: (prev: UserProgress) => UserProgress) => {
      setProgress((prev) => {
        const draft = updater(prev);
        const { unlockedIds, bonusXp } = evaluateAchievements(draft);
        const finalProgress: UserProgress = {
          ...draft,
          unlockedAchievementIds: unlockedIds,
          xp: draft.xp + bonusXp,
        };
        void saveProgress(uid, finalProgress);
        if (user) {
          void syncLeaderboardEntry(uid, user, finalProgress).then(() =>
            fetchLeaderboardFromFirestore(user, finalProgress).then(setRemoteLeaderboard),
          );
        }
        return finalProgress;
      });
    },
    [uid, user],
  );

  const markConceptComplete = useCallback(
    (conceptId: string) => {
      commitProgress((prev) => {
        if (prev.completedConceptIds.includes(conceptId)) return prev;
        const lesson = CONCEPTS.find((c) => c.id === conceptId);
        const xpGain = lesson?.xpReward ?? 50;
        const streakState = computeStreakUpdate(prev);

        return {
          ...prev,
          ...streakState,
          completedConceptIds: [...prev.completedConceptIds, conceptId],
          xp: prev.xp + xpGain,
          activityLog: appendActivity(prev, xpGain),
        };
      });
    },
    [commitProgress],
  );

  const toggleConceptComplete = useCallback(
    (conceptId: string) => {
      commitProgress((prev) => {
        const alreadyDone = prev.completedConceptIds.includes(conceptId);
        const lesson = CONCEPTS.find((c) => c.id === conceptId);
        const xpDelta = lesson?.xpReward ?? 50;

        if (alreadyDone) {
          return {
            ...prev,
            completedConceptIds: prev.completedConceptIds.filter((id) => id !== conceptId),
            xp: Math.max(0, prev.xp - xpDelta),
          };
        }

        const streakState = computeStreakUpdate(prev);
        return {
          ...prev,
          ...streakState,
          completedConceptIds: [...prev.completedConceptIds, conceptId],
          xp: prev.xp + xpDelta,
          activityLog: appendActivity(prev, xpDelta),
        };
      });
    },
    [commitProgress],
  );

  const recordSubmission = useCallback(
    (input: RecordSubmissionInput): CodeSubmission => {
      const submission: CodeSubmission = {
        id: `sub-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        problemId: input.problemSlug,
        problemTitle: input.problemTitle,
        language: input.language,
        code: input.code,
        status: input.status,
        runtimeMs: input.runtimeMs,
        memoryKb: input.memoryKb,
        passedTests: input.passedTests,
        totalTests: input.totalTests,
        timestamp: new Date().toISOString(),
        output: input.output,
      };

      commitProgress((prev) => {
        const attempted = new Set(prev.attemptedProblemSlugs);
        attempted.add(input.problemSlug);

        const solved = new Set(prev.solvedProblemSlugs);
        const isAccepted = input.status === 'Accepted';
        const isFirstSolve = isAccepted && !solved.has(input.problemSlug);
        if (isAccepted) solved.add(input.problemSlug);

        const problem = PROBLEMS.find((p) => p.slug === input.problemSlug);
        const xpGain = isFirstSolve ? (problem?.points ?? 100) : isAccepted ? 20 : 5;
        const streakState = computeStreakUpdate(prev);

        return {
          ...prev,
          ...streakState,
          attemptedProblemSlugs: Array.from(attempted),
          solvedProblemSlugs: Array.from(solved),
          submissions: [submission, ...prev.submissions].slice(0, 100),
          savedCodeByProblem: {
            ...prev.savedCodeByProblem,
            [input.problemSlug]: {
              ...prev.savedCodeByProblem[input.problemSlug],
              [input.language]: input.code,
            },
          },
          xp: prev.xp + xpGain,
          activityLog: appendActivity(prev, xpGain),
        };
      });

      return submission;
    },
    [commitProgress],
  );

  const markPathEnrolled = useCallback(
    (pathId: string) => {
      commitProgress((prev) => {
        if (prev.enrolledPathIds.includes(pathId)) return prev;
        return {
          ...prev,
          enrolledPathIds: [...prev.enrolledPathIds, pathId],
          xp: prev.xp + 25,
        };
      });
    },
    [commitProgress],
  );

  const updateSettings = useCallback(
    (updates: Partial<AppSettings>) => {
      setSettings((prev) => {
        const next: AppSettings = { ...prev, ...updates };
        void saveSettings(uid, next);
        return next;
      });
    },
    [uid],
  );

  const saveSnippet = useCallback(
    (input: SaveSnippetInput): SavedSnippet => {
      const now = new Date().toISOString();
      const snippet: SavedSnippet = {
        id: input.id ?? `snippet-${Date.now()}`,
        title: input.title.trim() || 'Untitled Snippet',
        language: input.language,
        code: input.code,
        input: input.input ?? '',
        createdAt: now,
        updatedAt: now,
      };

      setSnippets((prev) => {
        const exists = prev.some((s) => s.id === snippet.id);
        const next = exists
          ? prev.map((s) => (s.id === snippet.id ? { ...snippet, createdAt: s.createdAt } : s))
          : [snippet, ...prev];
        void saveSnippets(uid, next);
        return next;
      });

      return snippet;
    },
    [uid],
  );

  const deleteSnippet = useCallback(
    (snippetId: string) => {
      setSnippets((prev) => {
        const next = prev.filter((s) => s.id !== snippetId);
        void saveSnippets(uid, next);
        return next;
      });
    },
    [uid],
  );

  const resetAllDemoData = useCallback(() => {
    const fresh = resetDemoData(uid);
    setProgress(fresh.progress);
    setSettings(fresh.settings);
    setSnippets(fresh.snippets);
  }, [uid]);

  const leaderboard = useMemo(
    () => remoteLeaderboard ?? loadLeaderboard(user, progress),
    [remoteLeaderboard, user, progress],
  );

  const value = useMemo<ProgressContextValue>(
    () => ({
      progress,
      settings,
      snippets,
      leaderboard,
      markConceptComplete,
      toggleConceptComplete,
      recordSubmission,
      markPathEnrolled,
      updateSettings,
      saveSnippet,
      deleteSnippet,
      resetAllDemoData,
    }),
    [
      progress,
      settings,
      snippets,
      leaderboard,
      markConceptComplete,
      toggleConceptComplete,
      recordSubmission,
      markPathEnrolled,
      updateSettings,
      saveSnippet,
      deleteSnippet,
      resetAllDemoData,
    ],
  );

  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>;
};

export function useProgress(): ProgressContextValue {
  const ctx = useContext(ProgressContext);
  if (!ctx) {
    throw new Error('useProgress must be used within a ProgressProvider');
  }
  return ctx;
}

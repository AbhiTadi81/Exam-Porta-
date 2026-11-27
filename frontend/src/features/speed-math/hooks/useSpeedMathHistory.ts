import { useCallback, useEffect, useMemo, useState } from 'react';
import { speedMathStorage } from '@/features/speed-math/services/storageService';
import type {
  CalculationModuleId,
  CompletedPracticeSession,
  MemoryBestScores,
  UserSpeedMathProfile,
} from '@/features/speed-math/types/speedMath';

function computeDayStreaks(sessions: readonly CompletedPracticeSession[]): {
  currentStreakDays: number;
  bestStreakDays: number;
} {
  if (sessions.length === 0) {
    return { currentStreakDays: 0, bestStreakDays: 0 };
  }

  const daySet = new Set<string>();
  for (const session of sessions) {
    const dt = new Date(session.endedAt);
    if (!Number.isNaN(dt.getTime())) {
      const key = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(
        dt.getDate()
      ).padStart(2, '0')}`;
      daySet.add(key);
    }
  }

  const sortedDays = [...daySet].sort();
  if (sortedDays.length === 0) {
    return { currentStreakDays: 0, bestStreakDays: 0 };
  }

  const toDayNumber = (isoDay: string): number => {
    const [y, m, d] = isoDay.split('-').map(Number);
    return Math.floor(Date.UTC(y, m - 1, d) / 86400000);
  };

  let bestStreakDays = 1;
  let running = 1;
  for (let i = 1; i < sortedDays.length; i++) {
    if (toDayNumber(sortedDays[i]) - toDayNumber(sortedDays[i - 1]) === 1) {
      running += 1;
      if (running > bestStreakDays) bestStreakDays = running;
    } else {
      running = 1;
    }
  }

  const now = new Date();
  const todayNum = Math.floor(
    Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86400000
  );
  const latestNum = toDayNumber(sortedDays[sortedDays.length - 1]);

  let currentStreakDays = 0;
  if (todayNum - latestNum <= 1) {
    currentStreakDays = 1;
    for (let i = sortedDays.length - 1; i > 0; i--) {
      if (toDayNumber(sortedDays[i]) - toDayNumber(sortedDays[i - 1]) === 1) {
        currentStreakDays += 1;
      } else {
        break;
      }
    }
  }

  return { currentStreakDays, bestStreakDays };
}

export interface ModuleProgressSummary {
  sessionsCount: number;
  accuracyPercent: number | null;
  avgPaceMs: number | null;
  statusLabel: string;
}

export function useSpeedMathHistory() {
  const [history, setHistory] = useState<CompletedPracticeSession[]>(() =>
    speedMathStorage.getHistory()
  );
  const [profile, setProfile] = useState<UserSpeedMathProfile>(() =>
    speedMathStorage.getProfile()
  );
  const [memoryScores, setMemoryScores] = useState<MemoryBestScores>(() =>
    speedMathStorage.getMemoryScores()
  );

  const refresh = useCallback(() => {
    setHistory(speedMathStorage.getHistory());
    setProfile(speedMathStorage.getProfile());
    setMemoryScores(speedMathStorage.getMemoryScores());
  }, []);

  useEffect(() => {
    const onStorage = () => refresh();
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, [refresh]);

  const updateDisplayName = useCallback(
    (name: string) => {
      const cleaned = name.trim() || 'Aspirant';
      const next: UserSpeedMathProfile = { ...profile, displayName: cleaned };
      speedMathStorage.saveProfile(next);
      setProfile(next);
    },
    [profile]
  );

  const saveCompletedSession = useCallback((session: CompletedPracticeSession) => {
    const updated = speedMathStorage.saveSession(session);
    setHistory(updated);
  }, []);

  const clearAllHistory = useCallback(() => {
    speedMathStorage.clearHistory();
    setHistory([]);
  }, []);

  const updateMemoryScore = useCallback((updater: (prev: MemoryBestScores) => MemoryBestScores) => {
    setMemoryScores((prev) => {
      const next = updater(prev);
      speedMathStorage.saveMemoryScores(next);
      return next;
    });
  }, []);

  const aggregate = useMemo(() => {
    let totalAttempted = 0;
    let totalCorrect = 0;
    let totalQuestionsAnsweredOrSkipped = 0;
    let totalEvaluatedTimeMs = 0;
    let totalEvaluatedCount = 0;

    const moduleMap = new Map<
      CalculationModuleId,
      { sessions: number; correct: number; attempted: number; timeMs: number; evaluated: number }
    >();

    for (const s of history) {
      totalAttempted += s.analytics.attemptedQuestions;
      totalCorrect += s.analytics.correctCount;
      totalQuestionsAnsweredOrSkipped += s.analytics.totalQuestions;

      const sEvaluated = s.analytics.attemptedQuestions;
      totalEvaluatedCount += sEvaluated;
      totalEvaluatedTimeMs += s.analytics.averageTimeMs * sEvaluated;

      const prev = moduleMap.get(s.moduleId) ?? {
        sessions: 0,
        correct: 0,
        attempted: 0,
        timeMs: 0,
        evaluated: 0,
      };
      moduleMap.set(s.moduleId, {
        sessions: prev.sessions + 1,
        correct: prev.correct + s.analytics.correctCount,
        attempted: prev.attempted + s.analytics.attemptedQuestions,
        timeMs: prev.timeMs + s.analytics.averageTimeMs * sEvaluated,
        evaluated: prev.evaluated + sEvaluated,
      });
    }

    const overallAccuracy =
      totalAttempted > 0 ? Math.round((totalCorrect / totalAttempted) * 1000) / 10 : null;
    const avgPaceMs =
      totalEvaluatedCount > 0 ? Math.round(totalEvaluatedTimeMs / totalEvaluatedCount) : null;
    const { currentStreakDays, bestStreakDays } = computeDayStreaks(history);

    const getModuleSummary = (moduleId: CalculationModuleId): ModuleProgressSummary => {
      const m = moduleMap.get(moduleId);
      if (!m) {
        return {
          sessionsCount: 0,
          accuracyPercent: null,
          avgPaceMs: null,
          statusLabel: 'Start Drill',
        };
      }
      const acc = m.attempted > 0 ? Math.round((m.correct / m.attempted) * 100) : 0;
      const pace = m.evaluated > 0 ? Math.round(m.timeMs / m.evaluated) : null;
      const statusLabel =
        acc >= 94 ? 'Mastered' : acc >= 85 ? 'High Speed' : acc >= 70 ? 'Practicing' : 'Needs Drill';
      return {
        sessionsCount: m.sessions,
        accuracyPercent: acc,
        avgPaceMs: pace,
        statusLabel,
      };
    };

    return {
      totalSessions: history.length,
      totalQuestionsSolved: totalQuestionsAnsweredOrSkipped,
      overallAccuracy,
      avgPaceMs,
      currentStreakDays,
      bestStreakDays,
      getModuleSummary,
    };
  }, [history]);

  return {
    history,
    profile,
    memoryScores,
    aggregate,
    refresh,
    updateDisplayName,
    saveCompletedSession,
    clearAllHistory,
    updateMemoryScore,
  };
}

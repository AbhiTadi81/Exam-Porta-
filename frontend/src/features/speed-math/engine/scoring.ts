import { DIFFICULTY_CONFIGS } from '@/features/speed-math/data/difficultyConfig';
import { roundToDecimals } from '@/features/speed-math/engine/mathUtils';
import type {
  DifficultyLevel,
  PracticeIntensity,
  QuestionAttemptRecord,
  SessionAnalytics,
} from '@/features/speed-math/types/speedMath';

export function calculateQuestionPoints(params: {
  isCorrect: boolean;
  difficulty: DifficultyLevel;
  timeTakenMs: number;
  newStreak: number;
  intensity: PracticeIntensity;
}): number {
  const { isCorrect, difficulty, timeTakenMs, newStreak, intensity } = params;

  if (!isCorrect) {
    return intensity === 'pro' ? -5 : 0;
  }

  const base = DIFFICULTY_CONFIGS[difficulty].baseScorePerCorrect;
  const speedBonus = timeTakenMs <= 3000 ? 5 : timeTakenMs <= 6000 ? 2 : 0;
  const streakBonus = newStreak >= 2 ? Math.min(newStreak - 1, 5) * 2 : 0;
  const intensityBonus = intensity === 'pro' ? 5 : 0;

  return base + speedBonus + streakBonus + intensityBonus;
}

export function computeSessionAnalytics(
  attempts: readonly QuestionAttemptRecord[],
  totalTimeMs: number,
  maxStreak: number,
  finalStreak: number
): SessionAnalytics {
  const totalQuestions = attempts.length;
  let correctCount = 0;
  let incorrectCount = 0;
  let skippedCount = 0;
  let rawScore = 0;
  let totalEvaluatedDurationMs = 0;
  let evaluatedCount = 0;
  let fastestCorrectMs: number | null = null;

  for (const attempt of attempts) {
    rawScore += attempt.pointsAwarded;
    if (attempt.status === 'correct') {
      correctCount += 1;
      totalEvaluatedDurationMs += attempt.timeTakenMs;
      evaluatedCount += 1;
      if (fastestCorrectMs === null || attempt.timeTakenMs < fastestCorrectMs) {
        fastestCorrectMs = attempt.timeTakenMs;
      }
    } else if (attempt.status === 'incorrect') {
      incorrectCount += 1;
      totalEvaluatedDurationMs += attempt.timeTakenMs;
      evaluatedCount += 1;
    } else {
      skippedCount += 1;
    }
  }

  const attemptedQuestions = correctCount + incorrectCount;
  const accuracyPercentage =
    attemptedQuestions > 0 ? roundToDecimals((correctCount / attemptedQuestions) * 100, 1) : 0;

  const safeTotalTimeMs = Math.max(0, Math.round(totalTimeMs));
  const averageTimeMs =
    evaluatedCount > 0 ? Math.round(totalEvaluatedDurationMs / evaluatedCount) : 0;

  return {
    totalQuestions,
    attemptedQuestions,
    correctCount,
    incorrectCount,
    skippedCount,
    accuracyPercentage,
    totalTimeMs: safeTotalTimeMs,
    averageTimeMs,
    fastestCorrectMs,
    finalStreak,
    maxStreak,
    finalScore: Math.max(0, rawScore),
  };
}

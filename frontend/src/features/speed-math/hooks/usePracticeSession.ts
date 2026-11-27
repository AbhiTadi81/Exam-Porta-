import { useCallback, useEffect, useRef, useState } from 'react';
import {
  formatInputDisplay,
  sanitizeRawNumericInput,
  validateSubmittedAnswer,
} from '@/features/speed-math/engine/answerValidator';
import { generateQuestionBatch } from '@/features/speed-math/engine/questionGenerator';
import {
  calculateQuestionPoints,
  computeSessionAnalytics,
} from '@/features/speed-math/engine/scoring';
import { speedMathStorage } from '@/features/speed-math/services/storageService';
import type {
  ActiveSessionDraft,
  AnswerInterfaceMode,
  CompletedPracticeSession,
  GeneratedQuestion,
  PracticeConfig,
  QuestionAttemptRecord,
} from '@/features/speed-math/types/speedMath';

export interface QuestionFeedbackState {
  status: 'correct' | 'incorrect' | 'validation-error';
  message: string;
  correctAnswerFormatted?: string;
  explanation?: string;
  selectedOptionLabel?: 'A' | 'B' | 'C' | 'D';
  awaitingContinue: boolean;
}

interface UsePracticeSessionOptions {
  initialConfig: PracticeConfig;
  initialDraft?: ActiveSessionDraft | null;
  userId: string;
  onComplete: (completed: CompletedPracticeSession) => void;
}

export function usePracticeSession({
  initialConfig,
  initialDraft,
  userId,
  onComplete,
}: UsePracticeSessionOptions) {
  const isTimedMode = initialConfig.pacingMode === 'timed';
  const isFixedQuotaMode =
    initialConfig.pacingMode === 'question-based' || initialConfig.pacingMode === 'mixed';
  const totalDurationMs = isTimedMode ? Math.max(1, initialConfig.durationMinutes) * 60 * 1000 : 0;

  const seenKeysRef = useRef<Set<string>>(
    new Set(initialDraft?.questions.map((q) => q.dedupeKey) ?? [])
  );

  const [sessionId] = useState<string>(
    () => initialDraft?.sessionId ?? `sess_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`
  );
  const [config] = useState<PracticeConfig>(initialDraft?.config ?? initialConfig);
  const [questions, setQuestions] = useState<GeneratedQuestion[]>(() => {
    if (initialDraft?.questions.length) {
      return initialDraft.questions;
    }
    const initialCount = isFixedQuotaMode ? Math.max(1, initialConfig.questionCount) : 25;
    return generateQuestionBatch(initialConfig, initialCount, seenKeysRef.current);
  });

  const [currentIndex, setCurrentIndex] = useState<number>(initialDraft?.currentIndex ?? 0);
  const [attempts, setAttempts] = useState<QuestionAttemptRecord[]>(initialDraft?.attempts ?? []);
  const [retryIds] = useState<Set<string>>(
    () => new Set(initialDraft?.attempts.filter((a) => a.isRetryAttempt).map((a) => a.questionId) ?? [])
  );
  const [rawInput, setRawInput] = useState<string>('');
  const [interfaceMode, setInterfaceMode] = useState<AnswerInterfaceMode>(
    initialDraft?.config.answerInterface ?? initialConfig.answerInterface
  );
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [feedback, setFeedback] = useState<QuestionFeedbackState | null>(null);
  const [currentStreak, setCurrentStreak] = useState<number>(initialDraft?.currentStreak ?? 0);
  const [maxStreak, setMaxStreak] = useState<number>(initialDraft?.maxStreak ?? 0);
  const [runningScore, setRunningScore] = useState<number>(initialDraft?.runningScore ?? 0);

  // Wall-clock timer tracking refs (single source of truth, zero drift)
  const startedAtMsRef = useRef<number>(initialDraft?.startedAtMs ?? Date.now());
  const accumulatedPausedMsRef = useRef<number>(initialDraft?.accumulatedPausedMs ?? 0);
  const pauseStartedAtMsRef = useRef<number | null>(null);
  const questionStartedAtMsRef = useRef<number>(Date.now());
  const questionPausedMsRef = useRef<number>(0);

  const [elapsedMs, setElapsedMs] = useState<number>(() =>
    Math.max(0, Date.now() - startedAtMsRef.current - accumulatedPausedMsRef.current)
  );

  const isCompletedRef = useRef<boolean>(false);
  const isEvaluatingRef = useRef<boolean>(false);
  const autoAdvanceTimerRef = useRef<number | null>(null);
  const attemptsRef = useRef<QuestionAttemptRecord[]>(attempts);
  const maxStreakRef = useRef<number>(maxStreak);
  const currentStreakRef = useRef<number>(currentStreak);
  const questionsRef = useRef<GeneratedQuestion[]>(questions);
  const currentIndexRef = useRef<number>(currentIndex);

  attemptsRef.current = attempts;
  maxStreakRef.current = maxStreak;
  currentStreakRef.current = currentStreak;
  questionsRef.current = questions;
  currentIndexRef.current = currentIndex;

  const currentQuestion = questions[currentIndex] ?? null;
  const remainingMs = isTimedMode ? Math.max(0, totalDurationMs - elapsedMs) : 0;

  const clearPendingAdvanceTimer = useCallback(() => {
    if (autoAdvanceTimerRef.current !== null) {
      window.clearTimeout(autoAdvanceTimerRef.current);
      autoAdvanceTimerRef.current = null;
    }
  }, []);

  const finalizeSession = useCallback(
    (overrideAttempts?: QuestionAttemptRecord[]) => {
      if (isCompletedRef.current) {
        return;
      }
      isCompletedRef.current = true;
      clearPendingAdvanceTimer();

      const now = Date.now();
      let extraPaused = 0;
      if (pauseStartedAtMsRef.current !== null) {
        extraPaused = now - pauseStartedAtMsRef.current;
      }
      const totalActiveMs = Math.max(
        0,
        now - startedAtMsRef.current - accumulatedPausedMsRef.current - extraPaused
      );
      const effectiveTotalTimeMs = isTimedMode ? Math.min(totalDurationMs, totalActiveMs) : totalActiveMs;

      const finalAttempts = overrideAttempts ?? attemptsRef.current;
      const analytics = computeSessionAnalytics(
        finalAttempts,
        effectiveTotalTimeMs,
        maxStreakRef.current,
        currentStreakRef.current
      );

      const completed: CompletedPracticeSession = {
        sessionId,
        userId,
        moduleId: config.moduleId,
        moduleTitle: config.moduleTitle,
        pacingMode: config.pacingMode,
        difficulty: config.difficulty,
        selectedOperations: config.selectedOperations,
        intensity: config.intensity,
        answerInterface: interfaceMode,
        startedAt: new Date(startedAtMsRef.current).toISOString(),
        endedAt: new Date(now).toISOString(),
        analytics,
        attempts: finalAttempts,
      };

      speedMathStorage.clearActiveDraft();
      onComplete(completed);
    },
    [
      clearPendingAdvanceTimer,
      config,
      interfaceMode,
      isTimedMode,
      onComplete,
      sessionId,
      totalDurationMs,
      userId,
    ]
  );

  // Persist active draft cleanly across accidental refreshes
  useEffect(() => {
    if (isCompletedRef.current) return;
    speedMathStorage.saveActiveDraft({
      sessionId,
      config,
      startedAtMs: startedAtMsRef.current,
      accumulatedPausedMs: accumulatedPausedMsRef.current,
      questions,
      currentIndex,
      attempts,
      retryQueue: [],
      currentStreak,
      maxStreak,
      runningScore,
    });
  }, [attempts, config, currentIndex, currentStreak, maxStreak, questions, runningScore, sessionId]);

  // Centralized single timer loop + visibility change sync
  useEffect(() => {
    if (isPaused || isCompletedRef.current) {
      return;
    }

    const syncClock = () => {
      if (isCompletedRef.current || isPaused) return;
      const activeElapsed = Math.max(
        0,
        Date.now() - startedAtMsRef.current - accumulatedPausedMsRef.current
      );
      setElapsedMs(activeElapsed);

      if (isTimedMode && activeElapsed >= totalDurationMs) {
        finalizeSession();
      }
    };

    syncClock();
    const intervalId = window.setInterval(syncClock, 200);
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        syncClock();
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [finalizeSession, isPaused, isTimedMode, totalDurationMs]);

  // Cleanup any pending timeouts on unmount
  useEffect(() => {
    return () => {
      clearPendingAdvanceTimer();
    };
  }, [clearPendingAdvanceTimer]);

  const advanceToNextQuestion = useCallback(
    (latestAttempts: QuestionAttemptRecord[]) => {
      clearPendingAdvanceTimer();
      isEvaluatingRef.current = false;
      setFeedback(null);
      setRawInput('');

      if (isCompletedRef.current) return;

      const nextIdx = currentIndexRef.current + 1;

      if (isFixedQuotaMode && nextIdx >= questionsRef.current.length) {
        finalizeSession(latestAttempts);
        return;
      }

      if (!isFixedQuotaMode && nextIdx >= questionsRef.current.length - 4) {
        const more = generateQuestionBatch(config, 15, seenKeysRef.current);
        setQuestions((prev) => [...prev, ...more]);
      }

      questionStartedAtMsRef.current = Date.now();
      questionPausedMsRef.current = 0;
      setCurrentIndex(nextIdx);
    },
    [clearPendingAdvanceTimer, config, finalizeSession, isFixedQuotaMode]
  );

  const continueAfterFeedback = useCallback(() => {
    if (!feedback?.awaitingContinue) return;
    advanceToNextQuestion(attemptsRef.current);
  }, [advanceToNextQuestion, feedback]);

  const evaluateAnswer = useCallback(
    (inputValue: string, selectedOptionLabel?: 'A' | 'B' | 'C' | 'D') => {
      if (isPaused || isCompletedRef.current || isEvaluatingRef.current || !currentQuestion) {
        return;
      }

      if (feedback?.awaitingContinue) {
        continueAfterFeedback();
        return;
      }

      const validation = validateSubmittedAnswer(
        inputValue,
        currentQuestion.correctAnswer,
        currentQuestion.allowsDecimal
      );

      if (!validation.isValidInput || validation.parsedValue === null) {
        setFeedback({
          status: 'validation-error',
          message: validation.errorReason ?? 'Please enter a valid number.',
          awaitingContinue: false,
        });
        return;
      }

      isEvaluatingRef.current = true;
      const now = Date.now();
      const timeTakenMs = Math.max(
        100,
        now - questionStartedAtMsRef.current - questionPausedMsRef.current
      );

      const isCorrect = validation.isCorrect;
      const nextStreak = isCorrect ? currentStreakRef.current + 1 : 0;
      const nextMaxStreak = Math.max(maxStreakRef.current, nextStreak);
      const pointsAwarded = calculateQuestionPoints({
        isCorrect,
        difficulty: config.difficulty,
        timeTakenMs,
        newStreak: nextStreak,
        intensity: config.intensity,
      });

      const record: QuestionAttemptRecord = {
        questionId: currentQuestion.id,
        prompt: currentQuestion.prompt,
        operation: currentQuestion.operation,
        correctAnswer: currentQuestion.correctAnswer,
        formattedCorrectAnswer: currentQuestion.formattedAnswer,
        userAnswer: validation.parsedValue,
        rawInput: inputValue,
        status: isCorrect ? 'correct' : 'incorrect',
        timeTakenMs,
        pointsAwarded,
        explanation: currentQuestion.explanation,
        isRetryAttempt: retryIds.has(currentQuestion.id),
      };

      const nextAttempts = [...attemptsRef.current, record];
      setAttempts(nextAttempts);
      setCurrentStreak(nextStreak);
      setMaxStreak(nextMaxStreak);
      setRunningScore((prev) => Math.max(0, prev + pointsAwarded));

      if (isCorrect) {
        setFeedback({
          status: 'correct',
          message: `Correct! +${pointsAwarded} pts`,
          selectedOptionLabel,
          awaitingContinue: false,
        });
        autoAdvanceTimerRef.current = window.setTimeout(() => {
          advanceToNextQuestion(nextAttempts);
        }, config.intensity === 'pro' ? 240 : 420);
        return;
      }

      // Wrong answer handling according to error policy + intensity
      if (config.errorPolicy === 'retry' && !retryIds.has(currentQuestion.id)) {
        const retryQuestion: GeneratedQuestion = {
          ...currentQuestion,
          id: `${currentQuestion.id}_retry`,
        };
        retryIds.add(retryQuestion.id);
        setQuestions((prev) => {
          const insertAt = Math.min(prev.length, currentIndexRef.current + 3);
          const copy = [...prev];
          copy.splice(insertAt, 0, retryQuestion);
          return copy;
        });
      }

      if (config.errorPolicy === 'ignore' || config.intensity === 'pro') {
        setFeedback({
          status: 'incorrect',
          message: `Incorrect • Correct: ${currentQuestion.formattedAnswer}`,
          correctAnswerFormatted: currentQuestion.formattedAnswer,
          selectedOptionLabel,
          awaitingContinue: false,
        });
        autoAdvanceTimerRef.current = window.setTimeout(() => {
          advanceToNextQuestion(nextAttempts);
        }, config.intensity === 'pro' ? 350 : 650);
        return;
      }

      // Immediate feedback: show correct answer & shortcut explanation until user presses Next / Enter
      setFeedback({
        status: 'incorrect',
        message: `Incorrect — Correct Answer: ${currentQuestion.formattedAnswer}`,
        correctAnswerFormatted: currentQuestion.formattedAnswer,
        explanation: currentQuestion.explanation,
        selectedOptionLabel,
        awaitingContinue: true,
      });
    },
    [
      advanceToNextQuestion,
      config.difficulty,
      config.errorPolicy,
      config.intensity,
      continueAfterFeedback,
      currentQuestion,
      feedback?.awaitingContinue,
      isPaused,
      retryIds,
    ]
  );

  const skipQuestion = useCallback(() => {
    if (isPaused || isCompletedRef.current || isEvaluatingRef.current || !currentQuestion) {
      return;
    }
    if (feedback?.awaitingContinue) {
      continueAfterFeedback();
      return;
    }

    isEvaluatingRef.current = true;
    const now = Date.now();
    const timeTakenMs = Math.max(
      100,
      now - questionStartedAtMsRef.current - questionPausedMsRef.current
    );

    const record: QuestionAttemptRecord = {
      questionId: currentQuestion.id,
      prompt: currentQuestion.prompt,
      operation: currentQuestion.operation,
      correctAnswer: currentQuestion.correctAnswer,
      formattedCorrectAnswer: currentQuestion.formattedAnswer,
      userAnswer: null,
      rawInput: '',
      status: 'skipped',
      timeTakenMs,
      pointsAwarded: 0,
      explanation: currentQuestion.explanation,
      isRetryAttempt: retryIds.has(currentQuestion.id),
    };

    const nextAttempts = [...attemptsRef.current, record];
    setAttempts(nextAttempts);
    setCurrentStreak(0);
    advanceToNextQuestion(nextAttempts);
  }, [
    advanceToNextQuestion,
    continueAfterFeedback,
    currentQuestion,
    feedback?.awaitingContinue,
    isPaused,
    retryIds,
  ]);

  const pauseSession = useCallback(() => {
    if (isPaused || isCompletedRef.current) return;
    pauseStartedAtMsRef.current = Date.now();
    setIsPaused(true);
  }, [isPaused]);

  const resumeSession = useCallback(() => {
    if (!isPaused || isCompletedRef.current) return;
    if (pauseStartedAtMsRef.current !== null) {
      const pauseDelta = Date.now() - pauseStartedAtMsRef.current;
      accumulatedPausedMsRef.current += pauseDelta;
      questionPausedMsRef.current += pauseDelta;
      pauseStartedAtMsRef.current = null;
    }
    setIsPaused(false);
  }, [isPaused]);

  const appendChar = useCallback(
    (char: string) => {
      if (isPaused || isEvaluatingRef.current || !currentQuestion) return;
      setFeedback((prev) => (prev?.status === 'validation-error' ? null : prev));

      if (char === '-') {
        if (!currentQuestion.allowsNegative && config.difficulty !== 'hard' && config.difficulty !== 'expert') {
          return;
        }
        setRawInput((prev) => (prev.startsWith('-') ? prev.slice(1) : `-${prev}`));
        return;
      }

      if (char === '.') {
        setRawInput((prev) => {
          if (prev.includes('.')) return prev;
          if (prev === '' || prev === '-') return `${prev}0.`;
          return `${prev}.`;
        });
        return;
      }

      if (char >= '0' && char <= '9') {
        setRawInput((prev) => {
          if (prev.length >= 10) return prev;
          return sanitizeRawNumericInput(prev + char, true, true);
        });
      }
    },
    [config.difficulty, currentQuestion, isPaused]
  );

  const backspace = useCallback(() => {
    if (isPaused || isEvaluatingRef.current) return;
    setFeedback((prev) => (prev?.status === 'validation-error' ? null : prev));
    setRawInput((prev) => prev.slice(0, -1));
  }, [isPaused]);

  const clearInput = useCallback(() => {
    if (isPaused || isEvaluatingRef.current) return;
    setFeedback((prev) => (prev?.status === 'validation-error' ? null : prev));
    setRawInput('');
  }, [isPaused]);

  const toggleInterfaceMode = useCallback(() => {
    setInterfaceMode((prev) => (prev === 'numeric' ? 'mcq' : 'numeric'));
  }, []);

  const attemptedCount = attempts.filter((a) => a.status !== 'skipped').length;
  const correctCount = attempts.filter((a) => a.status === 'correct').length;
  const incorrectCount = attempts.filter((a) => a.status === 'incorrect').length;
  const skippedCount = attempts.filter((a) => a.status === 'skipped').length;
  const liveAccuracy =
    attemptedCount > 0 ? Math.round((correctCount / attemptedCount) * 100) : 100;

  return {
    sessionId,
    config,
    currentQuestion,
    currentIndex,
    totalPlannedQuestions: isFixedQuotaMode ? questions.length : null,
    attempts,
    rawInput,
    formattedInput: formatInputDisplay(rawInput),
    interfaceMode,
    isPaused,
    feedback,
    elapsedMs,
    remainingMs,
    isTimedMode,
    isFixedQuotaMode,
    currentStreak,
    maxStreak,
    runningScore,
    correctCount,
    incorrectCount,
    skippedCount,
    attemptedCount,
    liveAccuracy,
    appendChar,
    backspace,
    clearInput,
    submitCurrentAnswer: () => evaluateAnswer(rawInput),
    submitMcqOption: (option: { label: 'A' | 'B' | 'C' | 'D'; value: number }) =>
      evaluateAnswer(String(option.value), option.label),
    skipQuestion,
    continueAfterFeedback,
    pauseSession,
    resumeSession,
    finishEarly: () => finalizeSession(),
    toggleInterfaceMode,
  };
}

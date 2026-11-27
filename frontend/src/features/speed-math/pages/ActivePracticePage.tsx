import { useCallback, useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, XCircle } from 'lucide-react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { McqOptionsGrid } from '@/features/speed-math/components/McqOptionsGrid';
import { NumericKeypad } from '@/features/speed-math/components/NumericKeypad';
import { PauseSessionModal } from '@/features/speed-math/components/PauseSessionModal';
import { PracticeAside } from '@/features/speed-math/components/PracticeAside';
import { SessionHud } from '@/features/speed-math/components/SessionHud';
import { usePracticeSession } from '@/features/speed-math/hooks/usePracticeSession';
import { useSpeedMathHistory } from '@/features/speed-math/hooks/useSpeedMathHistory';
import { speedMathStorage } from '@/features/speed-math/services/storageService';
import type {
  ActiveSessionDraft,
  CompletedPracticeSession,
  PracticeConfig,
} from '@/features/speed-math/types/speedMath';
import { cn } from '@/utils/cn';

interface LocationState {
  config?: PracticeConfig;
  resumeDraft?: boolean;
}

export function ActivePracticePage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { profile, saveCompletedSession } = useSpeedMathHistory();

  const [initialSetup] = useState<{
    config: PracticeConfig | null;
    draft: ActiveSessionDraft | null;
  }>(() => {
    const state = (location.state as LocationState | null) ?? null;
    if (state?.config) {
      return { config: state.config, draft: null };
    }
    const storedDraft = speedMathStorage.loadActiveDraft();
    if (storedDraft) {
      return { config: storedDraft.config, draft: storedDraft };
    }
    return { config: null, draft: null };
  });

  if (!initialSetup.config) {
    return <Navigate to="/speed-math/configure/powers" replace />;
  }

  return (
    <ActivePracticeRunner
      initialConfig={initialSetup.config}
      initialDraft={initialSetup.draft}
      userId={profile.userId}
      onSessionComplete={(completed) => {
        saveCompletedSession(completed);
        navigate(`/speed-math/results/${completed.sessionId}`, {
          replace: true,
          state: { session: completed },
        });
      }}
    />
  );
}

interface ActivePracticeRunnerProps {
  initialConfig: PracticeConfig;
  initialDraft: ActiveSessionDraft | null;
  userId: string;
  onSessionComplete: (completed: CompletedPracticeSession) => void;
}

function ActivePracticeRunner({
  initialConfig,
  initialDraft,
  userId,
  onSessionComplete,
}: ActivePracticeRunnerProps) {
  const session = usePracticeSession({
    initialConfig,
    initialDraft,
    userId,
    onComplete: onSessionComplete,
  });

  const handleGlobalKeyDown = useCallback(
    (event: KeyboardEvent) => {
      if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) {
        return;
      }

      if (event.key === 'Escape') {
        event.preventDefault();
        if (session.isPaused) session.resumeSession();
        else session.pauseSession();
        return;
      }

      if (session.isPaused) return;

      if (event.key === 'Enter') {
        event.preventDefault();
        if (session.feedback?.awaitingContinue) {
          session.continueAfterFeedback();
        } else if (session.interfaceMode === 'numeric') {
          session.submitCurrentAnswer();
        }
        return;
      }

      if (event.code === 'Space') {
        event.preventDefault();
        session.skipQuestion();
        return;
      }

      if (session.interfaceMode === 'mcq' && session.currentQuestion) {
        const idx = ['1', '2', '3', '4'].indexOf(event.key);
        if (idx !== -1 && session.currentQuestion.mcqOptions[idx]) {
          event.preventDefault();
          const opt = session.currentQuestion.mcqOptions[idx];
          session.submitMcqOption({ label: opt.label, value: opt.value });
        }
        return;
      }

      if (event.key >= '0' && event.key <= '9') {
        session.appendChar(event.key);
      } else if (event.key === 'Backspace') {
        event.preventDefault();
        session.backspace();
      } else if (event.key === '.') {
        session.appendChar('.');
      } else if (event.key === '-' || event.key === '_') {
        session.appendChar('-');
      }
    },
    [session]
  );

  useEffect(() => {
    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, [handleGlobalKeyDown]);

  const q = session.currentQuestion;
  const evaluatedSoFar = session.attempts.filter((a) => a.status !== 'skipped');
  const avgPaceSoFarMs =
    evaluatedSoFar.length > 0
      ? Math.round(
          evaluatedSoFar.reduce((sum, item) => sum + item.timeTakenMs, 0) / evaluatedSoFar.length
        )
      : null;

  return (
    <div className="max-w-5xl mx-auto w-full px-gutter sm:px-gutter-lg py-space-md flex flex-col gap-space-md sm:gap-space-lg">
      <SessionHud
        questionNumber={session.currentIndex + 1}
        totalQuestions={session.totalPlannedQuestions}
        isTimedMode={session.isTimedMode}
        elapsedMs={session.elapsedMs}
        remainingMs={session.remainingMs}
        score={session.runningScore}
        accuracy={session.liveAccuracy}
        interfaceMode={session.interfaceMode}
        onPause={session.pauseSession}
        onToggleInterface={session.toggleInterfaceMode}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg items-start">
        {/* PRIMARY INTERACTIVE WORKSPACE (8 COLS) */}
        <section className="lg:col-span-8 flex flex-col gap-space-md">
          {/* Question Presentation Slab */}
          <div className="relative bg-surface-container-low rounded-xl p-space-lg sm:p-space-xl flex flex-col items-center justify-center text-center shadow-sm overflow-hidden">
            <div className="absolute top-4 left-4 flex items-center gap-space-xs">
              <span className="px-space-md py-1 rounded-full bg-surface-container-lowest text-primary font-label-md text-label-md shadow-sm">
                {session.config.difficulty.toUpperCase()} • {session.config.intensity === 'pro' ? 'PRO RUN' : 'STANDARD'}
              </span>
            </div>

            {q && (
              <div className="my-4 sm:my-6 pt-5 flex flex-col items-center">
                <div className="text-4xl sm:text-6xl lg:text-7xl font-display font-bold text-on-surface tracking-tight select-none break-words max-w-full">
                  {q.prompt}
                </div>
                <p className="mt-space-sm font-label-lg text-label-lg text-on-surface-variant flex flex-wrap items-center justify-center gap-1.5">
                  <span>{session.config.moduleTitle}</span>
                  <span className="text-outline-variant" aria-hidden="true">
                    •
                  </span>
                  <span className="text-primary font-semibold">{q.subtitle}</span>
                </p>
              </div>
            )}

            {/* Answer Visual Display Container (shown in Numeric Mode, compact in MCQ) */}
            {session.interfaceMode === 'numeric' && (
              <div className="w-full max-w-sm mx-auto">
                <div
                  id="answer-display-box"
                  className={cn(
                    'h-16 w-full bg-surface-container-lowest rounded-xl flex items-center justify-center px-space-lg shadow-sm transition-all',
                    session.feedback?.status === 'correct' && 'ring-2 ring-success bg-success-container',
                    session.feedback?.status === 'incorrect' && 'ring-2 ring-error bg-error-container',
                    session.feedback?.status === 'validation-error' && 'ring-2 ring-primary'
                  )}
                >
                  <div className="flex items-center text-3xl sm:text-5xl font-metric-num text-on-surface tracking-wider font-bold">
                    <span id="entered-digits" className="tabular-nums">
                      {session.formattedInput}
                    </span>
                    <span
                      id="blinking-cursor"
                      className="inline-block w-0.5 h-9 bg-primary ml-1 animate-pulse"
                      aria-hidden="true"
                    />
                  </div>
                </div>

                <div className="mt-2 flex items-center justify-between text-on-surface-variant font-label-md text-label-md px-1">
                  <span>Press digits on physical keyboard</span>
                  <button
                    type="button"
                    onClick={session.clearInput}
                    className="text-primary hover:underline cursor-pointer"
                  >
                    Clear
                  </button>
                </div>
              </div>
            )}

            {/* Live Answer / Validation Feedback Banner */}
            {session.feedback && (
              <div
                role={session.feedback.status === 'validation-error' ? 'alert' : 'status'}
                className={cn(
                  'mt-space-md w-full max-w-md rounded-xl px-4 py-3 flex flex-col gap-1 text-left shadow-xs',
                  session.feedback.status === 'correct' && 'bg-success-container text-success',
                  session.feedback.status === 'incorrect' &&
                    'bg-error-container text-on-error-container',
                  session.feedback.status === 'validation-error' &&
                    'bg-primary-fixed text-on-primary-fixed'
                )}
              >
                <div className="flex items-center gap-2 font-label-lg text-label-lg font-bold">
                  {session.feedback.status === 'correct' && (
                    <CheckCircle2 className="w-5 h-5 shrink-0" aria-hidden="true" />
                  )}
                  {session.feedback.status === 'incorrect' && (
                    <XCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
                  )}
                  {session.feedback.status === 'validation-error' && (
                    <AlertCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
                  )}
                  <span>{session.feedback.message}</span>
                </div>
                {session.feedback.explanation && (
                  <p className="font-mono text-body-sm text-on-surface-variant pl-7">
                    {session.feedback.explanation}
                  </p>
                )}
                {session.feedback.awaitingContinue && (
                  <div className="pt-1 pl-7">
                    <button
                      type="button"
                      onClick={session.continueAfterFeedback}
                      className="px-4 py-1.5 rounded-lg bg-primary-container text-on-primary font-label-md text-label-md font-bold cursor-pointer hover:bg-secondary"
                    >
                      Next Question (Enter) →
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* ACTIVE DRILL INTERFACE */}
          {q && session.interfaceMode === 'numeric' && (
            <NumericKeypad
              allowsDecimal={
                q.allowsDecimal || session.config.allowDecimalDivision || session.config.moduleId === 'decimal'
              }
              allowsNegative={
                q.allowsNegative ||
                session.config.difficulty === 'hard' ||
                session.config.difficulty === 'expert'
              }
              awaitingContinue={Boolean(session.feedback?.awaitingContinue)}
              onDigitOrSymbol={session.appendChar}
              onBackspace={session.backspace}
              onSkip={session.skipQuestion}
              onSubmit={session.submitCurrentAnswer}
            />
          )}

          {q && session.interfaceMode === 'mcq' && (
            <McqOptionsGrid
              question={q}
              feedback={session.feedback}
              onSelectOption={session.submitMcqOption}
              onSkip={session.skipQuestion}
              onContinue={session.continueAfterFeedback}
            />
          )}
        </section>

        {/* LATERAL COGNITIVE INTEL (4 COLS) */}
        <PracticeAside
          hint={q?.hint ?? ''}
          intensity={session.config.intensity}
          currentStreak={session.currentStreak}
          maxStreak={session.maxStreak}
          correctCount={session.correctCount}
          incorrectCount={session.incorrectCount}
          skippedCount={session.skippedCount}
          averagePaceMs={avgPaceSoFarMs}
          isUntimedQuickMode={session.config.pacingMode === 'quick'}
          onFinishQuickSession={session.finishEarly}
        />
      </div>

      <PauseSessionModal
        isOpen={session.isPaused}
        completedCount={session.attempts.length}
        totalPlanned={session.totalPlannedQuestions}
        accuracy={session.liveAccuracy}
        isTimedMode={session.isTimedMode}
        elapsedMs={session.elapsedMs}
        remainingMs={session.remainingMs}
        onResume={session.resumeSession}
        onEndAndSave={session.finishEarly}
      />
    </div>
  );
}

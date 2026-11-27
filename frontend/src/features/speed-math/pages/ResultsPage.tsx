import {
  ArrowLeft,
  Award,
  CheckCircle2,
  Clock,
  Flame,
  Gauge,
  RotateCcw,
  SkipForward,
  SlidersHorizontal,
  XCircle,
  Zap,
} from 'lucide-react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { CALCULATION_MODULE_MAP } from '@/features/speed-math/data/modules';
import { formatDurationClock, formatNumericAnswer, formatPaceSeconds } from '@/features/speed-math/engine/mathUtils';
import { speedMathStorage } from '@/features/speed-math/services/storageService';
import type { CompletedPracticeSession, PracticeConfig } from '@/features/speed-math/types/speedMath';
import { cn } from '@/utils/cn';

export function ResultsPage() {
  const { sessionId } = useParams<{ sessionId: string }>();
  const location = useLocation();
  const navigate = useNavigate();

  const routeState = (location.state as { session?: CompletedPracticeSession } | null) ?? null;
  const session: CompletedPracticeSession | null =
    routeState?.session ?? (sessionId ? speedMathStorage.getSessionById(sessionId) : null);

  if (!session) {
    return (
      <div className="max-w-3xl mx-auto w-full px-gutter sm:px-gutter-lg py-16">
        <div className="rounded-2xl bg-surface-container-low p-space-xl text-center shadow-sm">
          <h1 className="font-headline-lg text-headline-lg text-on-surface font-bold">
            Session Results Not Found
          </h1>
          <p className="font-body-md text-body-md text-on-surface-variant mt-2 mb-6">
            This practice session could not be located in your local history.
          </p>
          <Link
            to="/speed-math"
            className="inline-flex items-center gap-2 px-space-lg py-3 rounded-xl bg-primary-container text-on-primary font-label-lg text-label-lg font-bold shadow-sm hover:bg-secondary transition-colors"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Return to Speed Math Dashboard</span>
          </Link>
        </div>
      </div>
    );
  }

  const { analytics } = session;
  const moduleMeta = CALCULATION_MODULE_MAP[session.moduleId];

  const rebuildConfig = (): PracticeConfig => ({
    moduleId: session.moduleId,
    moduleTitle: session.moduleTitle,
    operation: session.selectedOperations[0] ?? moduleMeta.defaultOperation,
    selectedOperations: session.selectedOperations,
    difficulty: session.difficulty,
    rangeMin: moduleMeta.defaultRange.min,
    rangeMax: moduleMeta.defaultRange.max,
    allowDecimalDivision: false,
    pacingMode: session.pacingMode,
    durationMinutes: 2,
    questionCount: Math.max(10, analytics.totalQuestions || 20),
    intensity: session.intensity,
    answerInterface: session.answerInterface,
    errorPolicy: 'immediate',
  });

  const handlePracticeAgain = () => {
    speedMathStorage.clearActiveDraft();
    navigate('/speed-math/session', { state: { config: rebuildConfig() } });
  };

  const handleConfigureReturn = (focusSection?: 'difficulty' | 'operation') => {
    navigate(`/speed-math/configure/${session.moduleId}`, {
      state: { config: rebuildConfig(), focusSection },
    });
  };

  const summaryHeadline =
    analytics.accuracyPercentage >= 90
      ? 'Exceptional Cognitive Precision'
      : analytics.accuracyPercentage >= 75
        ? 'Solid Arithmetic Momentum'
        : 'Steady Foundation Built';

  return (
    <div className="max-w-5xl mx-auto w-full px-gutter sm:px-gutter-lg py-space-xl flex flex-col gap-space-xl">
      {/* Top Bar */}
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <Link
          to="/speed-math"
          className="inline-flex items-center gap-space-xs text-primary font-label-lg text-label-lg hover:text-secondary transition-colors group"
        >
          <ArrowLeft
            className="w-5 h-5 transition-transform group-hover:-translate-x-1"
            aria-hidden="true"
          />
          <span>Return to Speed Math Dashboard</span>
        </Link>

        <span className="px-space-md py-1 rounded-full bg-surface-container-low text-on-surface-variant font-label-md text-label-md capitalize">
          {session.difficulty} • {session.pacingMode.replace('-', ' ')} •{' '}
          {session.intensity === 'pro' ? 'Pro Run' : 'Normal Mode'}
        </span>
      </div>

      {/* Results Hero Banner */}
      <section className="rounded-2xl bg-surface-container-low p-space-lg sm:p-space-xl shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-space-lg">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary-fixed text-primary font-label-md text-label-md font-bold uppercase tracking-wider mb-3">
            <Award className="w-4 h-4" aria-hidden="true" />
            <span>Session Complete • {session.moduleTitle}</span>
          </div>
          <h1 className="font-display text-display-mobile sm:text-headline-lg text-on-surface font-bold">
            {summaryHeadline}
          </h1>
          <p className="font-body-md text-body-md text-on-surface-variant mt-1">
            Completed {analytics.totalQuestions} question{analytics.totalQuestions === 1 ? '' : 's'}{' '}
            in {formatDurationClock(Math.round(analytics.totalTimeMs / 1000))}.
          </p>
        </div>

        <div className="flex items-center gap-space-md flex-wrap sm:flex-nowrap">
          <div className="bg-surface-container-lowest rounded-xl p-space-md sm:px-space-lg shadow-sm min-w-[130px] flex-1 sm:flex-initial text-center">
            <div className="font-label-md text-label-md text-on-surface-variant uppercase">
              Final Score
            </div>
            <div className="font-metric-num text-metric-num text-primary font-bold mt-1">
              {analytics.finalScore}
            </div>
          </div>
          <div className="bg-surface-container-lowest rounded-xl p-space-md sm:px-space-lg shadow-sm min-w-[130px] flex-1 sm:flex-initial text-center">
            <div className="font-label-md text-label-md text-on-surface-variant uppercase">
              Accuracy
            </div>
            <div className="font-metric-num text-metric-num text-on-surface font-bold mt-1">
              {analytics.accuracyPercentage}
              <span className="text-label-lg text-primary">%</span>
            </div>
          </div>
        </div>
      </section>

      {/* Detailed Performance Grid */}
      <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-space-sm">
        <div className="rounded-xl bg-surface-container-lowest p-space-md shadow-sm flex flex-col gap-1">
          <div className="flex items-center gap-1.5 text-success font-label-md text-label-md">
            <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
            <span>Correct</span>
          </div>
          <span className="font-metric-num text-metric-num text-on-surface font-bold">
            {analytics.correctCount}
          </span>
        </div>

        <div className="rounded-xl bg-surface-container-lowest p-space-md shadow-sm flex flex-col gap-1">
          <div className="flex items-center gap-1.5 text-error font-label-md text-label-md">
            <XCircle className="w-4 h-4" aria-hidden="true" />
            <span>Incorrect</span>
          </div>
          <span className="font-metric-num text-metric-num text-on-surface font-bold">
            {analytics.incorrectCount}
          </span>
        </div>

        <div className="rounded-xl bg-surface-container-lowest p-space-md shadow-sm flex flex-col gap-1">
          <div className="flex items-center gap-1.5 text-on-surface-variant font-label-md text-label-md">
            <SkipForward className="w-4 h-4" aria-hidden="true" />
            <span>Skipped</span>
          </div>
          <span className="font-metric-num text-metric-num text-on-surface font-bold">
            {analytics.skippedCount}
          </span>
        </div>

        <div className="rounded-xl bg-surface-container-lowest p-space-md shadow-sm flex flex-col gap-1">
          <div className="flex items-center gap-1.5 text-primary font-label-md text-label-md">
            <Clock className="w-4 h-4" aria-hidden="true" />
            <span>Total Time</span>
          </div>
          <span className="font-metric-num text-metric-num text-on-surface font-bold">
            {formatDurationClock(Math.round(analytics.totalTimeMs / 1000))}
          </span>
        </div>

        <div className="rounded-xl bg-surface-container-lowest p-space-md shadow-sm flex flex-col gap-1">
          <div className="flex items-center gap-1.5 text-secondary font-label-md text-label-md">
            <Gauge className="w-4 h-4" aria-hidden="true" />
            <span>Avg Pace</span>
          </div>
          <span className="font-metric-num text-metric-num text-on-surface font-bold">
            {analytics.attemptedQuestions > 0 ? formatPaceSeconds(analytics.averageTimeMs) : '--'}
          </span>
        </div>

        <div className="rounded-xl bg-surface-container-lowest p-space-md shadow-sm flex flex-col gap-1">
          <div className="flex items-center gap-1.5 text-primary font-label-md text-label-md">
            <Flame className="w-4 h-4" aria-hidden="true" />
            <span>Max Streak</span>
          </div>
          <span className="font-metric-num text-metric-num text-on-surface font-bold">
            {analytics.maxStreak}
          </span>
          {analytics.fastestCorrectMs !== null && (
            <span className="font-body-sm text-[11px] text-on-surface-variant">
              Fastest: {formatPaceSeconds(analytics.fastestCorrectMs)}
            </span>
          )}
        </div>
      </section>

      {/* Action Row */}
      <section className="flex flex-wrap items-center gap-space-sm">
        <button
          type="button"
          onClick={handlePracticeAgain}
          className="px-space-lg py-3 rounded-xl bg-primary-container text-on-primary hover:bg-secondary font-label-lg text-label-lg font-bold shadow-sm inline-flex items-center gap-2 cursor-pointer transition-colors"
        >
          <RotateCcw className="w-4 h-4" aria-hidden="true" />
          <span>Practice Again</span>
        </button>

        <button
          type="button"
          onClick={() => handleConfigureReturn('difficulty')}
          className="px-space-lg py-3 rounded-xl bg-surface-container-lowest text-on-surface hover:bg-surface-container-low font-label-lg text-label-lg font-semibold shadow-sm inline-flex items-center gap-2 cursor-pointer transition-colors"
        >
          <SlidersHorizontal className="w-4 h-4 text-primary" aria-hidden="true" />
          <span>Try Another Difficulty</span>
        </button>

        <button
          type="button"
          onClick={() => handleConfigureReturn('operation')}
          className="px-space-lg py-3 rounded-xl bg-surface-container-lowest text-on-surface hover:bg-surface-container-low font-label-lg text-label-lg font-semibold shadow-sm inline-flex items-center gap-2 cursor-pointer transition-colors"
        >
          <Zap className="w-4 h-4 text-secondary" aria-hidden="true" />
          <span>Change Operation</span>
        </button>

        <Link
          to="/speed-math"
          className="px-space-lg py-3 rounded-xl bg-surface-container text-on-surface-variant hover:text-on-surface font-label-lg text-label-lg font-semibold inline-flex items-center gap-2 transition-colors"
        >
          <span>Return to Dashboard</span>
        </Link>
      </section>

      {/* Question-Wise Results Breakdown */}
      <section className="rounded-2xl bg-surface-container-lowest p-space-lg sm:p-space-xl shadow-sm flex flex-col gap-space-md">
        <div className="flex items-center justify-between">
          <div>
            <span className="font-label-md text-label-md text-primary uppercase font-bold">
              Attempt Log
            </span>
            <h2 className="font-headline-sm text-headline-sm text-on-surface font-bold">
              Question-Wise Breakdown
            </h2>
          </div>
          <span className="font-label-md text-label-md text-on-surface-variant">
            {session.attempts.length} recorded
          </span>
        </div>

        {session.attempts.length === 0 ? (
          <p className="font-body-md text-body-md text-on-surface-variant py-6 text-center bg-surface-container-low rounded-xl">
            No questions were completed before this session ended.
          </p>
        ) : (
          <div className="flex flex-col gap-space-xs">
            {session.attempts.map((item, idx) => (
              <div
                key={`${item.questionId}-${idx}`}
                className={cn(
                  'rounded-xl p-space-md flex flex-col sm:flex-row sm:items-center justify-between gap-2',
                  item.status === 'correct'
                    ? 'bg-surface-container-low/60'
                    : item.status === 'incorrect'
                      ? 'bg-error-container/40'
                      : 'bg-surface-container/70'
                )}
              >
                <div className="flex items-start gap-3">
                  <span className="font-mono text-label-md text-on-surface-variant pt-0.5 shrink-0">
                    #{idx + 1}
                  </span>
                  <div>
                    <div className="font-title-lg text-title-lg text-on-surface font-bold">
                      {item.prompt}
                    </div>
                    <div className="font-body-sm text-body-sm text-on-surface-variant mt-0.5 flex flex-wrap items-center gap-2">
                      {item.status === 'skipped' ? (
                        <span>Skipped • Correct: {item.formattedCorrectAnswer}</span>
                      ) : (
                        <>
                          <span>
                            Your answer:{' '}
                            <strong
                              className={
                                item.status === 'correct' ? 'text-success' : 'text-error'
                              }
                            >
                              {item.userAnswer !== null
                                ? formatNumericAnswer(item.userAnswer)
                                : item.rawInput}
                            </strong>
                          </span>
                          {item.status === 'incorrect' && (
                            <>
                              <span>•</span>
                              <span>
                                Correct:{' '}
                                <strong className="text-success">
                                  {item.formattedCorrectAnswer}
                                </strong>
                              </span>
                            </>
                          )}
                        </>
                      )}
                      <span>•</span>
                      <span className="font-mono">{item.explanation}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3 self-end sm:self-center shrink-0">
                  <span className="font-label-md text-label-md text-on-surface-variant">
                    {formatPaceSeconds(item.timeTakenMs)}
                  </span>
                  <span
                    className={cn(
                      'px-2.5 py-1 rounded-full font-label-md text-[11px] font-bold uppercase',
                      item.status === 'correct' && 'bg-success-container text-success',
                      item.status === 'incorrect' && 'bg-error-container text-on-error-container',
                      item.status === 'skipped' && 'bg-surface-container text-on-surface-variant'
                    )}
                  >
                    {item.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

import { ArrowLeft, BadgeCheck, Keyboard, LayoutGrid, Timer } from 'lucide-react';
import { formatDurationClock } from '@/features/speed-math/engine/mathUtils';
import type { AnswerInterfaceMode } from '@/features/speed-math/types/speedMath';

interface SessionHudProps {
  questionNumber: number;
  totalQuestions: number | null;
  isTimedMode: boolean;
  elapsedMs: number;
  remainingMs: number;
  score: number;
  accuracy: number;
  interfaceMode: AnswerInterfaceMode;
  onPause: () => void;
  onToggleInterface: () => void;
}

export function SessionHud({
  questionNumber,
  totalQuestions,
  isTimedMode,
  elapsedMs,
  remainingMs,
  score,
  accuracy,
  interfaceMode,
  onPause,
  onToggleInterface,
}: SessionHudProps) {
  const displayClock = isTimedMode
    ? formatDurationClock(Math.ceil(remainingMs / 1000))
    : formatDurationClock(Math.floor(elapsedMs / 1000));

  const progressPercent =
    totalQuestions && totalQuestions > 0
      ? Math.min(100, Math.round((questionNumber / totalQuestions) * 100))
      : Math.min(100, ((questionNumber - 1) % 20) * 5 + 5);

  const progressText = totalQuestions
    ? `Question ${questionNumber} of ${totalQuestions}`
    : `Question ${questionNumber} • Open Sprint`;

  const mobileCountText = totalQuestions ? `${questionNumber} / ${totalQuestions}` : `#${questionNumber}`;

  return (
    <div className="w-full bg-surface-container-lowest rounded-xl p-space-md shadow-sm flex flex-col md:flex-row items-center justify-between gap-space-md">
      {/* Back / Pause trigger */}
      <div className="flex items-center gap-space-md w-full md:w-auto justify-between md:justify-start">
        <button
          id="pause-session-btn"
          type="button"
          onClick={onPause}
          className="group flex items-center gap-space-xs px-space-md py-space-sm rounded-xl bg-surface-container-low hover:bg-surface-container text-on-surface-variant hover:text-on-surface transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container"
        >
          <ArrowLeft
            className="w-[18px] h-[18px] group-hover:-translate-x-0.5 transition-transform text-secondary"
            aria-hidden="true"
          />
          <span className="font-label-lg text-label-lg">Pause</span>
        </button>

        <div className="flex items-center gap-space-sm md:hidden">
          <span className="px-space-md py-1 rounded-full bg-surface-container text-on-surface-variant font-label-md text-label-md">
            {mobileCountText}
          </span>
          <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-inverse-surface text-inverse-on-surface font-label-md text-label-md shadow-sm">
            <Timer className="w-[15px] h-[15px] text-secondary-container" aria-hidden="true" />
            <span className="tabular-nums font-bold">{displayClock}</span>
          </div>
        </div>
      </div>

      {/* Linear Question Tracker (Desktop / Tablet) */}
      <div className="hidden md:flex flex-col flex-1 max-w-sm px-space-md">
        <div className="flex items-center justify-between mb-1.5">
          <span className="font-label-md text-label-md text-on-surface-variant">
            Session Progress
          </span>
          <span className="font-label-md text-label-md text-primary font-bold">{progressText}</span>
        </div>
        <div className="w-full h-2 rounded-full bg-surface-container overflow-hidden">
          <div
            className="h-full bg-primary-container rounded-full transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {/* Session Telemetry & Input Mode */}
      <div className="flex items-center gap-space-sm w-full md:w-auto justify-between md:justify-end flex-wrap">
        <div className="hidden md:flex items-center gap-1.5 px-space-md py-1.5 rounded-full bg-inverse-surface text-inverse-on-surface font-label-md text-label-md shadow-sm">
          <Timer
            className="w-4 h-4 text-secondary-container animate-pulse"
            aria-hidden="true"
          />
          <span id="session-timer" className="tabular-nums font-bold tracking-tight">
            {displayClock}
          </span>
        </div>

        <div className="flex items-center gap-space-xs px-3 sm:px-space-md py-1.5 rounded-full bg-surface-container-low text-on-surface-variant font-label-md text-label-md">
          <BadgeCheck className="w-4 h-4 text-primary" aria-hidden="true" />
          <span>
            Score: <strong className="text-on-surface">{score}</strong>
          </span>
          <span className="text-outline-variant">•</span>
          <span className="text-primary font-bold">{accuracy}% Acc</span>
        </div>

        <button
          id="mode-toggle-btn"
          type="button"
          onClick={onToggleInterface}
          className="flex items-center gap-1 px-3 sm:px-space-md py-1.5 rounded-full bg-surface-container hover:bg-surface-container-high text-on-surface font-label-md text-label-md transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container"
        >
          {interfaceMode === 'numeric' ? (
            <>
              <Keyboard className="w-4 h-4 text-secondary" aria-hidden="true" />
              <span>Numpad Mode</span>
            </>
          ) : (
            <>
              <LayoutGrid className="w-4 h-4 text-secondary" aria-hidden="true" />
              <span>MCQ Mode</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}

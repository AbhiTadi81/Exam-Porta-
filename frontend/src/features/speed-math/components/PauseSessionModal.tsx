import { PauseCircle, Play } from 'lucide-react';
import { formatDurationClock } from '@/features/speed-math/engine/mathUtils';

interface PauseSessionModalProps {
  isOpen: boolean;
  completedCount: number;
  totalPlanned: number | null;
  accuracy: number;
  isTimedMode: boolean;
  elapsedMs: number;
  remainingMs: number;
  onResume: () => void;
  onEndAndSave: () => void;
}

export function PauseSessionModal({
  isOpen,
  completedCount,
  totalPlanned,
  accuracy,
  isTimedMode,
  elapsedMs,
  remainingMs,
  onResume,
  onEndAndSave,
}: PauseSessionModalProps) {
  if (!isOpen) return null;

  const clockLabel = isTimedMode ? 'Remaining' : 'Elapsed';
  const clockValue = isTimedMode
    ? formatDurationClock(Math.ceil(remainingMs / 1000))
    : formatDurationClock(Math.floor(elapsedMs / 1000));

  return (
    <div
      id="pause-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pause-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-on-surface/40 backdrop-blur-xs p-gutter"
    >
      <div className="bg-surface-container-lowest rounded-xl max-w-md w-full p-space-xl shadow-xl flex flex-col gap-space-lg">
        <div className="flex items-center gap-space-md">
          <div className="w-12 h-12 rounded-xl bg-surface-container-low flex items-center justify-center shrink-0">
            <PauseCircle className="w-7 h-7 text-primary" aria-hidden="true" />
          </div>
          <div>
            <h3
              id="pause-modal-title"
              className="font-headline-sm text-headline-sm text-on-surface font-bold"
            >
              Session Paused
            </h3>
            <p className="font-body-sm text-body-sm text-on-surface-variant">
              Your sprint timer and accuracy metrics are frozen.
            </p>
          </div>
        </div>

        <div className="bg-surface-container-low rounded-xl p-space-md flex justify-around text-center">
          <div>
            <div className="font-headline-sm text-headline-sm text-on-surface font-bold">
              {totalPlanned ? `${completedCount} / ${totalPlanned}` : `${completedCount} solved`}
            </div>
            <div className="font-label-md text-label-md text-on-surface-variant">Completed</div>
          </div>
          <div className="w-px bg-outline-variant" />
          <div>
            <div className="font-headline-sm text-headline-sm text-primary font-bold">
              {accuracy}%
            </div>
            <div className="font-label-md text-label-md text-on-surface-variant">Accuracy</div>
          </div>
          <div className="w-px bg-outline-variant" />
          <div>
            <div className="font-headline-sm text-headline-sm text-on-surface font-bold tabular-nums">
              {clockValue}
            </div>
            <div className="font-label-md text-label-md text-on-surface-variant">{clockLabel}</div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-space-sm pt-space-xs">
          <button
            id="resume-session-btn"
            type="button"
            onClick={onResume}
            className="flex-1 h-12 rounded-xl bg-primary-container text-on-primary hover:opacity-90 font-label-lg text-label-lg font-bold flex items-center justify-center gap-space-xs shadow-md transition-all cursor-pointer"
          >
            <Play className="w-5 h-5" aria-hidden="true" />
            <span>Resume Sprint</span>
          </button>
          <button
            id="quit-session-btn"
            type="button"
            onClick={onEndAndSave}
            className="flex-1 h-12 rounded-xl bg-surface-container hover:bg-surface-container-high text-on-surface font-label-lg text-label-lg flex items-center justify-center transition-colors cursor-pointer"
          >
            End &amp; Save Progress
          </button>
        </div>
      </div>
    </div>
  );
}

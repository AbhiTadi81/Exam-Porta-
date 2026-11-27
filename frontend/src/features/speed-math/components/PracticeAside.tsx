import { CheckCircle2, Flame, Keyboard, Lightbulb, Sparkles } from 'lucide-react';
import { formatPaceSeconds } from '@/features/speed-math/engine/mathUtils';
import type { PracticeIntensity } from '@/features/speed-math/types/speedMath';

interface PracticeAsideProps {
  hint: string;
  intensity: PracticeIntensity;
  currentStreak: number;
  maxStreak: number;
  correctCount: number;
  incorrectCount: number;
  skippedCount: number;
  averagePaceMs: number | null;
  isUntimedQuickMode: boolean;
  onFinishQuickSession: () => void;
}

export function PracticeAside({
  hint,
  intensity,
  currentStreak,
  maxStreak,
  correctCount,
  incorrectCount,
  skippedCount,
  averagePaceMs,
  isUntimedQuickMode,
  onFinishQuickSession,
}: PracticeAsideProps) {
  return (
    <aside className="lg:col-span-4 flex flex-col gap-space-md">
      {/* Rapid Method Hint Card */}
      <div className="rounded-xl bg-surface-container-lowest p-space-lg shadow-sm flex flex-col gap-space-sm">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-space-xs">
            <Lightbulb className="w-4 h-4 text-primary" aria-hidden="true" />
            <h2 className="font-label-lg text-label-lg text-on-surface font-bold">
              Rapid Method Hint
            </h2>
          </div>
          <span className="font-label-md text-label-md text-outline uppercase">
            {intensity === 'pro' ? 'Pro Run' : 'Mental Cue'}
          </span>
        </div>
        <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
          {intensity === 'pro'
            ? 'Hints are suppressed in Pro Run mode to mirror timed exam pressure.'
            : hint}
        </p>
      </div>

      {/* Live Pacing & Rhythm Card */}
      <div className="rounded-xl bg-surface-container-lowest p-space-lg shadow-sm flex flex-col gap-space-md">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-space-xs">
            <Flame className="w-4 h-4 text-primary" aria-hidden="true" />
            <h2 className="font-label-lg text-label-lg text-on-surface font-bold">
              Live Pacing &amp; Rhythm
            </h2>
          </div>
          <span className="font-label-md text-label-md text-primary font-bold">
            {currentStreak} Streak
          </span>
        </div>

        <div className="grid grid-cols-2 gap-space-sm">
          <div className="rounded-lg bg-surface-container-low p-space-sm text-center">
            <div className="font-title-lg text-title-lg text-success font-bold">{correctCount}</div>
            <div className="font-label-md text-label-md text-on-surface-variant">Correct</div>
          </div>
          <div className="rounded-lg bg-surface-container-low p-space-sm text-center">
            <div className="font-title-lg text-title-lg text-error font-bold">{incorrectCount}</div>
            <div className="font-label-md text-label-md text-on-surface-variant">Incorrect</div>
          </div>
          <div className="rounded-lg bg-surface-container p-space-sm text-center">
            <div className="font-title-lg text-title-lg text-on-surface font-bold">
              {skippedCount}
            </div>
            <div className="font-label-md text-label-md text-on-surface-variant">Skipped</div>
          </div>
          <div className="rounded-lg bg-surface-container p-space-sm text-center">
            <div className="font-title-lg text-title-lg text-primary font-bold">
              {averagePaceMs !== null ? formatPaceSeconds(averagePaceMs) : '--'}
            </div>
            <div className="font-label-md text-label-md text-on-surface-variant">Avg Pace</div>
          </div>
        </div>
      </div>

      {/* Quick Reference / Hotkeys */}
      <div className="rounded-xl bg-surface-container-lowest p-space-lg shadow-sm flex flex-col gap-space-sm">
        <div className="flex items-center gap-space-xs">
          <Keyboard className="w-4 h-4 text-secondary" aria-hidden="true" />
          <h2 className="font-label-lg text-label-lg text-on-surface font-bold">
            Keyboard Controls
          </h2>
        </div>
        <div className="flex flex-col gap-1.5 font-body-sm text-body-sm text-on-surface-variant">
          <div className="flex justify-between">
            <span>Input Digits / Decimal</span>
            <kbd className="px-2 py-0.5 rounded bg-surface-container font-mono text-xs text-on-surface">
              0-9 . -
            </kbd>
          </div>
          <div className="flex justify-between">
            <span>Submit Answer</span>
            <kbd className="px-2 py-0.5 rounded bg-surface-container font-mono text-xs text-on-surface">
              Enter
            </kbd>
          </div>
          <div className="flex justify-between">
            <span>Skip Question</span>
            <kbd className="px-2 py-0.5 rounded bg-surface-container font-mono text-xs text-on-surface">
              Space
            </kbd>
          </div>
          <div className="flex justify-between">
            <span>MCQ Quick Pick</span>
            <kbd className="px-2 py-0.5 rounded bg-surface-container font-mono text-xs text-on-surface">
              1 – 4
            </kbd>
          </div>
        </div>
      </div>

      {/* Contextual Motivation / Finish Untimed Sprint */}
      <div className="rounded-xl bg-surface-container-low p-space-lg flex flex-col gap-space-sm">
        <div className="flex items-center gap-space-xs text-primary font-label-lg text-label-lg font-bold">
          <Sparkles className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>
            {maxStreak >= 5
              ? `Momentum locked — ${maxStreak} consecutive correct!`
              : 'Stay relaxed and visualize number decomposition.'}
          </span>
        </div>
        {isUntimedQuickMode && (
          <button
            type="button"
            onClick={onFinishQuickSession}
            className="mt-1 w-full h-11 rounded-xl bg-primary-container text-on-primary hover:bg-secondary font-label-lg text-label-lg font-bold flex items-center justify-center gap-2 shadow-sm cursor-pointer transition-colors"
          >
            <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
            <span>Finish &amp; View Results</span>
          </button>
        )}
      </div>
    </aside>
  );
}

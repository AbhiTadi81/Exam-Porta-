import { useState } from 'react';
import {
  ArrowLeft,
  BadgeCheck,
  Calculator,
  Flame,
  History,
  Timer,
  Trash2,
  User,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { formatDurationClock, formatPaceSeconds } from '@/features/speed-math/engine/mathUtils';
import { useSpeedMathHistory } from '@/features/speed-math/hooks/useSpeedMathHistory';

export function ProfileHistoryPage() {
  const navigate = useNavigate();
  const { history, profile, aggregate, updateDisplayName, clearAllHistory } =
    useSpeedMathHistory();

  const [nameInput, setNameInput] = useState(profile.displayName);
  const [savedNotice, setSavedNotice] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);

  const handleSaveName = (e: React.FormEvent) => {
    e.preventDefault();
    updateDisplayName(nameInput);
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 1800);
  };

  return (
    <div className="max-w-5xl mx-auto w-full px-gutter sm:px-gutter-lg py-space-xl flex flex-col gap-space-xl">
      <div className="flex items-center justify-between gap-2">
        <Link
          to="/speed-math"
          className="inline-flex items-center gap-space-xs text-primary font-label-lg text-label-lg hover:text-secondary transition-colors group"
        >
          <ArrowLeft
            className="w-5 h-5 transition-transform group-hover:-translate-x-1"
            aria-hidden="true"
          />
          <span>Back to Speed Math Home</span>
        </Link>
      </div>

      {/* Profile Header & Name Editor */}
      <section className="rounded-2xl bg-surface-container-low p-space-lg sm:p-space-xl shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-space-lg">
        <div className="flex items-center gap-space-md">
          <div className="w-14 h-14 rounded-2xl bg-surface-container-lowest flex items-center justify-center text-primary shadow-xs shrink-0">
            <User className="w-7 h-7" aria-hidden="true" />
          </div>
          <div>
            <span className="font-label-md text-label-md text-primary uppercase font-bold">
              Speed Math Profile
            </span>
            <h1 className="font-headline-lg text-headline-lg text-on-surface font-bold">
              {profile.displayName}
            </h1>
          </div>
        </div>

        <form onSubmit={handleSaveName} className="flex items-center gap-2">
          <input
            aria-label="Display name"
            type="text"
            maxLength={32}
            value={nameInput}
            onChange={(e) => setNameInput(e.target.value)}
            className="h-10 px-3 rounded-xl bg-surface-container-lowest border border-outline-variant text-body-md text-on-surface focus:outline-none focus:ring-2 focus:ring-primary-container"
          />
          <button
            type="submit"
            className="h-10 px-4 rounded-xl bg-primary-container text-on-primary font-label-md text-label-md font-bold cursor-pointer hover:bg-secondary"
          >
            {savedNotice ? 'Saved' : 'Update Name'}
          </button>
        </form>
      </section>

      {/* Aggregate Telemetry */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-space-md">
        <div className="rounded-xl bg-surface-container-lowest p-space-lg shadow-sm flex items-center gap-3">
          <BadgeCheck className="w-6 h-6 text-primary shrink-0" aria-hidden="true" />
          <div>
            <div className="font-label-md text-label-md text-on-surface-variant">Accuracy</div>
            <div className="font-metric-num text-metric-num font-bold">
              {aggregate.overallAccuracy !== null ? `${aggregate.overallAccuracy}%` : '--'}
            </div>
          </div>
        </div>

        <div className="rounded-xl bg-surface-container-lowest p-space-lg shadow-sm flex items-center gap-3">
          <Calculator className="w-6 h-6 text-secondary shrink-0" aria-hidden="true" />
          <div>
            <div className="font-label-md text-label-md text-on-surface-variant">Questions</div>
            <div className="font-metric-num text-metric-num font-bold">
              {aggregate.totalQuestionsSolved.toLocaleString('en-US')}
            </div>
          </div>
        </div>

        <div className="rounded-xl bg-surface-container-lowest p-space-lg shadow-sm flex items-center gap-3">
          <Timer className="w-6 h-6 text-primary shrink-0" aria-hidden="true" />
          <div>
            <div className="font-label-md text-label-md text-on-surface-variant">Avg Pace</div>
            <div className="font-metric-num text-metric-num font-bold">
              {aggregate.avgPaceMs !== null ? formatPaceSeconds(aggregate.avgPaceMs) : '--'}
            </div>
          </div>
        </div>

        <div className="rounded-xl bg-surface-container-lowest p-space-lg shadow-sm flex items-center gap-3">
          <Flame className="w-6 h-6 text-primary shrink-0" aria-hidden="true" />
          <div>
            <div className="font-label-md text-label-md text-on-surface-variant">Best Streak</div>
            <div className="font-metric-num text-metric-num font-bold">
              {aggregate.bestStreakDays}d
            </div>
          </div>
        </div>
      </section>

      {/* Practice Session History */}
      <section className="rounded-2xl bg-surface-container-lowest p-space-lg sm:p-space-xl shadow-sm flex flex-col gap-space-md">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <History className="w-5 h-5 text-primary" aria-hidden="true" />
            <h2 className="font-headline-sm text-headline-sm text-on-surface font-bold">
              Practice Session History ({history.length})
            </h2>
          </div>

          {history.length > 0 &&
            (confirmClear ? (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    clearAllHistory();
                    setConfirmClear(false);
                  }}
                  className="px-3 py-1.5 rounded-lg bg-error text-on-error font-label-md text-label-md font-bold cursor-pointer"
                >
                  Confirm Clear
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="px-3 py-1.5 rounded-lg bg-surface-container text-on-surface font-label-md text-label-md cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface-container hover:bg-error-container hover:text-on-error-container font-label-md text-label-md text-on-surface-variant cursor-pointer transition-colors"
              >
                <Trash2 className="w-4 h-4" aria-hidden="true" />
                <span>Clear History</span>
              </button>
            ))}
        </div>

        {history.length === 0 ? (
          <div className="rounded-xl bg-surface-container-low p-space-xl text-center">
            <p className="font-body-md text-body-md text-on-surface-variant mb-4">
              You have not completed any Speed Math sessions yet. Start a drill to record your
              first benchmark!
            </p>
            <Link
              to="/speed-math/configure/powers"
              className="inline-flex items-center px-space-lg py-2.5 rounded-xl bg-primary-container text-on-primary font-label-lg text-label-lg font-bold hover:bg-secondary transition-colors"
            >
              Configure First Drill →
            </Link>
          </div>
        ) : (
          <div className="flex flex-col gap-space-xs">
            {history.map((s) => (
              <button
                key={s.sessionId}
                type="button"
                onClick={() =>
                  navigate(`/speed-math/results/${s.sessionId}`, { state: { session: s } })
                }
                className="w-full text-left rounded-xl bg-surface-container-low/70 hover:bg-surface-container-low p-space-md flex flex-col sm:flex-row sm:items-center justify-between gap-2 transition-colors cursor-pointer"
              >
                <div>
                  <div className="font-title-lg text-title-lg text-on-surface font-semibold">
                    {s.moduleTitle}{' '}
                    <span className="text-body-sm font-normal text-on-surface-variant capitalize">
                      • {s.difficulty} • {s.pacingMode.replace('-', ' ')}
                    </span>
                  </div>
                  <div className="font-body-sm text-body-sm text-on-surface-variant">
                    {new Date(s.endedAt).toLocaleString()} • {s.analytics.correctCount}/
                    {s.analytics.totalQuestions} correct • Time:{' '}
                    {formatDurationClock(Math.round(s.analytics.totalTimeMs / 1000))}
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <span className="px-3 py-1 rounded-full bg-surface-container-lowest font-label-md text-label-md text-primary font-bold shadow-xs">
                    {s.analytics.accuracyPercentage}% Acc
                  </span>
                  <span className="font-title-lg text-title-lg text-on-surface font-bold">
                    {s.analytics.finalScore} pts
                  </span>
                </div>
              </button>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

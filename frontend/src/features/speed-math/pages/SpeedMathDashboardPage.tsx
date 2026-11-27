import { useEffect, useState } from 'react';
import {
  ArrowRight,
  BadgeCheck,
  BookOpen,
  Calculator,
  Flame,
  Lightbulb,
  PlayCircle,
  Timer,
  Trash2,
} from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { HandbookModal } from '@/features/speed-math/components/HandbookModal';
import { MemoryIcon, ModuleCard } from '@/features/speed-math/components/ModuleCard';
import {
  CALCULATION_MODULES,
  MEMORY_BOOSTERS,
  REFERENCE_TOPICS,
} from '@/features/speed-math/data/modules';
import { useSpeedMathHistory } from '@/features/speed-math/hooks/useSpeedMathHistory';
import { speedMathStorage } from '@/features/speed-math/services/storageService';
import type {
  ActiveSessionDraft,
  CalculationModuleId,
  PracticeConfig,
  ReferenceTopic,
} from '@/features/speed-math/types/speedMath';
import { cn } from '@/utils/cn';

function getTimeGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export function SpeedMathDashboardPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { profile, aggregate, memoryScores } = useSpeedMathHistory();

  const [selectedRefId, setSelectedRefId] = useState<string>(REFERENCE_TOPICS[0].id);
  const [handbookTopic, setHandbookTopic] = useState<ReferenceTopic | null>(null);
  const [activeDraft, setActiveDraft] = useState<ActiveSessionDraft | null>(() =>
    speedMathStorage.loadActiveDraft()
  );

  useEffect(() => {
    if (!location.hash) return;
    const id = location.hash.slice(1);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [location.hash]);

  const activeReference =
    REFERENCE_TOPICS.find((t) => t.id === selectedRefId) ?? REFERENCE_TOPICS[0];

  const handleOpenModule = (moduleId: CalculationModuleId) => {
    navigate(`/speed-math/configure/${moduleId}`);
  };

  const handleStartRecommendedDrill = () => {
    const quickSquaresConfig: PracticeConfig = {
      moduleId: 'powers',
      moduleTitle: 'Powers Practice',
      operation: 'square',
      selectedOperations: ['square'],
      difficulty: 'hard',
      rangeMin: 50,
      rangeMax: 60,
      allowDecimalDivision: false,
      pacingMode: 'timed',
      durationMinutes: 2,
      questionCount: 20,
      intensity: 'normal',
      answerInterface: 'numeric',
      errorPolicy: 'immediate',
    };
    speedMathStorage.clearActiveDraft();
    navigate('/speed-math/session', { state: { config: quickSquaresConfig } });
  };

  const getMemoryMetricDisplay = (id: (typeof MEMORY_BOOSTERS)[number]['id']) => {
    if (id === 'number-memory') {
      const m = memoryScores['number-memory'];
      return m ? { left: 'Personal Best', right: `${m.digits} Digits` } : { left: 'Status', right: 'Ready' };
    }
    if (id === 'verbal-memory') {
      const m = memoryScores['verbal-memory'];
      return m ? { left: 'Best Score', right: `${m.score} Words` } : { left: 'Status', right: 'Ready' };
    }
    if (id === 'visual-memory') {
      const m = memoryScores['visual-memory'];
      return m ? { left: `Level ${m.level}`, right: `${m.grid} Pattern` } : { left: 'Status', right: 'Ready' };
    }
    if (id === 'focus-stroop') {
      const m = memoryScores['focus-stroop'];
      return m ? { left: `${m.accuracy}% Acc`, right: `${m.bestAvgMs} ms` } : { left: 'Status', right: 'Ready' };
    }
    const m = memoryScores['cross-math'];
    return m ? { left: 'Completed', right: `${m.solved} Solved` } : { left: 'Status', right: 'Ready' };
  };

  const streakDays = aggregate.currentStreakDays;

  return (
    <div className="max-w-7xl mx-auto w-full px-gutter sm:px-gutter-lg py-space-lg flex flex-col gap-space-xl">
      {/* Resume Draft Banner if user refreshed mid-session */}
      {activeDraft && (
        <div className="rounded-2xl bg-primary-fixed/50 border border-primary-container/40 p-space-md sm:px-space-lg flex flex-col sm:flex-row items-start sm:items-center justify-between gap-space-sm">
          <div>
            <div className="font-label-md text-label-md text-primary uppercase font-bold">
              Active Session In Progress
            </div>
            <p className="font-body-md text-body-md text-on-surface">
              Resume your paused <strong>{activeDraft.config.moduleTitle}</strong> drill (
              {activeDraft.attempts.length} answered so far).
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => navigate('/speed-math/session', { state: { resumeDraft: true } })}
              className="px-4 py-2 rounded-xl bg-primary-container text-on-primary font-label-lg text-label-lg font-bold inline-flex items-center gap-1.5 shadow-sm cursor-pointer hover:bg-secondary transition-colors"
            >
              <PlayCircle className="w-4 h-4" aria-hidden="true" />
              <span>Resume</span>
            </button>
            <button
              type="button"
              onClick={() => {
                speedMathStorage.clearActiveDraft();
                setActiveDraft(null);
              }}
              aria-label="Discard saved session draft"
              className="p-2 rounded-xl bg-surface-container-lowest text-on-surface-variant hover:text-error cursor-pointer"
            >
              <Trash2 className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      {/* Hero / Greeting Strip (Exact Stitch Code 2 Layout) */}
      <div className="relative w-full rounded-2xl bg-surface-container-low p-space-lg sm:p-space-xl overflow-hidden shadow-sm">
        <div className="absolute -right-16 -top-16 w-80 h-80 rounded-full bg-primary-fixed/25 blur-3xl pointer-events-none" />
        <div className="absolute left-1/3 -bottom-20 w-64 h-64 rounded-full bg-secondary-fixed/20 blur-2xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-space-lg">
          <div className="flex flex-col gap-space-xs">
            <div className="flex items-center gap-space-sm flex-wrap">
              <span className="font-label-md text-label-md px-3 py-1 rounded-full bg-surface-container text-primary font-bold uppercase tracking-wider">
                Cognitive Session #{aggregate.totalSessions + 1}
              </span>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-container-lowest text-secondary shadow-sm">
                <Flame className="w-[18px] h-[18px] text-primary fill-primary" aria-hidden="true" />
                <span className="font-label-lg text-label-lg font-bold">
                  {streakDays} {streakDays === 1 ? 'Day' : 'Days'} Streak
                </span>
              </div>
            </div>

            <h1 className="font-display text-display-mobile sm:text-display text-on-surface tracking-tight mt-1">
              {getTimeGreeting()}, {profile.displayName}
            </h1>
            <p className="font-body-md text-body-md text-on-surface-variant max-w-xl">
              {aggregate.totalSessions === 0
                ? 'Select any calculation module below to start your first Speed Math drill and build your live accuracy benchmark.'
                : 'Prime your arithmetic synapses before the speed drill. Focus on fast multi-digit reduction and square expansion.'}
            </p>
          </div>

          {/* Quick Stats Pill Stack (Genuine Computed Metrics) */}
          <div className="flex items-center gap-space-sm sm:gap-space-md flex-wrap lg:flex-nowrap shrink-0">
            <div className="bg-surface-container-lowest rounded-xl p-space-md sm:px-space-lg sm:py-space-md shadow-sm flex items-center gap-space-md min-w-[150px] flex-1 sm:flex-initial">
              <div className="w-11 h-11 rounded-lg bg-surface-container-low flex items-center justify-center shrink-0">
                <BadgeCheck className="w-6 h-6 text-primary" aria-hidden="true" />
              </div>
              <div>
                <div className="font-label-md text-label-md text-on-surface-variant uppercase tracking-wide">
                  Accuracy
                </div>
                <div className="font-metric-num text-metric-num text-on-surface font-bold">
                  {aggregate.overallAccuracy !== null ? (
                    <>
                      {aggregate.overallAccuracy}
                      <span className="text-label-lg text-primary font-semibold">%</span>
                    </>
                  ) : (
                    '--'
                  )}
                </div>
              </div>
            </div>

            <div className="bg-surface-container-lowest rounded-xl p-space-md sm:px-space-lg sm:py-space-md shadow-sm flex items-center gap-space-md min-w-[160px] flex-1 sm:flex-initial">
              <div className="w-11 h-11 rounded-lg bg-surface-container-low flex items-center justify-center shrink-0">
                <Calculator className="w-6 h-6 text-secondary" aria-hidden="true" />
              </div>
              <div>
                <div className="font-label-md text-label-md text-on-surface-variant uppercase tracking-wide">
                  Questions
                </div>
                <div className="font-metric-num text-metric-num text-on-surface font-bold">
                  {aggregate.totalQuestionsSolved.toLocaleString('en-US')}
                </div>
              </div>
            </div>

            <div className="bg-surface-container-lowest rounded-xl p-space-md sm:px-space-lg sm:py-space-md shadow-sm flex items-center gap-space-md min-w-[150px] flex-1 sm:flex-initial">
              <div className="w-11 h-11 rounded-lg bg-surface-container-low flex items-center justify-center shrink-0">
                <Timer className="w-6 h-6 text-primary" aria-hidden="true" />
              </div>
              <div>
                <div className="font-label-md text-label-md text-on-surface-variant uppercase tracking-wide">
                  Avg Pace
                </div>
                <div className="font-metric-num text-metric-num text-on-surface font-bold">
                  {aggregate.avgPaceMs !== null ? (
                    <>
                      {(aggregate.avgPaceMs / 1000).toFixed(1)}
                      <span className="text-label-lg text-on-surface-variant font-medium">s</span>
                    </>
                  ) : (
                    '--'
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Section D: Daily Recommendation & Tips */}
      <section className="relative rounded-2xl bg-surface-container-lowest p-space-lg shadow-sm overflow-hidden flex flex-col md:flex-row items-start md:items-center justify-between gap-space-md">
        <div className="absolute left-0 top-0 bottom-0 w-2 bg-primary" />
        <div className="flex items-center gap-space-md pl-space-xs">
          <div className="w-12 h-12 rounded-xl bg-primary-fixed/50 flex items-center justify-center shrink-0">
            <Lightbulb className="w-[26px] h-[26px] text-primary" aria-hidden="true" />
          </div>
          <div className="flex flex-col">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-label-md text-label-md text-primary font-bold tracking-wider uppercase">
                Daily Strategic Shortcut
              </span>
              <span className="inline-block w-1.5 h-1.5 rounded-full bg-outline-variant" />
              <span className="font-label-md text-label-md text-on-surface-variant">
                Recommended for SSC CGL Tier-1
              </span>
            </div>
            <p className="font-title-lg text-title-lg text-on-surface font-semibold mt-0.5">
              Train Mental Squares (50–60 range) — master{' '}
              <span className="font-metric-num text-primary text-[17px] font-bold tracking-normal">
                (50 + x)² = 2500 + 100x + x²
              </span>{' '}
              shortcuts today.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-space-sm shrink-0 self-end md:self-auto">
          <button
            id="quick-drill-btn"
            type="button"
            onClick={handleStartRecommendedDrill}
            className="px-space-md py-2.5 rounded-xl bg-primary text-on-primary font-label-lg text-label-lg font-bold shadow-sm hover:bg-secondary transition-all flex items-center gap-1.5 cursor-pointer"
          >
            <span>Start Drill</span>
            <ArrowRight className="w-[18px] h-[18px]" aria-hidden="true" />
          </button>
        </div>
      </section>

      {/* Section A: Calculation Grid (15 Modules) */}
      <section id="math-modules" className="flex flex-col gap-space-md scroll-mt-20">
        <div className="flex items-end justify-between gap-2">
          <div>
            <div className="font-label-md text-label-md text-primary font-bold uppercase tracking-wider">
              Core Arithmetic Agility
            </div>
            <h2 className="font-headline-lg text-headline-lg text-on-surface tracking-tight">
              Calculation Modules
            </h2>
          </div>

          <button
            type="button"
            onClick={() => handleOpenModule('calculation')}
            className="inline-flex items-center gap-1 font-label-lg text-label-lg text-primary hover:text-secondary font-bold transition-colors group cursor-pointer"
          >
            <span>Custom / Mixed (15)</span>
            <ArrowRight
              className="w-[18px] h-[18px] group-hover:translate-x-1 transition-transform"
              aria-hidden="true"
            />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-space-md">
          {CALCULATION_MODULES.map((mod) => (
            <ModuleCard
              key={mod.id}
              module={mod}
              summary={aggregate.getModuleSummary(mod.id)}
              onSelect={handleOpenModule}
            />
          ))}
        </div>
      </section>

      {/* Section B: Memory Booster (5 Cards) */}
      <section id="memory-booster" className="flex flex-col gap-space-md scroll-mt-20">
        <div className="flex items-end justify-between gap-2">
          <div>
            <div className="font-label-md text-label-md text-secondary font-bold uppercase tracking-wider">
              Working Memory Agility
            </div>
            <h2 className="font-headline-lg text-headline-lg text-on-surface tracking-tight">
              Memory Booster
            </h2>
          </div>

          <button
            type="button"
            onClick={() => navigate('/speed-math/memory/number-memory')}
            className="inline-flex items-center gap-1 font-label-lg text-label-lg text-secondary hover:text-primary font-bold transition-colors group cursor-pointer"
          >
            <span>See all (5)</span>
            <ArrowRight
              className="w-[18px] h-[18px] group-hover:translate-x-1 transition-transform"
              aria-hidden="true"
            />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-space-md">
          {MEMORY_BOOSTERS.map((game) => {
            const metric = getMemoryMetricDisplay(game.id);
            const isPrimary = game.tone === 'primary';
            return (
              <button
                key={game.id}
                type="button"
                onClick={() => navigate(`/speed-math/memory/${game.id}`)}
                className="text-left bg-surface-container-lowest rounded-2xl p-space-md sm:p-space-lg shadow-sm hover:shadow-md hover:bg-surface-container-low/60 transition-all flex flex-col justify-between cursor-pointer group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container"
              >
                <div>
                  <div
                    className={cn(
                      'w-11 h-11 rounded-xl bg-surface-container-low flex items-center justify-center transition-colors',
                      isPrimary
                        ? 'text-primary group-hover:bg-primary-fixed'
                        : 'text-secondary group-hover:bg-secondary-fixed'
                    )}
                  >
                    <MemoryIcon name={game.iconName} className="w-6 h-6" />
                  </div>
                  <h3
                    className={cn(
                      'font-headline-sm text-headline-sm text-on-surface mt-space-md transition-colors',
                      isPrimary ? 'group-hover:text-primary' : 'group-hover:text-secondary'
                    )}
                  >
                    {game.title}
                  </h3>
                  <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">
                    {game.description}
                  </p>
                </div>

                <div className="mt-space-md pt-space-sm flex items-center justify-between w-full">
                  <span className="font-label-md text-label-md text-on-surface-variant">
                    {metric.left}
                  </span>
                  <span
                    className={cn(
                      'font-label-md text-label-md font-bold',
                      isPrimary ? 'text-primary' : 'text-secondary'
                    )}
                  >
                    {metric.right}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Section C: Learn & Reference */}
      <section id="learn-reference" className="flex flex-col gap-space-md mb-space-lg scroll-mt-20">
        <div className="flex items-center justify-between">
          <div>
            <div className="font-label-md text-label-md text-primary font-bold uppercase tracking-wider">
              Formula Sheets &amp; Quick Handbooks
            </div>
            <h2 className="font-headline-lg text-headline-lg text-on-surface tracking-tight">
              Learn &amp; Reference
            </h2>
          </div>
          <span className="font-label-md text-label-md text-on-surface-variant hidden sm:inline-block">
            Click to load cheat sheet
          </span>
        </div>

        <div
          id="reference-chips"
          className="flex items-center gap-space-sm overflow-x-auto pb-space-sm pt-space-xs"
        >
          {REFERENCE_TOPICS.map((topic) => {
            const isSelected = topic.id === selectedRefId;
            return (
              <button
                key={topic.id}
                type="button"
                onClick={() => setSelectedRefId(topic.id)}
                className={cn(
                  'ref-chip group px-space-md py-space-sm rounded-full font-label-lg text-label-lg flex items-center gap-space-xs shrink-0 shadow-sm transition-all cursor-pointer',
                  isSelected
                    ? 'bg-primary text-on-primary font-bold hover:bg-secondary'
                    : 'bg-surface-container-lowest text-on-surface hover:text-primary hover:bg-surface-container-low font-semibold'
                )}
              >
                <BookOpen
                  className={cn(
                    'w-[18px] h-[18px]',
                    isSelected
                      ? 'text-on-primary'
                      : topic.tone === 'primary'
                        ? 'text-primary'
                        : 'text-secondary'
                  )}
                  aria-hidden="true"
                />
                <span>{topic.label}</span>
              </button>
            );
          })}
        </div>

        {/* Quick Reference Context Drawer */}
        <div
          id="reference-preview"
          className="rounded-2xl bg-surface-container-low p-space-lg flex flex-col md:flex-row items-start md:items-center justify-between gap-space-md"
        >
          <div className="flex items-center gap-space-md">
            <div className="w-10 h-10 rounded-xl bg-surface-container-lowest flex items-center justify-center text-primary shadow-sm shrink-0">
              <BookOpen className="w-[22px] h-[22px]" aria-hidden="true" />
            </div>
            <div>
              <h4
                id="ref-preview-title"
                className="font-title-lg text-title-lg text-on-surface font-semibold"
              >
                {activeReference.title}
              </h4>
              <p
                id="ref-preview-desc"
                className="font-body-sm text-body-sm text-on-surface-variant mt-0.5"
              >
                {activeReference.summary}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setHandbookTopic(activeReference)}
            className="px-space-md py-2 rounded-xl bg-surface-container-lowest text-on-surface hover:text-primary hover:bg-surface-container font-label-lg text-label-lg font-bold shadow-sm transition-all shrink-0 cursor-pointer"
          >
            Open Handbook
          </button>
        </div>
      </section>

      <HandbookModal
        topic={handbookTopic}
        onClose={() => setHandbookTopic(null)}
        onPracticeTopic={handleOpenModule}
      />
    </div>
  );
}

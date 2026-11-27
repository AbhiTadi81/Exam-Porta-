import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  Check,
  CheckSquare,
  ChevronDown,
  ChevronUp,
  Circle,
  CircleDot,
  Gauge,
  GraduationCap,
  Keyboard,
  MoveRight,
  RotateCcw,
  Zap,
} from 'lucide-react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { ModuleIcon } from '@/features/speed-math/components/ModuleCard';
import { DIFFICULTY_CONFIGS, DIFFICULTY_ORDER } from '@/features/speed-math/data/difficultyConfig';
import { CALCULATION_MODULE_MAP } from '@/features/speed-math/data/modules';
import { formatPaceSeconds } from '@/features/speed-math/engine/mathUtils';
import { useSpeedMathHistory } from '@/features/speed-math/hooks/useSpeedMathHistory';
import { speedMathStorage } from '@/features/speed-math/services/storageService';
import type {
  AnswerInterfaceMode,
  CalculationModuleId,
  DifficultyLevel,
  ErrorResponsePolicy,
  MathOperation,
  PracticeConfig,
  PracticeIntensity,
  PracticePacingMode,
} from '@/features/speed-math/types/speedMath';
import { cn } from '@/utils/cn';

const TIME_OPTIONS = [
  { val: 1, label: 'Minute' },
  { val: 2, label: 'Minutes' },
  { val: 5, label: 'Minutes' },
  { val: 10, label: 'Minutes' },
] as const;

const COUNT_OPTIONS = [10, 20, 50, 100] as const;

const MIXABLE_OPERATIONS: readonly { op: MathOperation; label: string; symbol: string }[] = [
  { op: 'addition', label: 'Addition', symbol: '+' },
  { op: 'subtraction', label: 'Subtraction', symbol: '−' },
  { op: 'multiplication', label: 'Multiplication', symbol: '×' },
  { op: 'division', label: 'Division', symbol: '÷' },
  { op: 'percentage', label: 'Percentage', symbol: '%' },
  { op: 'square', label: 'Squares', symbol: 'n²' },
  { op: 'square-root', label: 'Square Root', symbol: '√n' },
  { op: 'simplification', label: 'BODMAS', symbol: '( )' },
];

export function PracticeConfigPage() {
  const { moduleId: rawModuleId } = useParams<{ moduleId: string }>();
  const location = useLocation();
  const navigate = useNavigate();
  const { aggregate } = useSpeedMathHistory();

  const moduleId: CalculationModuleId =
    rawModuleId && rawModuleId in CALCULATION_MODULE_MAP
      ? (rawModuleId as CalculationModuleId)
      : 'powers';
  const moduleMeta = CALCULATION_MODULE_MAP[moduleId];
  const moduleSummary = aggregate.getModuleSummary(moduleId);

  const prefillConfig = ((location.state as { config?: PracticeConfig } | null)?.config ?? null);

  const [selectedOperation, setSelectedOperation] = useState<MathOperation>(
    prefillConfig?.moduleId === moduleId ? prefillConfig.operation : moduleMeta.defaultOperation
  );
  const [selectedMixedOps, setSelectedMixedOps] = useState<MathOperation[]>(
    prefillConfig?.moduleId === moduleId && prefillConfig.selectedOperations.length >= 2
      ? prefillConfig.selectedOperations
      : ['addition', 'subtraction', 'multiplication', 'division']
  );
  const [difficulty, setDifficulty] = useState<DifficultyLevel>(
    prefillConfig?.moduleId === moduleId ? prefillConfig.difficulty : 'medium'
  );
  const [rangeMin, setRangeMin] = useState<number>(
    prefillConfig?.moduleId === moduleId ? prefillConfig.rangeMin : moduleMeta.defaultRange.min
  );
  const [rangeMax, setRangeMax] = useState<number>(
    prefillConfig?.moduleId === moduleId ? prefillConfig.rangeMax : moduleMeta.defaultRange.max
  );
  const [allowDecimalDivision, setAllowDecimalDivision] = useState<boolean>(
    prefillConfig?.moduleId === moduleId ? prefillConfig.allowDecimalDivision : false
  );

  const [pacingMode, setPacingMode] = useState<PracticePacingMode>(
    prefillConfig?.moduleId === moduleId ? prefillConfig.pacingMode : 'timed'
  );
  const [durationMinutes, setDurationMinutes] = useState<number>(
    prefillConfig?.moduleId === moduleId ? prefillConfig.durationMinutes : 2
  );
  const [questionCount, setQuestionCount] = useState<number>(
    prefillConfig?.moduleId === moduleId ? prefillConfig.questionCount : 20
  );
  const [intensity, setIntensity] = useState<PracticeIntensity>(
    prefillConfig?.moduleId === moduleId ? prefillConfig.intensity : 'normal'
  );
  const [answerInterface, setAnswerInterface] = useState<AnswerInterfaceMode>(
    prefillConfig?.moduleId === moduleId ? prefillConfig.answerInterface : 'numeric'
  );
  const [errorPolicy, setErrorPolicy] = useState<ErrorResponsePolicy>(
    prefillConfig?.moduleId === moduleId ? prefillConfig.errorPolicy : 'immediate'
  );
  const [showShortcuts, setShowShortcuts] = useState<boolean>(false);
  const [rangeError, setRangeError] = useState<string | null>(null);

  const handleDifficultySelect = (level: DifficultyLevel) => {
    setDifficulty(level);
    if (moduleId === 'powers') {
      const bounds = DIFFICULTY_CONFIGS[level].squareRange;
      setRangeMin(bounds[0]);
      setRangeMax(bounds[1]);
    } else if (moduleId === 'tables') {
      const bounds = DIFFICULTY_CONFIGS[level].mulLeftRange;
      setRangeMin(bounds[0]);
      setRangeMax(bounds[1]);
    } else {
      const bounds = DIFFICULTY_CONFIGS[level].addSubRange;
      setRangeMin(bounds[0]);
      setRangeMax(bounds[1]);
    }
    setRangeError(null);
  };

  const toggleMixedOperation = (op: MathOperation) => {
    setSelectedMixedOps((prev) => {
      if (prev.includes(op)) {
        if (prev.length <= 2) return prev;
        return prev.filter((o) => o !== op);
      }
      return [...prev, op];
    });
  };

  const handleStartPractice = () => {
    const minVal = Math.max(1, Math.trunc(rangeMin));
    const maxVal = Math.max(1, Math.trunc(rangeMax));
    if (!Number.isFinite(minVal) || !Number.isFinite(maxVal) || minVal > maxVal) {
      setRangeError('Minimum range limit must be less than or equal to maximum range limit.');
      return;
    }

    const effectiveOp: MathOperation =
      pacingMode === 'mixed' ? 'mixed' : selectedOperation;
    const effectiveSelectedOps: MathOperation[] =
      effectiveOp === 'mixed' ? selectedMixedOps : [effectiveOp];

    const config: PracticeConfig = {
      moduleId,
      moduleTitle: moduleMeta.title,
      operation: effectiveOp,
      selectedOperations: effectiveSelectedOps,
      difficulty,
      rangeMin: minVal,
      rangeMax: maxVal,
      allowDecimalDivision,
      pacingMode,
      durationMinutes,
      questionCount,
      intensity,
      answerInterface,
      errorPolicy,
    };

    speedMathStorage.clearActiveDraft();
    navigate('/speed-math/session', { state: { config } });
  };

  const pacingSummaryLabel =
    pacingMode === 'timed'
      ? `${durationMinutes} Min${durationMinutes > 1 ? 's' : ''}`
      : pacingMode === 'quick'
        ? 'Quick Sprint'
        : pacingMode === 'mixed'
          ? `Mixed • ${questionCount} Qs`
          : `${questionCount} Qs`;

  const inputSummaryLabel = answerInterface === 'numeric' ? 'Numeric Pad' : 'MCQ';
  const activeOpMeta =
    moduleMeta.operations.find((o) => o.operation === selectedOperation) ??
    moduleMeta.operations[0];

  const isMixedActive = pacingMode === 'mixed' || selectedOperation === 'mixed';

  return (
    <div className="max-w-4xl mx-auto w-full px-gutter sm:px-gutter-lg py-space-xl flex flex-col gap-space-xl">
      {/* Top Nav / Back Action (Exact Code 1) */}
      <div className="flex items-center justify-between gap-2">
        <Link
          to="/speed-math#math-modules"
          className="inline-flex items-center gap-space-xs text-primary font-label-lg text-label-lg hover:text-secondary transition-colors group"
        >
          <ArrowLeft
            className="w-5 h-5 transition-transform group-hover:-translate-x-1"
            aria-hidden="true"
          />
          <span>Back to Math Modules</span>
        </Link>

        <div className="hidden sm:flex items-center gap-space-xs px-space-md py-1 rounded-full bg-surface-container-low text-on-surface-variant font-label-md text-label-md">
          <BadgeCheck className="w-4 h-4 text-primary" aria-hidden="true" />
          <span>SSC CGL Tier 1 &amp; 2 Calibrated</span>
        </div>
      </div>

      {/* Header Section with Tactical Layout (Exact Code 1) */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-space-lg bg-surface-container-lowest p-space-xl rounded-xl shadow-sm relative overflow-hidden">
        <div className="absolute -right-10 -bottom-10 w-44 h-44 rounded-full bg-primary/5 blur-2xl pointer-events-none" />
        <div className="flex items-start sm:items-center gap-space-lg z-10">
          <div className="w-16 h-16 rounded-xl bg-surface-container-low flex items-center justify-center shrink-0">
            <ModuleIcon name={moduleMeta.iconName} className="w-[34px] h-[34px] text-primary" />
          </div>
          <div className="flex flex-col">
            <div className="flex items-center gap-space-sm mb-1 flex-wrap">
              <h1 className="font-headline-lg text-headline-lg text-on-surface tracking-tight">
                {moduleMeta.title}
              </h1>
              <span className="px-space-sm py-0.5 rounded-full bg-secondary-fixed text-on-secondary-fixed font-label-md text-label-md">
                Tier 1 &amp; 2
              </span>
            </div>
            <p className="font-body-md text-body-md text-on-surface-variant max-w-xl">
              {moduleMeta.description}
            </p>
          </div>
        </div>

        <div className="flex md:flex-col items-center md:items-end justify-between border-t md:border-t-0 pt-space-md md:pt-0 border-outline-variant/30 shrink-0">
          <span className="font-label-md text-label-md text-outline">CURRENT BENCHMARK</span>
          <span className="font-metric-num text-metric-num text-primary">
            {moduleSummary.avgPaceMs !== null ? (
              <>
                {formatPaceSeconds(moduleSummary.avgPaceMs)}{' '}
                <span className="font-label-md text-label-md text-on-surface-variant font-normal">
                  / answer
                </span>
              </>
            ) : (
              <span className="font-title-lg text-title-lg text-on-surface-variant font-semibold">
                No runs yet
              </span>
            )}
          </span>
        </div>
      </div>

      {/* Main Configuration Form Grid (Exact Code 1 7/5 Cols) */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-space-lg">
        {/* Left Column (7 Cols) */}
        <div className="md:col-span-7 flex flex-col gap-space-lg">
          {/* CARD 1: Operation & Domain */}
          <section className="bg-surface-container-lowest p-space-xl rounded-xl shadow-sm flex flex-col gap-space-lg">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-space-sm">
                <span className="w-2.5 h-2.5 rounded-full bg-primary" />
                <h2 className="font-title-lg text-title-lg text-on-surface">
                  1. Operation &amp; Domain
                </h2>
              </div>
              <span className="font-label-md text-label-md text-outline">PRIMARY DOMAIN</span>
            </div>

            {/* Operation Chips */}
            <div className="flex flex-col gap-space-xs">
              <label className="font-label-md text-label-md text-on-surface-variant uppercase tracking-wider">
                Target Operation
              </label>
              <div
                id="operation-selector"
                className={cn(
                  'grid gap-space-sm',
                  moduleMeta.operations.length >= 4
                    ? 'grid-cols-2 sm:grid-cols-4'
                    : moduleMeta.operations.length === 2
                      ? 'grid-cols-2'
                      : 'grid-cols-1 sm:grid-cols-2'
                )}
              >
                {moduleMeta.operations.map((op) => {
                  const isActive =
                    selectedOperation === op.operation && pacingMode !== 'mixed';
                  return (
                    <button
                      key={op.id}
                      type="button"
                      onClick={() => {
                        setSelectedOperation(op.operation);
                        if (pacingMode === 'mixed' && op.operation !== 'mixed') {
                          setPacingMode('timed');
                        }
                      }}
                      className={cn(
                        'op-chip flex flex-col items-center justify-center p-space-md rounded-xl transition-all cursor-pointer',
                        isActive
                          ? 'bg-surface-container-low text-primary shadow-sm hover:scale-[1.02]'
                          : 'bg-surface-container text-on-surface hover:bg-surface-container-high'
                      )}
                    >
                      <span className="font-headline-sm text-headline-sm font-bold">
                        {op.symbol}
                      </span>
                      <span
                        className={cn(
                          'font-label-md text-label-md mt-1',
                          isActive && 'font-semibold'
                        )}
                      >
                        {op.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Mixed Operations Multi-Selector when Mixed is selected */}
            {isMixedActive && (
              <div className="flex flex-col gap-space-xs">
                <label className="font-label-md text-label-md text-on-surface-variant uppercase tracking-wider">
                  Included Mixed Operations (min 2)
                </label>
                <div className="flex flex-wrap gap-2">
                  {MIXABLE_OPERATIONS.map((item) => {
                    const checked = selectedMixedOps.includes(item.op);
                    return (
                      <button
                        key={item.op}
                        type="button"
                        onClick={() => toggleMixedOperation(item.op)}
                        className={cn(
                          'px-3 py-1.5 rounded-lg font-label-md text-label-md inline-flex items-center gap-1.5 transition-all cursor-pointer',
                          checked
                            ? 'bg-primary-fixed text-primary font-bold shadow-xs'
                            : 'bg-surface-container text-on-surface-variant hover:bg-surface-container-high'
                        )}
                      >
                        {checked && <Check className="w-3.5 h-3.5" aria-hidden="true" />}
                        <span>
                          {item.symbol} {item.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Difficulty Selector */}
            <div className="flex flex-col gap-space-xs">
              <label className="font-label-md text-label-md text-on-surface-variant uppercase tracking-wider">
                Difficulty Level
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-space-sm">
                {DIFFICULTY_ORDER.map((level) => {
                  const active = difficulty === level;
                  return (
                    <button
                      key={level}
                      type="button"
                      onClick={() => handleDifficultySelect(level)}
                      className={cn(
                        'py-2.5 px-3 rounded-xl font-label-lg text-label-lg transition-all cursor-pointer text-center',
                        active
                          ? 'bg-surface-container-low text-primary font-bold shadow-sm'
                          : 'bg-surface-container text-on-surface hover:bg-surface-container-high'
                      )}
                    >
                      {DIFFICULTY_CONFIGS[level].label}
                    </button>
                  );
                })}
              </div>
              <p className="font-body-sm text-body-sm text-on-surface-variant mt-0.5">
                {DIFFICULTY_CONFIGS[difficulty].description}
              </p>
            </div>

            {/* Base Range Inputs */}
            <div className="flex flex-col gap-space-sm pt-space-xs">
              <label className="font-label-md text-label-md text-on-surface-variant uppercase tracking-wider">
                Base Range Limits
              </label>
              <div className="flex items-center gap-space-md bg-surface-container-low/60 p-space-md rounded-xl">
                <div className="flex-1 flex flex-col gap-1">
                  <label htmlFor="base-min" className="font-label-md text-label-md text-outline">
                    FROM
                  </label>
                  <div className="bg-surface-container-lowest px-space-md py-space-sm rounded-lg flex items-center justify-between shadow-xs">
                    <input
                      id="base-min"
                      type="number"
                      min={1}
                      max={9999}
                      value={rangeMin}
                      onChange={(e) => {
                        setRangeError(null);
                        setRangeMin(Number(e.target.value));
                      }}
                      className="w-full bg-transparent font-metric-num text-metric-num text-on-surface focus:outline-none text-center"
                    />
                  </div>
                </div>

                <MoveRight className="w-5 h-5 text-outline shrink-0" aria-hidden="true" />

                <div className="flex-1 flex flex-col gap-1">
                  <label htmlFor="base-max" className="font-label-md text-label-md text-outline">
                    TO
                  </label>
                  <div className="bg-surface-container-lowest px-space-md py-space-sm rounded-lg flex items-center justify-between shadow-xs">
                    <input
                      id="base-max"
                      type="number"
                      min={1}
                      max={9999}
                      value={rangeMax}
                      onChange={(e) => {
                        setRangeError(null);
                        setRangeMax(Number(e.target.value));
                      }}
                      className="w-full bg-transparent font-metric-num text-metric-num text-on-surface focus:outline-none text-center"
                    />
                  </div>
                </div>
              </div>

              {rangeError && (
                <p role="alert" className="text-error font-body-sm text-body-sm font-medium">
                  {rangeError}
                </p>
              )}

              {/* Quick Presets */}
              <div className="flex items-center gap-space-xs flex-wrap pt-1">
                {[
                  { label: '1 – 20', from: 1, to: 20 },
                  { label: '11 – 99', from: 11, to: 99 },
                  { label: '50 – 60', from: 50, to: 60 },
                  { label: '100 – 250', from: 100, to: 250 },
                ].map((preset) => {
                  const isActive = rangeMin === preset.from && rangeMax === preset.to;
                  return (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => {
                        setRangeMin(preset.from);
                        setRangeMax(preset.to);
                        setRangeError(null);
                      }}
                      className={cn(
                        'preset-btn px-3 py-1 rounded-full font-label-md text-label-md transition-colors cursor-pointer',
                        isActive
                          ? 'bg-surface-container-low text-primary font-bold'
                          : 'bg-surface-container text-on-surface-variant hover:text-on-surface'
                      )}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>

              {(selectedOperation === 'division' || isMixedActive) &&
                (difficulty === 'hard' || difficulty === 'expert') && (
                  <label className="inline-flex items-center gap-2 pt-2 cursor-pointer font-body-sm text-body-sm text-on-surface-variant">
                    <input
                      type="checkbox"
                      checked={allowDecimalDivision}
                      onChange={(e) => setAllowDecimalDivision(e.target.checked)}
                      className="rounded accent-primary-container"
                    />
                    <span>Allow terminating decimal division (e.g. .5 quotients)</span>
                  </label>
                )}
            </div>

            {/* Shortcuts & Formulas Collapsible */}
            <div className="rounded-xl bg-surface-container p-space-md">
              <button
                type="button"
                aria-expanded={showShortcuts}
                onClick={() => setShowShortcuts((prev) => !prev)}
                className="w-full flex items-center justify-between font-label-lg text-label-lg text-on-surface font-semibold cursor-pointer"
              >
                <span>Shortcuts &amp; Mental Formulas</span>
                {showShortcuts ? (
                  <ChevronUp className="w-4 h-4 text-primary" aria-hidden="true" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-on-surface-variant" aria-hidden="true" />
                )}
              </button>
              {showShortcuts && (
                <p className="font-body-sm text-body-sm text-on-surface-variant mt-2 leading-relaxed">
                  {moduleMeta.shortcutTip}
                </p>
              )}
            </div>
          </section>

          {/* CARD 2: Session Structure & Modes */}
          <section className="bg-surface-container-lowest p-space-xl rounded-xl shadow-sm flex flex-col gap-space-lg">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center gap-space-sm">
                <span className="w-2.5 h-2.5 rounded-full bg-primary" />
                <h2 className="font-title-lg text-title-lg text-on-surface">
                  2. Session Pacing
                </h2>
              </div>
              <div className="inline-flex flex-wrap p-1 bg-surface-container rounded-lg gap-0.5">
                {(
                  [
                    { id: 'timed', label: 'Timer Drill' },
                    { id: 'question-based', label: 'Question Quota' },
                    { id: 'quick', label: 'Quick Practice' },
                    { id: 'mixed', label: 'Mixed Ops' },
                  ] as const
                ).map((tab) => {
                  const active = pacingMode === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setPacingMode(tab.id)}
                      className={cn(
                        'px-3 py-1 rounded-md font-label-md text-label-md transition-all cursor-pointer',
                        active
                          ? 'bg-surface-container-lowest text-primary shadow-xs font-bold'
                          : 'text-on-surface-variant hover:text-on-surface'
                      )}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {pacingMode === 'timed' && (
              <div id="panel-time" className="grid grid-cols-2 sm:grid-cols-4 gap-space-sm">
                {TIME_OPTIONS.map((opt) => {
                  const active = durationMinutes === opt.val;
                  return (
                    <button
                      key={opt.val}
                      type="button"
                      onClick={() => setDurationMinutes(opt.val)}
                      className={cn(
                        'time-card p-space-md rounded-xl flex flex-col items-center gap-1 transition-all cursor-pointer',
                        active
                          ? 'bg-surface-container-low text-primary shadow-sm font-bold hover:scale-[1.02]'
                          : 'bg-surface-container text-on-surface hover:bg-surface-container-high'
                      )}
                    >
                      <span className="font-metric-num text-metric-num font-bold">{opt.val}</span>
                      <span
                        className={cn(
                          'font-label-md text-label-md',
                          !active && 'text-on-surface-variant'
                        )}
                      >
                        {opt.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            {(pacingMode === 'question-based' || pacingMode === 'mixed') && (
              <div id="panel-count" className="grid grid-cols-2 sm:grid-cols-4 gap-space-sm">
                {COUNT_OPTIONS.map((val) => {
                  const active = questionCount === val;
                  return (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setQuestionCount(val)}
                      className={cn(
                        'count-card p-space-md rounded-xl flex flex-col items-center gap-1 transition-all cursor-pointer',
                        active
                          ? 'bg-surface-container-low text-primary shadow-sm font-bold hover:scale-[1.02]'
                          : 'bg-surface-container text-on-surface hover:bg-surface-container-high'
                      )}
                    >
                      <span className="font-metric-num text-metric-num font-bold">{val}</span>
                      <span
                        className={cn(
                          'font-label-md text-label-md',
                          !active && 'text-on-surface-variant'
                        )}
                      >
                        Problems
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            {pacingMode === 'quick' && (
              <div className="rounded-xl bg-surface-container-low p-space-md font-body-sm text-body-sm text-on-surface-variant">
                <strong className="text-primary">Quick Practice (Untimed):</strong> Practice at your
                natural speed with no countdown timer. Your elapsed time, accuracy, and streaks are
                tracked until you click <em>Finish &amp; View Results</em>.
              </div>
            )}
          </section>
        </div>

        {/* Right Column (5 Cols) */}
        <div className="md:col-span-5 flex flex-col gap-space-lg">
          {/* CARD 3: Practice Mode */}
          <section className="bg-surface-container-lowest p-space-xl rounded-xl shadow-sm flex flex-col gap-space-md">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-space-sm">
                <span className="w-2.5 h-2.5 rounded-full bg-primary" />
                <h2 className="font-title-lg text-title-lg text-on-surface">3. Practice Mode</h2>
              </div>
              <Gauge className="w-5 h-5 text-outline" aria-hidden="true" />
            </div>

            <div className="grid grid-cols-2 p-1 bg-surface-container rounded-xl gap-1">
              <button
                id="mode-normal"
                type="button"
                onClick={() => setIntensity('normal')}
                className={cn(
                  'mode-pill py-2.5 px-space-md rounded-lg font-label-lg text-label-lg transition-all flex items-center justify-center gap-space-xs cursor-pointer',
                  intensity === 'normal'
                    ? 'bg-surface-container-lowest text-primary shadow-xs font-bold'
                    : 'text-on-surface-variant hover:text-on-surface'
                )}
              >
                <GraduationCap className="w-[18px] h-[18px]" aria-hidden="true" />
                <span>Normal</span>
              </button>
              <button
                id="mode-pro"
                type="button"
                onClick={() => setIntensity('pro')}
                className={cn(
                  'mode-pill py-2.5 px-space-md rounded-lg font-label-lg text-label-lg transition-all flex items-center justify-center gap-space-xs cursor-pointer',
                  intensity === 'pro'
                    ? 'bg-surface-container-lowest text-primary shadow-xs font-bold'
                    : 'text-on-surface-variant hover:text-on-surface'
                )}
              >
                <Zap className="w-[18px] h-[18px]" aria-hidden="true" />
                <span>Pro Run</span>
              </button>
            </div>

            <p id="mode-caption" className="font-body-sm text-body-sm text-on-surface-variant">
              {intensity === 'normal' ? (
                <>
                  <strong className="text-primary">Normal Mode:</strong> Allows review upon error,
                  instant hints, and relaxed penalty thresholds.
                </>
              ) : (
                <>
                  <strong className="text-secondary">Pro / Speed Run:</strong> Suppresses hints,
                  applies −5 penalty on wrong answers, and awards +5 speed bonus.
                </>
              )}
            </p>
          </section>

          {/* CARD 4: Answer Interface */}
          <section className="bg-surface-container-lowest p-space-xl rounded-xl shadow-sm flex flex-col gap-space-md">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-space-sm">
                <span className="w-2.5 h-2.5 rounded-full bg-primary" />
                <h2 className="font-title-lg text-title-lg text-on-surface">4. Answer Interface</h2>
              </div>
              <span className="font-label-md text-label-md text-outline">INPUT RIGOR</span>
            </div>

            <div id="input-mode-group" className="flex flex-col gap-space-sm">
              <button
                type="button"
                onClick={() => setAnswerInterface('numeric')}
                className={cn(
                  'input-card p-space-md rounded-xl flex items-center justify-between cursor-pointer transition-all text-left',
                  answerInterface === 'numeric'
                    ? 'bg-surface-container-low shadow-sm'
                    : 'bg-surface-container hover:bg-surface-container-high'
                )}
              >
                <div className="flex items-center gap-space-md">
                  <div
                    className={cn(
                      'w-10 h-10 rounded-lg flex items-center justify-center',
                      answerInterface === 'numeric'
                        ? 'bg-primary-container text-on-primary'
                        : 'bg-surface-container-high text-on-surface'
                    )}
                  >
                    <Keyboard className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <span className="font-label-lg text-label-lg text-on-surface font-bold">
                    Numeric Pad (Direct Recall)
                  </span>
                </div>
                {answerInterface === 'numeric' ? (
                  <CircleDot className="w-6 h-6 text-primary shrink-0" aria-hidden="true" />
                ) : (
                  <Circle className="w-6 h-6 text-outline shrink-0" aria-hidden="true" />
                )}
              </button>

              <button
                type="button"
                onClick={() => setAnswerInterface('mcq')}
                className={cn(
                  'input-card p-space-md rounded-xl flex items-center justify-between cursor-pointer transition-all text-left',
                  answerInterface === 'mcq'
                    ? 'bg-surface-container-low shadow-sm'
                    : 'bg-surface-container hover:bg-surface-container-high'
                )}
              >
                <div className="flex items-center gap-space-md">
                  <div
                    className={cn(
                      'w-10 h-10 rounded-lg flex items-center justify-center',
                      answerInterface === 'mcq'
                        ? 'bg-primary-container text-on-primary'
                        : 'bg-surface-container-high text-on-surface'
                    )}
                  >
                    <CheckSquare className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <span className="font-label-lg text-label-lg text-on-surface font-semibold">
                    Multiple Choice (4 Options)
                  </span>
                </div>
                {answerInterface === 'mcq' ? (
                  <CircleDot className="w-6 h-6 text-primary shrink-0" aria-hidden="true" />
                ) : (
                  <Circle className="w-6 h-6 text-outline shrink-0" aria-hidden="true" />
                )}
              </button>
            </div>
          </section>

          {/* CARD 5: On Error Response */}
          <section className="bg-surface-container-lowest p-space-xl rounded-xl shadow-sm flex flex-col gap-space-md">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-space-sm">
                <span className="w-2.5 h-2.5 rounded-full bg-primary" />
                <h2 className="font-title-lg text-title-lg text-on-surface">
                  5. On Error Response
                </h2>
              </div>
              <RotateCcw className="w-5 h-5 text-outline" aria-hidden="true" />
            </div>

            <div id="error-behavior-group" className="flex flex-col gap-space-xs">
              {(
                [
                  { value: 'immediate', label: 'Show Correct Answer Immediately' },
                  { value: 'retry', label: 'Queue for Retry Later' },
                  { value: 'ignore', label: 'Ignore & Proceed' },
                ] as const
              ).map((opt) => {
                const selected = errorPolicy === opt.value;
                return (
                  <label
                    key={opt.value}
                    className={cn(
                      'error-choice p-space-md rounded-xl flex items-center gap-space-md cursor-pointer transition-all',
                      selected
                        ? 'bg-surface-container-low'
                        : 'bg-surface-container hover:bg-surface-container-high'
                    )}
                  >
                    <input
                      type="radio"
                      name="error_action"
                      value={opt.value}
                      checked={selected}
                      onChange={() => setErrorPolicy(opt.value)}
                      className="sr-only"
                    />
                    <span
                      className={cn(
                        'error-dot w-4 h-4 rounded-full bg-surface-container-lowest shrink-0',
                        selected ? 'border-4 border-primary' : 'border border-outline'
                      )}
                    />
                    <span className="font-label-lg text-label-lg text-on-surface font-semibold">
                      {opt.label}
                    </span>
                  </label>
                );
              })}
            </div>
          </section>
        </div>
      </div>

      {/* Live Session Summary Card */}
      <div className="rounded-xl bg-surface-container-low p-space-md sm:px-space-lg flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <span className="font-label-md text-label-md text-primary uppercase font-bold">
          Session Summary
        </span>
        <span
          id="session-summary-text"
          className="font-body-md text-body-md text-on-surface font-medium"
        >
          {isMixedActive ? 'Mixed Operations' : `${activeOpMeta.label} (${activeOpMeta.symbol})`} •{' '}
          {DIFFICULTY_CONFIGS[difficulty].label} ({rangeMin}–{rangeMax}) • {pacingSummaryLabel} •{' '}
          {inputSummaryLabel}
        </span>
      </div>

      {/* Sticky Bottom CTA Area */}
      <div className="sticky bottom-24 md:bottom-4 z-40 w-full pt-space-sm pb-space-xs">
        <div className="bg-surface-container-lowest/90 backdrop-blur-md p-space-sm sm:p-space-md rounded-xl shadow-xl flex items-center justify-between gap-space-md">
          <div className="hidden md:flex flex-col pl-space-md">
            <span className="font-label-md text-label-md text-outline uppercase tracking-wider">
              Ready to Begin
            </span>
            <span className="font-label-lg text-label-lg text-on-surface font-bold">
              {moduleMeta.title} Matrix
            </span>
          </div>

          <button
            id="start-drill-btn"
            type="button"
            onClick={handleStartPractice}
            className="w-full md:w-auto md:min-w-[340px] px-4 sm:px-space-xl py-3 sm:py-3.5 bg-primary-container text-on-primary font-label-lg text-label-lg font-bold rounded-xl shadow-md hover:bg-secondary hover:shadow-lg active:scale-[0.99] transition-all flex items-center justify-center gap-space-sm group cursor-pointer"
          >
            <span id="cta-label">
              Start Practice ({pacingSummaryLabel} • {inputSummaryLabel}) →
            </span>
            <ArrowRight
              className="w-5 h-5 transition-transform group-hover:translate-x-1"
              aria-hidden="true"
            />
          </button>
        </div>
      </div>
    </div>
  );
}

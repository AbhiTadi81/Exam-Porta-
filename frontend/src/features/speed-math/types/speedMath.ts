export type DifficultyLevel = 'easy' | 'medium' | 'hard' | 'expert';

export type PracticePacingMode = 'quick' | 'timed' | 'question-based' | 'mixed';

export type PracticeIntensity = 'normal' | 'pro';

export type AnswerInterfaceMode = 'numeric' | 'mcq';

export type ErrorResponsePolicy = 'immediate' | 'retry' | 'ignore';

export type MathOperation =
  | 'addition'
  | 'subtraction'
  | 'multiplication'
  | 'division'
  | 'percentage'
  | 'square'
  | 'cube'
  | 'fourth'
  | 'fifth'
  | 'square-root'
  | 'simplification'
  | 'mixed';

export type CalculationModuleId =
  | 'tables'
  | 'powers'
  | 'lcm-hcf'
  | 'decimal'
  | 'calculation'
  | 'bodmas'
  | 'fraction'
  | 'percentage'
  | 'profit-loss'
  | 'si-ci'
  | 'time-work'
  | 'trigonometry'
  | 'mensuration'
  | 'geometry'
  | 'algebra';

export type MemoryGameId =
  | 'number-memory'
  | 'verbal-memory'
  | 'visual-memory'
  | 'focus-stroop'
  | 'cross-math';

export interface ModuleOperationOption {
  id: string;
  label: string;
  symbol: string;
  operation: MathOperation;
}

export interface CalculationModuleMeta {
  id: CalculationModuleId;
  title: string;
  description: string;
  tag: string;
  tone: 'primary' | 'secondary';
  iconName:
    | 'grid'
    | 'zap'
    | 'layers'
    | 'sliders'
    | 'calculator'
    | 'git-branch'
    | 'pie-chart'
    | 'percent'
    | 'trending-up'
    | 'banknote'
    | 'clock'
    | 'triangle'
    | 'box'
    | 'compass'
    | 'superscript';
  defaultOperation: MathOperation;
  operations: readonly ModuleOperationOption[];
  supportsDecimals: boolean;
  supportsNegatives: boolean;
  defaultRange: { min: number; max: number };
  benchmarkPlaceholder: string;
  shortcutTip: string;
}

export interface MemoryGameMeta {
  id: MemoryGameId;
  title: string;
  description: string;
  metricLabel: string;
  tone: 'primary' | 'secondary';
  iconName: 'hash' | 'book-open' | 'eye' | 'target' | 'puzzle';
}

export interface ReferenceTopic {
  id: string;
  label: string;
  title: string;
  summary: string;
  iconName:
    | 'style'
    | 'percent'
    | 'trending-up'
    | 'algebra'
    | 'geometry'
    | 'mensuration'
    | 'trigonometry'
    | 'tables'
    | 'squares';
  tone: 'primary' | 'secondary';
  targetModuleId: CalculationModuleId;
  formulas: readonly {
    title: string;
    expression: string;
    example: string;
  }[];
}

export interface PracticeConfig {
  moduleId: CalculationModuleId;
  moduleTitle: string;
  operation: MathOperation;
  selectedOperations: MathOperation[];
  difficulty: DifficultyLevel;
  rangeMin: number;
  rangeMax: number;
  allowDecimalDivision: boolean;
  pacingMode: PracticePacingMode;
  durationMinutes: number;
  questionCount: number;
  intensity: PracticeIntensity;
  answerInterface: AnswerInterfaceMode;
  errorPolicy: ErrorResponsePolicy;
}

export interface GeneratedQuestion {
  id: string;
  dedupeKey: string;
  operation: MathOperation;
  moduleId: CalculationModuleId;
  prompt: string;
  subtitle: string;
  correctAnswer: number;
  formattedAnswer: string;
  allowsDecimal: boolean;
  allowsNegative: boolean;
  hint: string;
  explanation: string;
  mcqOptions: readonly {
    label: 'A' | 'B' | 'C' | 'D';
    value: number;
    formatted: string;
    tag: string;
  }[];
}

export type QuestionAttemptStatus = 'correct' | 'incorrect' | 'skipped';

export interface QuestionAttemptRecord {
  questionId: string;
  prompt: string;
  operation: MathOperation;
  correctAnswer: number;
  formattedCorrectAnswer: string;
  userAnswer: number | null;
  rawInput: string;
  status: QuestionAttemptStatus;
  timeTakenMs: number;
  pointsAwarded: number;
  explanation: string;
  isRetryAttempt?: boolean;
}

export interface SessionAnalytics {
  totalQuestions: number;
  attemptedQuestions: number;
  correctCount: number;
  incorrectCount: number;
  skippedCount: number;
  accuracyPercentage: number;
  totalTimeMs: number;
  averageTimeMs: number;
  fastestCorrectMs: number | null;
  finalStreak: number;
  maxStreak: number;
  finalScore: number;
}

export interface CompletedPracticeSession {
  sessionId: string;
  userId: string;
  moduleId: CalculationModuleId;
  moduleTitle: string;
  pacingMode: PracticePacingMode;
  difficulty: DifficultyLevel;
  selectedOperations: MathOperation[];
  intensity: PracticeIntensity;
  answerInterface: AnswerInterfaceMode;
  startedAt: string;
  endedAt: string;
  analytics: SessionAnalytics;
  attempts: QuestionAttemptRecord[];
}

export interface MemoryBestScores {
  'number-memory'?: { digits: number; updatedAt: string };
  'verbal-memory'?: { score: number; updatedAt: string };
  'visual-memory'?: { level: number; grid: string; updatedAt: string };
  'focus-stroop'?: { bestAvgMs: number; accuracy: number; updatedAt: string };
  'cross-math'?: { solved: number; updatedAt: string };
}

export interface UserSpeedMathProfile {
  userId: string;
  displayName: string;
}

export interface ActiveSessionDraft {
  sessionId: string;
  config: PracticeConfig;
  startedAtMs: number;
  accumulatedPausedMs: number;
  questions: GeneratedQuestion[];
  currentIndex: number;
  attempts: QuestionAttemptRecord[];
  retryQueue: GeneratedQuestion[];
  currentStreak: number;
  maxStreak: number;
  runningScore: number;
}

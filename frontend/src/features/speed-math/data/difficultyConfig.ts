import type { DifficultyLevel } from '@/features/speed-math/types/speedMath';

export interface DifficultyBounds {
  id: DifficultyLevel;
  label: string;
  description: string;
  addSubRange: [number, number];
  mulLeftRange: [number, number];
  mulRightRange: [number, number];
  divDivisorRange: [number, number];
  divQuotientRange: [number, number];
  squareRange: [number, number];
  cubeRange: [number, number];
  fourthRange: [number, number];
  fifthRange: [number, number];
  sqrtRootRange: [number, number];
  percentageBases: readonly number[];
  percentageRates: readonly number[];
  bodmasTerms: 2 | 3 | 4;
  allowNegatives: boolean;
  allowDecimals: boolean;
  baseScorePerCorrect: number;
}

export const DIFFICULTY_CONFIGS: Record<DifficultyLevel, DifficultyBounds> = {
  easy: {
    id: 'easy',
    label: 'Easy',
    description: 'Single & two-digit positive arithmetic, core tables, and friendly percentages.',
    addSubRange: [11, 89],
    mulLeftRange: [2, 12],
    mulRightRange: [2, 12],
    divDivisorRange: [2, 12],
    divQuotientRange: [2, 15],
    squareRange: [2, 20],
    cubeRange: [2, 10],
    fourthRange: [2, 5],
    fifthRange: [2, 4],
    sqrtRootRange: [2, 15],
    percentageBases: [100, 200, 300, 400, 500, 600, 800, 1000],
    percentageRates: [10, 20, 25, 50, 75],
    bodmasTerms: 2,
    allowNegatives: false,
    allowDecimals: false,
    baseScorePerCorrect: 10,
  },
  medium: {
    id: 'medium',
    label: 'Medium',
    description: 'Two & three-digit arithmetic, 2-digit tables, clean division, and 3-step BODMAS.',
    addSubRange: [45, 495],
    mulLeftRange: [11, 95],
    mulRightRange: [4, 19],
    divDivisorRange: [6, 25],
    divQuotientRange: [8, 45],
    squareRange: [11, 50],
    cubeRange: [5, 16],
    fourthRange: [2, 9],
    fifthRange: [2, 6],
    sqrtRootRange: [11, 35],
    percentageBases: [120, 160, 240, 250, 320, 400, 450, 600, 750, 800],
    percentageRates: [5, 12, 15, 25, 30, 35, 45, 60, 80],
    bodmasTerms: 3,
    allowNegatives: false,
    allowDecimals: false,
    baseScorePerCorrect: 15,
  },
  hard: {
    id: 'hard',
    label: 'Hard',
    description: 'Multi-digit calculations, fraction-derived percentages, powers up to 99, and brackets.',
    addSubRange: [125, 1850],
    mulLeftRange: [24, 185],
    mulRightRange: [12, 45],
    divDivisorRange: [11, 45],
    divQuotientRange: [15, 85],
    squareRange: [25, 99],
    cubeRange: [11, 25],
    fourthRange: [3, 12],
    fifthRange: [2, 8],
    sqrtRootRange: [21, 65],
    percentageBases: [160, 240, 320, 440, 480, 560, 640, 720, 880, 960],
    percentageRates: [12.5, 15, 17.5, 22.5, 37.5, 62.5, 87.5],
    bodmasTerms: 3,
    allowNegatives: true,
    allowDecimals: true,
    baseScorePerCorrect: 20,
  },
  expert: {
    id: 'expert',
    label: 'Expert',
    description: 'High-range multi-step expressions, compound percentages, and signed arithmetic.',
    addSubRange: [350, 4950],
    mulLeftRange: [45, 395],
    mulRightRange: [18, 95],
    divDivisorRange: [14, 75],
    divQuotientRange: [22, 145],
    squareRange: [50, 149],
    cubeRange: [14, 35],
    fourthRange: [4, 15],
    fifthRange: [3, 9],
    sqrtRootRange: [31, 99],
    percentageBases: [240, 360, 480, 640, 720, 840, 960, 1200, 1600],
    percentageRates: [12.5, 16, 18, 24, 37.5, 42, 62.5, 87.5],
    bodmasTerms: 4,
    allowNegatives: true,
    allowDecimals: true,
    baseScorePerCorrect: 25,
  },
};

export const DIFFICULTY_ORDER: readonly DifficultyLevel[] = ['easy', 'medium', 'hard', 'expert'];

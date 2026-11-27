export type ShowcaseDomain = 'speed-math' | 'ssc-cgl';

interface ShowcaseCardBase {
  id: string;
  domain: ShowcaseDomain;
  badgeText: string;
  badgeIcon?: 'bolt';
}

export interface MetricEquationShowcaseItem extends ShowcaseCardBase {
  variant: 'metric-equation';
  rightMeta: {
    kind: 'mono' | 'timer' | 'tag' | 'verified';
    text: string;
  };
  subLabel?: string;
  question: string;
  answer: string;
  answerStyle: 'success-check' | 'success-compact' | 'neutral-metric' | 'accent-metric';
  formulaNote?: string;
}

export interface QaFormulaShowcaseItem extends ShowcaseCardBase {
  variant: 'qa-formula';
  rightBadge: string;
  question: string;
  formula: string;
  resultText: string;
}

export interface ProgressShowcaseItem extends ShowcaseCardBase {
  variant: 'progress';
  rightMetric: string;
  title: string;
  progressPercent: number;
}

export interface TopicSummaryShowcaseItem extends ShowcaseCardBase {
  variant: 'topic-summary';
  rightMeta: {
    kind: 'label' | 'tag' | 'insights-icon';
    text?: string;
  };
  title: string;
  subtitle?: string;
  bulletItems?: readonly string[];
}

export interface BodmasGridShowcaseItem extends ShowcaseCardBase {
  variant: 'bodmas-grid';
  rightLabel: string;
  cells: readonly {
    expression: string;
    result: string;
  }[];
}

export type ShowcaseItem =
  | MetricEquationShowcaseItem
  | QaFormulaShowcaseItem
  | ProgressShowcaseItem
  | TopicSummaryShowcaseItem
  | BodmasGridShowcaseItem;

export const SHOWCASE_ITEMS: readonly ShowcaseItem[] = [
  {
    id: 'speed-math-1',
    domain: 'speed-math',
    variant: 'metric-equation',
    badgeText: 'Vedic Math Drill • 2.4s avg',
    badgeIcon: 'bolt',
    rightMeta: { kind: 'mono', text: 'Q.14' },
    subLabel: 'Mental Square:',
    question: '59² = ?',
    answer: '3,481',
    answerStyle: 'success-check',
  },
  {
    id: 'ssc-cgl-1',
    domain: 'ssc-cgl',
    variant: 'qa-formula',
    badgeText: 'SSC CGL Tier-1 • Quantitative Aptitude',
    rightBadge: 'PYQ 2023',
    question: 'If x + 1/x = 5, find x³ + 1/x³',
    formula: 'Formula: n³ - 3n = 125 - 15',
    resultText: 'Solved in 35s • = 110',
  },
  {
    id: 'speed-math-2',
    domain: 'speed-math',
    variant: 'metric-equation',
    badgeText: 'Multiplication Tricks',
    rightMeta: { kind: 'timer', text: '1.1s' },
    question: '125 × 8 = ?',
    answer: '1,000 ✓',
    answerStyle: 'success-compact',
  },
  {
    id: 'ssc-cgl-2',
    domain: 'ssc-cgl',
    variant: 'progress',
    badgeText: 'General Intelligence & Reasoning',
    rightMetric: '96% Accuracy',
    title: 'Syllogism & Coding-Decoding • 25 Qs Mock Test',
    progressPercent: 96,
  },
  {
    id: 'speed-math-3',
    domain: 'speed-math',
    variant: 'metric-equation',
    badgeText: 'Percentage Mastery',
    rightMeta: { kind: 'tag', text: '¼ × 800' },
    question: '25% of 800 = ?',
    answer: '200',
    answerStyle: 'neutral-metric',
  },
  {
    id: 'ssc-cgl-3',
    domain: 'ssc-cgl',
    variant: 'topic-summary',
    badgeText: 'English Comprehension & Vocab',
    rightMeta: { kind: 'label', text: 'Tier-1 & Tier-2' },
    title: 'Reading Comprehension & Cloze Test Series',
    subtitle: 'PYQ 2021-2024 Analysis • 1,200 High-Frequency Vocab Flashcards',
  },
  {
    id: 'speed-math-4',
    domain: 'speed-math',
    variant: 'metric-equation',
    badgeText: 'Algebraic Shortcuts',
    rightMeta: { kind: 'verified', text: 'Validated' },
    question: '48 × 52 = ?',
    answer: '2,496',
    answerStyle: 'accent-metric',
    formulaNote: '(50 - 2)(50 + 2) = 2500 - 4 = 2,496',
  },
  {
    id: 'ssc-cgl-4',
    domain: 'ssc-cgl',
    variant: 'topic-summary',
    badgeText: 'General Awareness & Static GK',
    rightMeta: { kind: 'tag', text: 'High Yield Notes' },
    title: 'Indian Polity, Modern History & Monthly Digest',
    bulletItems: ['Constitutional Articles', 'Economic Survey 2024'],
  },
  {
    id: 'speed-math-5',
    domain: 'speed-math',
    variant: 'bodmas-grid',
    badgeText: 'BODMAS Timed Challenge',
    rightLabel: 'Rapid Fire',
    cells: [
      { expression: '144 ÷ 12', result: '= 12' },
      { expression: '999 + 456', result: '= 1,455' },
    ],
  },
  {
    id: 'ssc-cgl-5',
    domain: 'ssc-cgl',
    variant: 'topic-summary',
    badgeText: 'All India Rank Simulator',
    rightMeta: { kind: 'insights-icon' },
    title: 'Full-Length Mock Tests with Real Percentile',
    subtitle: 'Sectional test speed diagnostics • Time vs. Accuracy matrix',
  },
] as const;

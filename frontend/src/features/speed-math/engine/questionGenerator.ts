import { DIFFICULTY_CONFIGS } from '@/features/speed-math/data/difficultyConfig';
import { CALCULATION_MODULE_MAP } from '@/features/speed-math/data/modules';
import {
  formatNumericAnswer,
  gcd,
  lcm,
  pickRandom,
  randomInt,
  roundToDecimals,
  shuffleArray,
} from '@/features/speed-math/engine/mathUtils';
import type {
  CalculationModuleId,
  DifficultyLevel,
  GeneratedQuestion,
  MathOperation,
  PracticeConfig,
} from '@/features/speed-math/types/speedMath';

interface RawQuestionBlueprint {
  dedupeKey: string;
  operation: MathOperation;
  prompt: string;
  subtitle: string;
  correctAnswer: number;
  allowsDecimal: boolean;
  allowsNegative: boolean;
  hint: string;
  explanation: string;
}

function buildMcqOptions(
  correctAnswer: number,
  allowsDecimal: boolean,
  allowsNegative: boolean
): GeneratedQuestion['mcqOptions'] {
  const candidates = new Set<number>([correctAnswer]);
  const absVal = Math.abs(correctAnswer);

  const offsets =
    absVal >= 1000
      ? [100, -100, 20, -20, 10, -10, 200, -200]
      : absVal >= 100
        ? [10, -10, 20, -20, 4, -4, 12, -12, 2, -2]
        : allowsDecimal && !Number.isInteger(correctAnswer)
          ? [0.5, -0.5, 1, -1, 1.5, -1.5, 2, -2, 0.25, -0.25]
          : [1, -1, 2, -2, 4, -4, 5, -5, 10, -10, 3, -3];

  for (const offset of shuffleArray(offsets)) {
    if (candidates.size >= 4) break;
    const candidate = roundToDecimals(correctAnswer + offset, 2);
    if (!allowsNegative && candidate < 0) continue;
    if (candidate === correctAnswer) continue;
    candidates.add(candidate);
  }

  let fallbackDelta = 1;
  while (candidates.size < 4) {
    const candidate = roundToDecimals(correctAnswer + fallbackDelta, 2);
    fallbackDelta = fallbackDelta > 0 ? -fallbackDelta : -fallbackDelta + 1;
    if (!allowsNegative && candidate < 0) continue;
    candidates.add(candidate);
  }

  const ordered = shuffleArray([...candidates]);
  const labels: Array<'A' | 'B' | 'C' | 'D'> = ['A', 'B', 'C', 'D'];

  return ordered.map((val, idx) => {
    const diff = roundToDecimals(val - correctAnswer, 2);
    const tag =
      diff === 0
        ? 'Exact answer'
        : diff > 0
          ? `Distractor +${formatNumericAnswer(diff)}`
          : `Distractor ${formatNumericAnswer(diff)}`;
    return {
      label: labels[idx],
      value: val,
      formatted: formatNumericAnswer(val),
      tag,
    };
  });
}

function clampToUserRange(
  range: [number, number],
  userMin: number,
  userMax: number
): [number, number] {
  const safeMin = Math.max(1, Math.min(userMin, userMax));
  const safeMax = Math.max(safeMin, Math.max(userMin, userMax));
  if (userMin > 0 && userMax >= userMin) {
    return [safeMin, safeMax];
  }
  return range;
}

function generateCoreOperationBlueprint(
  operation: MathOperation,
  difficulty: DifficultyLevel,
  config: PracticeConfig
): RawQuestionBlueprint {
  const diffCfg = DIFFICULTY_CONFIGS[difficulty];
  const allowNeg = diffCfg.allowNegatives;
  const allowDec = diffCfg.allowDecimals && config.allowDecimalDivision;

  if (operation === 'addition') {
    const [min, max] =
      config.moduleId === 'calculation'
        ? diffCfg.addSubRange
        : clampToUserRange(diffCfg.addSubRange, config.rangeMin, config.rangeMax);
    let a = randomInt(min, max);
    let b = randomInt(min, max);
    if (allowNeg && Math.random() < 0.25) {
      a = -randomInt(10, Math.min(max, 250));
    }
    const ans = a + b;
    const prompt = a < 0 ? `(${a}) + ${b} = ?` : `${a} + ${b} = ?`;
    return {
      dedupeKey: `add:${a}:${b}`,
      operation: 'addition',
      prompt,
      subtitle: `${diffCfg.label} • Mental Addition`,
      correctAnswer: ans,
      allowsDecimal: false,
      allowsNegative: ans < 0 || allowNeg,
      hint: 'Add place values left-to-right (hundreds, tens, then units).',
      explanation: `${a} + ${b} = ${ans}`,
    };
  }

  if (operation === 'subtraction') {
    const [min, max] =
      config.moduleId === 'calculation'
        ? diffCfg.addSubRange
        : clampToUserRange(diffCfg.addSubRange, config.rangeMin, config.rangeMax);
    let a = randomInt(min, max);
    let b = randomInt(min, max);
    if (!allowNeg && a < b) {
      [a, b] = [b, a];
    }
    if (!allowNeg && a === b) {
      a += randomInt(3, 19);
    }
    const ans = a - b;
    return {
      dedupeKey: `sub:${a}:${b}`,
      operation: 'subtraction',
      prompt: `${a} − ${b} = ?`,
      subtitle: `${diffCfg.label} • Mental Subtraction`,
      correctAnswer: ans,
      allowsDecimal: false,
      allowsNegative: allowNeg,
      hint: 'Use 10s/100s complement rounding to bridge quickly.',
      explanation: `${a} − ${b} = ${ans}`,
    };
  }

  if (operation === 'multiplication') {
    const [lMin, lMax] =
      config.moduleId === 'tables'
        ? clampToUserRange(diffCfg.mulLeftRange, config.rangeMin, config.rangeMax)
        : diffCfg.mulLeftRange;
    const [rMin, rMax] = diffCfg.mulRightRange;
    const a = randomInt(lMin, lMax);
    const b = randomInt(rMin, rMax);
    const ans = a * b;
    return {
      dedupeKey: `mul:${a}:${b}`,
      operation: 'multiplication',
      prompt: `${a} × ${b} = ?`,
      subtitle: `${diffCfg.label} • Rapid Multiplication`,
      correctAnswer: ans,
      allowsDecimal: false,
      allowsNegative: false,
      hint: `Split ${b} into friendly tens + units: ${a} × ${Math.floor(b / 10) * 10} + ${a} × ${b % 10}.`,
      explanation: `${a} × ${b} = ${ans}`,
    };
  }

  if (operation === 'division') {
    const divisor = randomInt(diffCfg.divDivisorRange[0], diffCfg.divDivisorRange[1]);
    const baseQuotient = randomInt(diffCfg.divQuotientRange[0], diffCfg.divQuotientRange[1]);
    const useHalfDecimal = allowDec && Math.random() < 0.35;
    const quotient = useHalfDecimal ? baseQuotient + 0.5 : baseQuotient;
    const dividend = roundToDecimals(divisor * quotient, 2);

    return {
      dedupeKey: `div:${dividend}:${divisor}`,
      operation: 'division',
      prompt: `${dividend} ÷ ${divisor} = ?`,
      subtitle: `${diffCfg.label} • Exact Division`,
      correctAnswer: quotient,
      allowsDecimal: useHalfDecimal,
      allowsNegative: false,
      hint: `Estimate ${divisor} × 10 multiples first, then refine the remainder.`,
      explanation: `${dividend} ÷ ${divisor} = ${quotient}`,
    };
  }

  if (operation === 'percentage') {
    const base = pickRandom(diffCfg.percentageBases);
    const rate = pickRandom(diffCfg.percentageRates);
    const ans = roundToDecimals((rate * base) / 100, 2);
    const isDec = !Number.isInteger(ans);

    if (difficulty === 'expert' && Math.random() < 0.45) {
      const base2 = pickRandom(diffCfg.percentageBases);
      const rate2 = pickRandom([10, 20, 25, 50]);
      const part1 = roundToDecimals((rate * base) / 100, 2);
      const part2 = roundToDecimals((rate2 * base2) / 100, 2);
      const total = roundToDecimals(part1 + part2, 2);
      return {
        dedupeKey: `pct2:${rate}:${base}:${rate2}:${base2}`,
        operation: 'percentage',
        prompt: `${rate}% of ${base} + ${rate2}% of ${base2} = ?`,
        subtitle: `${diffCfg.label} • Multi-Step Percentage`,
        correctAnswer: total,
        allowsDecimal: !Number.isInteger(total),
        allowsNegative: false,
        hint: 'Convert percentages to simple fractions first, then sum both terms.',
        explanation: `${part1} + ${part2} = ${total}`,
      };
    }

    return {
      dedupeKey: `pct:${rate}:${base}`,
      operation: 'percentage',
      prompt: `${rate}% of ${base} = ?`,
      subtitle: `${diffCfg.label} • Percentage Recall`,
      correctAnswer: ans,
      allowsDecimal: isDec,
      allowsNegative: false,
      hint: `Find 10% (${base / 10}) or 12.5% (1/8) as an anchor and scale.`,
      explanation: `(${rate} / 100) × ${base} = ${ans}`,
    };
  }

  if (operation === 'square') {
    const [min, max] =
      config.moduleId === 'powers'
        ? clampToUserRange(diffCfg.squareRange, config.rangeMin, config.rangeMax)
        : diffCfg.squareRange;
    const n = randomInt(min, max);
    const ans = n * n;
    const near50 = n >= 40 && n <= 60;
    return {
      dedupeKey: `sq:${n}`,
      operation: 'square',
      prompt: `${n}² = ?`,
      subtitle: near50 ? 'Powers Practice • Base 50 Shortcut Drill' : `${diffCfg.label} • Mental Square`,
      correctAnswer: ans,
      allowsDecimal: false,
      allowsNegative: false,
      hint: near50
        ? `(50 ${n >= 50 ? '+' : '−'} ${Math.abs(n - 50)})² = (25 ${n >= 50 ? '+' : '−'} ${Math.abs(n - 50)}) × 100 + ${Math.abs(n - 50)}²`
        : `Use (a + b)² = a² + 2ab + b² with a = ${Math.floor(n / 10) * 10}, b = ${n % 10}.`,
      explanation: `${n} × ${n} = ${ans}`,
    };
  }

  if (operation === 'cube') {
    const [min, max] =
      config.moduleId === 'powers'
        ? clampToUserRange(diffCfg.cubeRange, Math.min(config.rangeMin, 45), Math.min(config.rangeMax, 45))
        : diffCfg.cubeRange;
    const n = randomInt(min, max);
    const ans = n ** 3;
    return {
      dedupeKey: `cube:${n}`,
      operation: 'cube',
      prompt: `${n}³ = ?`,
      subtitle: `${diffCfg.label} • Mental Cube`,
      correctAnswer: ans,
      allowsDecimal: false,
      allowsNegative: false,
      hint: `Compute ${n}² = ${n * n}, then multiply by ${n}.`,
      explanation: `${n}³ = ${n * n} × ${n} = ${ans}`,
    };
  }

  if (operation === 'fourth') {
    const [min, max] = diffCfg.fourthRange;
    const n = randomInt(min, max);
    const ans = n ** 4;
    return {
      dedupeKey: `pow4:${n}`,
      operation: 'fourth',
      prompt: `${n}⁴ = ?`,
      subtitle: `${diffCfg.label} • 4th Power`,
      correctAnswer: ans,
      allowsDecimal: false,
      allowsNegative: false,
      hint: `Square ${n} twice: (${n}²)² = ${n * n}².`,
      explanation: `${n}⁴ = (${n * n})² = ${ans}`,
    };
  }

  if (operation === 'fifth') {
    const [min, max] = diffCfg.fifthRange;
    const n = randomInt(min, max);
    const ans = n ** 5;
    return {
      dedupeKey: `pow5:${n}`,
      operation: 'fifth',
      prompt: `${n}⁵ = ?`,
      subtitle: `${diffCfg.label} • 5th Power`,
      correctAnswer: ans,
      allowsDecimal: false,
      allowsNegative: false,
      hint: `Multiply ${n}⁴ (${n ** 4}) by ${n}.`,
      explanation: `${n}⁵ = ${n ** 4} × ${n} = ${ans}`,
    };
  }

  if (operation === 'square-root') {
    const [min, max] = diffCfg.sqrtRootRange;
    const root = randomInt(min, max);
    const radicand = root * root;
    return {
      dedupeKey: `sqrt:${radicand}`,
      operation: 'square-root',
      prompt: `√${radicand.toLocaleString('en-US')} = ?`,
      subtitle: `${diffCfg.label} • Exact Square Root`,
      correctAnswer: root,
      allowsDecimal: false,
      allowsNegative: false,
      hint: `Check the tens bracket (${Math.floor(root / 10) * 10}²) and match the units digit (${radicand % 10}).`,
      explanation: `${root}² = ${radicand}, so √${radicand} = ${root}`,
    };
  }

  // Simplification (BODMAS)
  if (difficulty === 'easy') {
    const a = randomInt(4, 24);
    const b = randomInt(2, 9);
    const c = randomInt(2, 9);
    const ans = a + b * c;
    return {
      dedupeKey: `bodmas-e:${a}:${b}:${c}`,
      operation: 'simplification',
      prompt: `${a} + ${b} × ${c} = ?`,
      subtitle: 'Easy • BODMAS Order of Operations',
      correctAnswer: ans,
      allowsDecimal: false,
      allowsNegative: false,
      hint: 'Multiply before adding.',
      explanation: `${a} + (${b} × ${c}) = ${a} + ${b * c} = ${ans}`,
    };
  }

  if (difficulty === 'medium') {
    const d = randomInt(3, 12);
    const q = randomInt(4, 15);
    const b = randomInt(5, 25);
    const a = d * q - b;
    const c = randomInt(2, 12);
    const mult = randomInt(2, 7);
    if (a > 0) {
      const ans = q + c * mult;
      return {
        dedupeKey: `bodmas-m:${a}:${b}:${d}:${c}:${mult}`,
        operation: 'simplification',
        prompt: `(${a} + ${b}) ÷ ${d} + ${c} × ${mult} = ?`,
        subtitle: 'Medium • Bracket & Precedence Drill',
        correctAnswer: ans,
        allowsDecimal: false,
        allowsNegative: false,
        hint: 'Evaluate the bracket first, divide, multiply, then add.',
        explanation: `(${a + b} ÷ ${d}) + ${c * mult} = ${q} + ${c * mult} = ${ans}`,
      };
    }
  }

  const d = randomInt(4, 14);
  const q = randomInt(6, 24);
  const a = randomInt(3, 15);
  const b = randomInt(4, 14);
  const c = d * q - a * b;
  const sub = randomInt(5, 35);
  const ans = q - sub;
  const cSign = c >= 0 ? `+ ${c}` : `− ${Math.abs(c)}`;

  return {
    dedupeKey: `bodmas-hx:${a}:${b}:${c}:${d}:${sub}`,
    operation: 'simplification',
    prompt: `(${a} × ${b} ${cSign}) ÷ ${d} − ${sub} = ?`,
    subtitle: `${diffCfg.label} • Multi-Step Simplification`,
    correctAnswer: ans,
    allowsDecimal: false,
    allowsNegative: true,
    hint: 'Resolve inside parentheses (multiplication first), divide, then subtract.',
    explanation: `(${a * b + c} ÷ ${d}) − ${sub} = ${q} − ${sub} = ${ans}`,
  };
}

function generateModuleSpecificBlueprint(
  moduleId: CalculationModuleId,
  difficulty: DifficultyLevel,
  config: PracticeConfig
): RawQuestionBlueprint {
  const diffCfg = DIFFICULTY_CONFIGS[difficulty];
  const scale = difficulty === 'easy' ? 1 : difficulty === 'medium' ? 2 : difficulty === 'hard' ? 3 : 4;

  switch (moduleId) {
    case 'lcm-hcf': {
      const factor = randomInt(2 * scale, 6 * scale);
      const m1 = randomInt(2, 5 + scale);
      let m2 = randomInt(2, 6 + scale);
      if (m2 === m1) m2 += 1;
      const a = factor * m1;
      const b = factor * m2;
      const askLcm = Math.random() < 0.5;
      const ans = askLcm ? lcm(a, b) : gcd(a, b);
      return {
        dedupeKey: `${askLcm ? 'lcm' : 'hcf'}:${a}:${b}`,
        operation: 'mixed',
        prompt: `${askLcm ? 'LCM' : 'HCF'}(${a}, ${b}) = ?`,
        subtitle: `${diffCfg.label} • Factorization`,
        correctAnswer: ans,
        allowsDecimal: false,
        allowsNegative: false,
        hint: askLcm
          ? `Find HCF(${a}, ${b}) = ${gcd(a, b)}, then divide one number by it and multiply.`
          : `HCF divides |${a} − ${b}| = ${Math.abs(a - b)}.`,
        explanation: `${askLcm ? 'LCM' : 'HCF'}(${a}, ${b}) = ${ans}`,
      };
    }

    case 'decimal': {
      const aTenths = randomInt(12 * scale, 65 * scale);
      const bTenths = randomInt(11 * scale, 45 * scale);
      const a = roundToDecimals(aTenths / 10, 1);
      const b = roundToDecimals(bTenths / 10, 1);
      const opChoice = config.operation === 'mixed' ? pickRandom(['addition', 'subtraction', 'multiplication'] as const) : config.operation;
      if (opChoice === 'multiplication') {
        const smallB = roundToDecimals(randomInt(12, 35) / 10, 1);
        const ans = roundToDecimals(a * smallB, 2);
        return {
          dedupeKey: `dec-mul:${a}:${smallB}`,
          operation: 'multiplication',
          prompt: `${a} × ${smallB} = ?`,
          subtitle: `${diffCfg.label} • Decimal Arithmetic`,
          correctAnswer: ans,
          allowsDecimal: !Number.isInteger(ans),
          allowsNegative: false,
          hint: 'Multiply the integers and shift the decimal point left by 2 places.',
          explanation: `${a} × ${smallB} = ${ans}`,
        };
      }
      if (opChoice === 'subtraction') {
        const big = Math.max(a, b) + 2;
        const small = Math.min(a, b);
        const ans = roundToDecimals(big - small, 1);
        return {
          dedupeKey: `dec-sub:${big}:${small}`,
          operation: 'subtraction',
          prompt: `${big} − ${small} = ?`,
          subtitle: `${diffCfg.label} • Decimal Arithmetic`,
          correctAnswer: ans,
          allowsDecimal: !Number.isInteger(ans),
          allowsNegative: false,
          hint: 'Align tenths cleanly before subtracting.',
          explanation: `${big} − ${small} = ${ans}`,
        };
      }
      const ans = roundToDecimals(a + b, 1);
      return {
        dedupeKey: `dec-add:${a}:${b}`,
        operation: 'addition',
        prompt: `${a} + ${b} = ?`,
        subtitle: `${diffCfg.label} • Decimal Arithmetic`,
        correctAnswer: ans,
        allowsDecimal: !Number.isInteger(ans),
        allowsNegative: false,
        hint: 'Add integer parts and tenths separately.',
        explanation: `${a} + ${b} = ${ans}`,
      };
    }

    case 'fraction': {
      const den = pickRandom([4, 5, 6, 8, 10, 12]);
      const num = randomInt(1, den - 1);
      const mult = randomInt(4 * scale, 16 * scale);
      const total = den * mult;
      const ans = num * mult;
      return {
        dedupeKey: `frac:${num}:${den}:${total}`,
        operation: 'mixed',
        prompt: `${num}/${den} of ${total} = ?`,
        subtitle: `${diffCfg.label} • Fraction Math`,
        correctAnswer: ans,
        allowsDecimal: false,
        allowsNegative: false,
        hint: `Divide ${total} by ${den} (= ${mult}), then multiply by ${num}.`,
        explanation: `(${total} ÷ ${den}) × ${num} = ${ans}`,
      };
    }

    case 'profit-loss': {
      const cp = randomInt(2, 12 * scale) * 100;
      const rate = pickRandom([10, 15, 20, 25, 30, 40]);
      const isProfit = Math.random() < 0.65;
      const ans = isProfit ? cp + (cp * rate) / 100 : cp - (cp * rate) / 100;
      return {
        dedupeKey: `pl:${cp}:${rate}:${isProfit}`,
        operation: 'percentage',
        prompt: `CP = ${cp}, ${isProfit ? 'Profit' : 'Loss'} = ${rate}% → SP = ?`,
        subtitle: `${diffCfg.label} • Profit & Loss`,
        correctAnswer: ans,
        allowsDecimal: false,
        allowsNegative: false,
        hint: `${rate}% of ${cp} is ${(cp * rate) / 100}.`,
        explanation: `${cp} ${isProfit ? '+' : '−'} ${(cp * rate) / 100} = ${ans}`,
      };
    }

    case 'si-ci': {
      const principal = randomInt(4, 20 * scale) * 100;
      const rate = pickRandom([5, 10, 12, 15, 20]);
      const years = difficulty === 'easy' || difficulty === 'medium' ? randomInt(2, 4) : 2;
      if (difficulty === 'hard' || difficulty === 'expert') {
        const ciRate = 2 * rate + (rate * rate) / 100;
        const ci = roundToDecimals((principal * ciRate) / 100, 2);
        return {
          dedupeKey: `ci:${principal}:${rate}`,
          operation: 'percentage',
          prompt: `P = ${principal}, R = ${rate}% p.a., 2 yrs CI = ?`,
          subtitle: `${diffCfg.label} • Compound Interest`,
          correctAnswer: ci,
          allowsDecimal: !Number.isInteger(ci),
          allowsNegative: false,
          hint: `Effective 2-year CI rate = 2R + R²/100 = ${ciRate}%.`,
          explanation: `${ciRate}% of ${principal} = ${ci}`,
        };
      }
      const si = (principal * rate * years) / 100;
      return {
        dedupeKey: `si:${principal}:${rate}:${years}`,
        operation: 'percentage',
        prompt: `P = ${principal}, R = ${rate}%, T = ${years} yrs → SI = ?`,
        subtitle: `${diffCfg.label} • Simple Interest`,
        correctAnswer: si,
        allowsDecimal: false,
        allowsNegative: false,
        hint: `Effective SI rate = ${rate} × ${years} = ${rate * years}%.`,
        explanation: `(${principal} × ${rate} × ${years}) / 100 = ${si}`,
      };
    }

    case 'time-work': {
      const pairs: readonly [number, number][] = [
        [6, 12],
        [10, 15],
        [12, 24],
        [15, 30],
        [20, 30],
        [12, 18],
        [18, 36],
      ];
      const [aBase, bBase] = pickRandom(pairs);
      const mult = difficulty === 'hard' || difficulty === 'expert' ? 2 : 1;
      const a = aBase * mult;
      const b = bBase * mult;
      const ans = roundToDecimals((a * b) / (a + b), 2);
      return {
        dedupeKey: `tw:${a}:${b}`,
        operation: 'division',
        prompt: `A takes ${a}d, B takes ${b}d → Together (days) = ?`,
        subtitle: `${diffCfg.label} • Time & Work`,
        correctAnswer: ans,
        allowsDecimal: !Number.isInteger(ans),
        allowsNegative: false,
        hint: `Combined time = (${a} × ${b}) / (${a} + ${b}).`,
        explanation: `(${a * b}) ÷ ${a + b} = ${ans}`,
      };
    }

    case 'trigonometry': {
      const triplets: readonly [number, number, number][] = [
        [3, 4, 5],
        [5, 12, 13],
        [8, 15, 17],
        [7, 24, 25],
        [9, 40, 41],
      ];
      if (Math.random() < 0.5) {
        const [a, b, c] = pickRandom(triplets);
        const k = randomInt(1, scale);
        return {
          dedupeKey: `trig-t:${a * k}:${b * k}`,
          operation: 'simplification',
          prompt: `Right Δ legs ${a * k} & ${b * k} → Hypotenuse = ?`,
          subtitle: `${diffCfg.label} • Pythagorean Triplet`,
          correctAnswer: c * k,
          allowsDecimal: false,
          allowsNegative: false,
          hint: `Scale the (${a}, ${b}, ${c}) triplet by ${k}.`,
          explanation: `${k} × ${c} = ${c * k}`,
        };
      }
      const m = randomInt(2, 6 * scale);
      const n = randomInt(1, 5 * scale);
      const ans = m + n;
      return {
        dedupeKey: `trig-v:${m}:${n}`,
        operation: 'simplification',
        prompt: `${2 * m}·sin(30°) + ${n}·tan(45°) = ?`,
        subtitle: `${diffCfg.label} • Standard Angle Values`,
        correctAnswer: ans,
        allowsDecimal: false,
        allowsNegative: false,
        hint: 'sin(30°) = 1/2 and tan(45°) = 1.',
        explanation: `${2 * m}(1/2) + ${n}(1) = ${m} + ${n} = ${ans}`,
      };
    }

    case 'mensuration': {
      if (Math.random() < 0.5) {
        const r = 7 * randomInt(1, scale);
        const area = 22 * (r / 7) * r;
        return {
          dedupeKey: `mens-c:${r}`,
          operation: 'multiplication',
          prompt: `Circle radius = ${r} (π = 22/7) → Area = ?`,
          subtitle: `${diffCfg.label} • Mensuration`,
          correctAnswer: area,
          allowsDecimal: false,
          allowsNegative: false,
          hint: `Use Area = (22/7) × ${r} × ${r}.`,
          explanation: `22 × ${r / 7} × ${r} = ${area}`,
        };
      }
      const l = randomInt(6, 16 * scale);
      const w = randomInt(4, 12 * scale);
      return {
        dedupeKey: `mens-r:${l}:${w}`,
        operation: 'multiplication',
        prompt: `Rectangle ${l} × ${w} → Area = ?`,
        subtitle: `${diffCfg.label} • Mensuration`,
        correctAnswer: l * w,
        allowsDecimal: false,
        allowsNegative: false,
        hint: `Area = length × width.`,
        explanation: `${l} × ${w} = ${l * w}`,
      };
    }

    case 'geometry': {
      if (Math.random() < 0.5) {
        const a = randomInt(25, 75);
        const b = randomInt(25, 85);
        const c = 180 - a - b;
        return {
          dedupeKey: `geom-tri:${a}:${b}`,
          operation: 'simplification',
          prompt: `Triangle angles ${a}° & ${b}° → 3rd angle = ?`,
          subtitle: `${diffCfg.label} • Triangle Sum`,
          correctAnswer: c,
          allowsDecimal: false,
          allowsNegative: false,
          hint: 'Interior angles of a triangle sum to 180°.',
          explanation: `180 − (${a} + ${b}) = ${c}°`,
        };
      }
      const sides = pickRandom([6, 8, 9, 10, 12, 15, 18, 20]);
      const ext = 360 / sides;
      return {
        dedupeKey: `geom-poly:${sides}`,
        operation: 'division',
        prompt: `Regular ${sides}-gon exterior angle (°) = ?`,
        subtitle: `${diffCfg.label} • Polygon Angles`,
        correctAnswer: ext,
        allowsDecimal: false,
        allowsNegative: false,
        hint: 'Exterior angles sum to 360°.',
        explanation: `360 ÷ ${sides} = ${ext}°`,
      };
    }

    case 'algebra': {
      const k = randomInt(3, 8 + scale * 2);
      const askCube = difficulty === 'hard' || difficulty === 'expert' ? Math.random() < 0.5 : false;
      if (askCube) {
        const ans = k ** 3 - 3 * k;
        return {
          dedupeKey: `alg-c:${k}`,
          operation: 'simplification',
          prompt: `If x + 1/x = ${k}, find x³ + 1/x³`,
          subtitle: `${diffCfg.label} • Algebraic Identity`,
          correctAnswer: ans,
          allowsDecimal: false,
          allowsNegative: false,
          hint: `Use k³ − 3k with k = ${k}.`,
          explanation: `${k}³ − 3(${k}) = ${k ** 3} − ${3 * k} = ${ans}`,
        };
      }
      const ans = k * k - 2;
      return {
        dedupeKey: `alg-s:${k}`,
        operation: 'simplification',
        prompt: `If x + 1/x = ${k}, find x² + 1/x²`,
        subtitle: `${diffCfg.label} • Algebraic Identity`,
        correctAnswer: ans,
        allowsDecimal: false,
        allowsNegative: false,
        hint: `Use k² − 2 with k = ${k}.`,
        explanation: `${k}² − 2 = ${k * k} − 2 = ${ans}`,
      };
    }

    default:
      return generateCoreOperationBlueprint(config.operation, difficulty, config);
  }
}

const CORE_DIRECT_OPERATIONS = new Set<MathOperation>([
  'addition',
  'subtraction',
  'multiplication',
  'division',
  'percentage',
  'square',
  'cube',
  'fourth',
  'fifth',
  'square-root',
  'simplification',
]);

function generateBlueprintForOp(
  op: MathOperation,
  config: PracticeConfig
): RawQuestionBlueprint {
  const modMeta = CALCULATION_MODULE_MAP[config.moduleId];
  const usesModuleGenerator =
    modMeta &&
    !['calculation', 'powers', 'tables', 'bodmas', 'percentage'].includes(config.moduleId);

  if (usesModuleGenerator) {
    return generateModuleSpecificBlueprint(config.moduleId, config.difficulty, config);
  }

  const targetOp =
    op === 'mixed'
      ? pickRandom<MathOperation>([
          'addition',
          'subtraction',
          'multiplication',
          'division',
          'percentage',
          'square',
          'square-root',
          'simplification',
        ])
      : CORE_DIRECT_OPERATIONS.has(op)
        ? op
        : 'addition';

  return generateCoreOperationBlueprint(targetOp, config.difficulty, config);
}

export function generateQuestion(
  config: PracticeConfig,
  seenKeys: Set<string>,
  forcedOperation?: MathOperation
): GeneratedQuestion {
  const chosenOp = forcedOperation ?? config.operation;
  let blueprint: RawQuestionBlueprint | null = null;

  for (let attempt = 0; attempt < 25; attempt++) {
    const candidate = generateBlueprintForOp(chosenOp, config);
    if (!Number.isFinite(candidate.correctAnswer)) continue;
    if (!seenKeys.has(candidate.dedupeKey)) {
      blueprint = candidate;
      seenKeys.add(candidate.dedupeKey);
      break;
    }
    blueprint = candidate;
  }

  if (!blueprint) {
    blueprint = generateCoreOperationBlueprint('addition', config.difficulty, config);
  }

  const id = `q_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

  return {
    id,
    dedupeKey: blueprint.dedupeKey,
    operation: blueprint.operation,
    moduleId: config.moduleId,
    prompt: blueprint.prompt,
    subtitle: blueprint.subtitle,
    correctAnswer: blueprint.correctAnswer,
    formattedAnswer: formatNumericAnswer(blueprint.correctAnswer),
    allowsDecimal: blueprint.allowsDecimal,
    allowsNegative: blueprint.allowsNegative,
    hint: blueprint.hint,
    explanation: blueprint.explanation,
    mcqOptions: buildMcqOptions(
      blueprint.correctAnswer,
      blueprint.allowsDecimal,
      blueprint.allowsNegative
    ),
  };
}

export function generateQuestionBatch(
  config: PracticeConfig,
  count: number,
  existingSeenKeys?: Set<string>
): GeneratedQuestion[] {
  const seenKeys = existingSeenKeys ?? new Set<string>();
  const batch: GeneratedQuestion[] = [];

  const isMixedPool =
    (config.pacingMode === 'mixed' || config.operation === 'mixed') &&
    config.selectedOperations.length > 0;

  // Ensure every selected operation is represented proportionally when Mixed is active
  const pool = isMixedPool
    ? config.selectedOperations.filter((op) => op !== 'mixed')
    : [config.operation];
  const effectivePool = pool.length > 0 ? pool : (['addition', 'subtraction', 'multiplication'] as MathOperation[]);

  let cycle: MathOperation[] = [];
  for (let i = 0; i < count; i++) {
    if (isMixedPool) {
      if (cycle.length === 0) {
        cycle = shuffleArray(effectivePool);
      }
      const nextOp = cycle.pop()!;
      batch.push(generateQuestion(config, seenKeys, nextOp));
    } else {
      batch.push(generateQuestion(config, seenKeys, config.operation));
    }
  }

  return batch;
}

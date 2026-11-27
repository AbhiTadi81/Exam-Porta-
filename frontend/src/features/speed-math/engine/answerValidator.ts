export interface ValidationResult {
  isValidInput: boolean;
  isCorrect: boolean;
  parsedValue: number | null;
  errorReason: string | null;
}

export function sanitizeRawNumericInput(raw: string, allowDecimal: boolean, allowNegative: boolean): string {
  const trimmed = raw.replace(/,/g, '').trim();
  let result = '';
  let hasDecimal = false;

  for (let i = 0; i < trimmed.length; i++) {
    const ch = trimmed[i];
    if (ch >= '0' && ch <= '9') {
      result += ch;
    } else if (ch === '-' && i === 0 && allowNegative) {
      result += '-';
    } else if (ch === '.' && allowDecimal && !hasDecimal) {
      hasDecimal = true;
      result += '.';
    }
  }
  return result;
}

export function formatInputDisplay(raw: string): string {
  if (!raw) return '';
  const isNeg = raw.startsWith('-');
  const unsigned = isNeg ? raw.slice(1) : raw;
  const parts = unsigned.split('.');
  const intPart = parts[0] ?? '';
  const decPart = parts.length > 1 ? `.${parts[1]}` : '';
  const formattedInt = intPart ? intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',') : '';
  return `${isNeg ? '-' : ''}${formattedInt}${decPart}`;
}

export function parseNumericAnswer(raw: string): { value: number | null; error: string | null } {
  const cleaned = raw.replace(/,/g, '').trim();
  if (!cleaned) {
    return { value: null, error: 'Enter a number or press Space to skip.' };
  }
  if (cleaned === '-' || cleaned === '.' || cleaned === '-.') {
    return { value: null, error: 'Enter a complete numeric value.' };
  }
  if (!/^-?\d+(\.\d+)?$/.test(cleaned)) {
    return { value: null, error: 'Only valid numbers (including negative or decimal values) are allowed.' };
  }

  const parsed = Number(cleaned);
  if (!Number.isFinite(parsed)) {
    return { value: null, error: 'Number is out of valid finite range.' };
  }
  return { value: parsed, error: null };
}

export function validateSubmittedAnswer(
  rawInput: string,
  expectedAnswer: number,
  allowsDecimal: boolean
): ValidationResult {
  const { value, error } = parseNumericAnswer(rawInput);
  if (value === null || error) {
    return {
      isValidInput: false,
      isCorrect: false,
      parsedValue: null,
      errorReason: error,
    };
  }

  const tolerance = allowsDecimal || !Number.isInteger(expectedAnswer) ? 0.01 : 0;
  const isCorrect = Math.abs(value - expectedAnswer) <= tolerance;

  return {
    isValidInput: true,
    isCorrect,
    parsedValue: value,
    errorReason: null,
  };
}

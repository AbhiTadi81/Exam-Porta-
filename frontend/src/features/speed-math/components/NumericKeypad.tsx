import { CornerDownLeft, Delete, SkipForward } from 'lucide-react';

interface NumericKeypadProps {
  allowsDecimal: boolean;
  allowsNegative: boolean;
  awaitingContinue: boolean;
  onDigitOrSymbol: (val: string) => void;
  onBackspace: () => void;
  onSkip: () => void;
  onSubmit: () => void;
}

const DIGIT_KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9'] as const;

export function NumericKeypad({
  allowsDecimal,
  allowsNegative,
  awaitingContinue,
  onDigitOrSymbol,
  onBackspace,
  onSkip,
  onSubmit,
}: NumericKeypadProps) {
  return (
    <div
      id="keypad-mode-container"
      className="bg-surface-container-lowest rounded-xl p-space-md sm:p-space-lg shadow-sm flex flex-col items-center"
    >
      <div className="w-full max-w-sm grid grid-cols-3 gap-2.5 sm:gap-3 select-none">
        {DIGIT_KEYS.map((digit) => (
          <button
            key={digit}
            type="button"
            onClick={() => onDigitOrSymbol(digit)}
            className="num-key h-14 sm:h-16 rounded-xl bg-surface-container-low hover:bg-surface-container text-on-surface font-metric-num text-metric-num flex items-center justify-center active:scale-95 transition-all shadow-sm cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container"
          >
            {digit}
          </button>
        ))}

        {/* Bottom-left slot: Negative sign / Decimal point */}
        {allowsDecimal && allowsNegative ? (
          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() => onDigitOrSymbol('-')}
              aria-label="Toggle negative sign"
              className="num-key h-14 sm:h-16 rounded-xl bg-surface-container-low hover:bg-surface-container text-secondary font-headline-md text-headline-md flex items-center justify-center active:scale-95 transition-all shadow-sm cursor-pointer"
            >
              −
            </button>
            <button
              type="button"
              onClick={() => onDigitOrSymbol('.')}
              aria-label="Decimal point"
              className="num-key h-14 sm:h-16 rounded-xl bg-surface-container-low hover:bg-surface-container text-secondary font-headline-md text-headline-md flex items-center justify-center active:scale-95 transition-all shadow-sm cursor-pointer"
            >
              .
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => onDigitOrSymbol(allowsDecimal ? '.' : '-')}
            aria-label={allowsDecimal ? 'Decimal point' : 'Toggle negative sign'}
            className="num-key h-14 sm:h-16 rounded-xl bg-surface-container-low hover:bg-surface-container text-secondary font-headline-md text-headline-md flex items-center justify-center active:scale-95 transition-all shadow-sm cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container"
          >
            {allowsDecimal ? '.' : '−'}
          </button>
        )}

        <button
          type="button"
          onClick={() => onDigitOrSymbol('0')}
          className="num-key h-14 sm:h-16 rounded-xl bg-surface-container-low hover:bg-surface-container text-on-surface font-metric-num text-metric-num flex items-center justify-center active:scale-95 transition-all shadow-sm cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container"
        >
          0
        </button>

        <button
          id="key-backspace"
          type="button"
          title="Backspace"
          aria-label="Backspace"
          onClick={onBackspace}
          className="h-14 sm:h-16 rounded-xl bg-surface-container-low hover:bg-surface-container text-secondary flex items-center justify-center active:scale-95 transition-all shadow-sm cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container"
        >
          <Delete className="w-6 h-6" aria-hidden="true" />
        </button>
      </div>

      {/* Bottom Action Strip */}
      <div className="w-full max-w-sm grid grid-cols-2 gap-3 mt-space-md">
        <button
          id="skip-btn"
          type="button"
          onClick={onSkip}
          className="h-12 rounded-xl bg-surface-container text-on-surface-variant hover:text-on-surface font-label-lg text-label-lg flex items-center justify-center gap-space-xs transition-colors shadow-sm cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container"
        >
          <SkipForward className="w-[18px] h-[18px]" aria-hidden="true" />
          <span>Skip (Space)</span>
        </button>

        <button
          id="submit-btn"
          type="button"
          onClick={onSubmit}
          className="h-12 rounded-xl bg-primary-container text-on-primary hover:opacity-90 font-label-lg text-label-lg flex items-center justify-center gap-space-xs transition-all shadow-md active:scale-[0.98] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container"
        >
          <span>{awaitingContinue ? 'Next (Enter)' : 'Submit (Enter)'}</span>
          <CornerDownLeft className="w-[18px] h-[18px]" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

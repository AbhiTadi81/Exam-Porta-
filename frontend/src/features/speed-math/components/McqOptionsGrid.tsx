import { CheckCircle2, SkipForward, XCircle } from 'lucide-react';
import type { QuestionFeedbackState } from '@/features/speed-math/hooks/usePracticeSession';
import type { GeneratedQuestion } from '@/features/speed-math/types/speedMath';
import { cn } from '@/utils/cn';

interface McqOptionsGridProps {
  question: GeneratedQuestion;
  feedback: QuestionFeedbackState | null;
  onSelectOption: (option: { label: 'A' | 'B' | 'C' | 'D'; value: number }) => void;
  onSkip: () => void;
  onContinue: () => void;
}

export function McqOptionsGrid({
  question,
  feedback,
  onSelectOption,
  onSkip,
  onContinue,
}: McqOptionsGridProps) {
  const showFeedback = feedback && feedback.status !== 'validation-error';

  return (
    <div
      id="mcq-mode-container"
      className="bg-surface-container-lowest rounded-xl p-space-md sm:p-space-lg shadow-sm flex flex-col gap-space-md"
    >
      <div className="flex items-center justify-between">
        <span className="font-label-lg text-label-lg text-on-surface">
          Multiple Choice Options
        </span>
        <span className="font-label-md text-label-md text-on-surface-variant">
          Hotkeys: [ 1 ] [ 2 ] [ 3 ] [ 4 ]
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-space-md">
        {question.mcqOptions.map((option) => {
          const isSelected = feedback?.selectedOptionLabel === option.label;
          const isExact = option.value === question.correctAnswer;
          const highlightCorrect = Boolean(showFeedback && isExact);
          const highlightWrong = Boolean(
            showFeedback && feedback?.status === 'incorrect' && isSelected && !isExact
          );

          return (
            <button
              key={option.label}
              type="button"
              disabled={Boolean(showFeedback)}
              onClick={() => onSelectOption({ label: option.label, value: option.value })}
              className={cn(
                'relative group p-space-lg rounded-xl text-left transition-all shadow-sm flex items-center justify-between cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container',
                highlightCorrect
                  ? 'bg-success-container text-on-surface ring-1 ring-success/30'
                  : highlightWrong
                    ? 'bg-error-container text-on-error-container ring-1 ring-error/40'
                    : 'bg-surface-container hover:bg-surface-container-high'
              )}
            >
              <div className="flex items-center gap-space-md">
                <span className="w-8 h-8 rounded-lg bg-surface-container-lowest flex items-center justify-center font-label-lg text-label-lg font-bold text-on-surface shadow-sm">
                  {option.label}
                </span>
                <span className="font-metric-num text-headline-sm font-bold text-on-surface">
                  {option.formatted}
                </span>
              </div>

              {highlightCorrect ? (
                <CheckCircle2 className="w-[22px] h-[22px] text-success shrink-0" aria-hidden="true" />
              ) : highlightWrong ? (
                <XCircle className="w-[22px] h-[22px] text-error shrink-0" aria-hidden="true" />
              ) : (
                <span className="font-label-md text-label-md text-on-surface-variant">
                  Key {question.mcqOptions.indexOf(option) + 1}
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div className="flex items-center justify-between gap-3 pt-1">
        <button
          type="button"
          onClick={onSkip}
          className="h-11 px-space-lg rounded-xl bg-surface-container text-on-surface-variant hover:text-on-surface font-label-lg text-label-lg flex items-center justify-center gap-space-xs transition-colors shadow-sm cursor-pointer"
        >
          <SkipForward className="w-4 h-4" aria-hidden="true" />
          <span>Skip (Space)</span>
        </button>

        {feedback?.awaitingContinue && (
          <button
            type="button"
            onClick={onContinue}
            className="h-11 px-space-lg rounded-xl bg-primary-container text-on-primary hover:opacity-90 font-label-lg text-label-lg font-bold shadow-md cursor-pointer"
          >
            Next Question (Enter) →
          </button>
        )}
      </div>
    </div>
  );
}

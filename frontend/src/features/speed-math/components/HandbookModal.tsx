import { useEffect } from 'react';
import { ArrowRight, BookOpen, X } from 'lucide-react';
import type { CalculationModuleId, ReferenceTopic } from '@/features/speed-math/types/speedMath';

interface HandbookModalProps {
  topic: ReferenceTopic | null;
  onClose: () => void;
  onPracticeTopic: (moduleId: CalculationModuleId) => void;
}

export function HandbookModal({ topic, onClose, onPracticeTopic }: HandbookModalProps) {
  useEffect(() => {
    if (!topic) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose, topic]);

  if (!topic) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-on-surface/40 backdrop-blur-xs p-gutter"
      role="dialog"
      aria-modal="true"
      aria-labelledby="handbook-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-surface-container-lowest rounded-2xl max-w-2xl w-full p-space-lg sm:p-space-xl shadow-xl flex flex-col gap-space-lg max-h-[85vh] overflow-y-auto">
        <div className="flex items-start justify-between gap-space-md">
          <div className="flex items-center gap-space-md">
            <div className="w-11 h-11 rounded-xl bg-surface-container-low flex items-center justify-center text-primary shrink-0">
              <BookOpen className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <span className="font-label-md text-label-md text-primary uppercase tracking-wider">
                Formula Handbook • {topic.label}
              </span>
              <h3
                id="handbook-modal-title"
                className="font-headline-sm text-headline-sm text-on-surface font-bold"
              >
                {topic.title}
              </h3>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close handbook"
            className="w-9 h-9 rounded-xl bg-surface-container hover:bg-surface-container-high flex items-center justify-center text-on-surface-variant cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <p className="font-body-md text-body-md text-on-surface-variant bg-surface-container-low rounded-xl p-space-md">
          {topic.summary}
        </p>

        <div className="flex flex-col gap-space-sm">
          {topic.formulas.map((item) => (
            <div
              key={item.title}
              className="rounded-xl bg-surface-container p-space-md flex flex-col gap-1"
            >
              <span className="font-label-lg text-label-lg text-on-surface font-bold">
                {item.title}
              </span>
              <span className="font-mono text-body-md text-primary font-semibold">
                {item.expression}
              </span>
              <span className="font-body-sm text-body-sm text-on-surface-variant">
                Example: {item.example}
              </span>
            </div>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-end gap-space-sm pt-2">
          <button
            type="button"
            onClick={onClose}
            className="w-full sm:w-auto px-space-lg py-2.5 rounded-xl bg-surface-container hover:bg-surface-container-high font-label-lg text-label-lg text-on-surface cursor-pointer"
          >
            Close
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              onPracticeTopic(topic.targetModuleId);
            }}
            className="w-full sm:w-auto px-space-lg py-2.5 rounded-xl bg-primary-container text-on-primary hover:bg-secondary font-label-lg text-label-lg font-bold inline-flex items-center justify-center gap-2 shadow-sm cursor-pointer"
          >
            <span>Practice {topic.label}</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}

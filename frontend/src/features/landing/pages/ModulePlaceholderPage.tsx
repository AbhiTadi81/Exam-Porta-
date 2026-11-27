import { ArrowLeft, BookOpen, Calculator, Clock } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { ROUTES } from '@/constants/routes';

export type PlaceholderModuleKind = 'speed-math' | 'exam';

interface ModuleMetadata {
  badge: string;
  title: string;
  description: string;
  plannedDirectory: string;
  icon: 'calculate' | 'exam';
}

const MODULE_METADATA: Record<PlaceholderModuleKind, ModuleMetadata> = {
  'speed-math': {
    badge: 'Stage 2 • Future Module Placeholder',
    title: 'Speed Math Portal',
    description:
      'The interactive mental mathematics trainer, Vedic shortcuts, and timed arithmetic drills are scheduled for Stage 2 development.',
    plannedDirectory: 'frontend/src/features/speed-math/',
    icon: 'calculate',
  },
  exam: {
    badge: 'Stage 3 • Future Module Placeholder',
    title: 'SSC CGL Examination Portal',
    description:
      'Full-length Tier-1 & Tier-2 mock tests, PYQ practice engines, and sectional performance analytics are scheduled for Stage 3 development.',
    plannedDirectory: 'frontend/src/features/ssc-cgl/',
    icon: 'exam',
  },
};

interface ModulePlaceholderPageProps {
  module: PlaceholderModuleKind;
}

export function ModulePlaceholderPage({ module }: ModulePlaceholderPageProps) {
  const navigate = useNavigate();
  const meta = MODULE_METADATA[module];

  return (
    <section className="w-full max-w-4xl mx-auto px-gutter-sm sm:px-gutter-lg py-12 sm:py-16">
      <div className="rounded-3xl bg-surface-container-low p-7 sm:p-10 shadow-sm border border-outline-variant/60">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-primary-fixed text-primary font-label-md text-label-md mb-6">
          <Clock className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span className="uppercase tracking-wide font-semibold">{meta.badge}</span>
        </div>

        <div className="flex items-start gap-4 mb-5">
          <div className="w-12 h-12 rounded-2xl bg-surface-container-lowest flex items-center justify-center shadow-xs shrink-0">
            {meta.icon === 'calculate' ? (
              <Calculator className="w-6 h-6 text-primary" aria-hidden="true" />
            ) : (
              <BookOpen className="w-6 h-6 text-primary" aria-hidden="true" />
            )}
          </div>
          <div>
            <h1 className="font-display text-display-mobile sm:text-headline-lg text-on-surface font-bold">
              {meta.title}
            </h1>
            <p className="font-body-lg text-body-md sm:text-body-lg text-tertiary mt-2 leading-relaxed">
              {meta.description}
            </p>
          </div>
        </div>

        <div className="rounded-xl bg-surface-container-lowest px-4 py-3 text-body-sm text-on-surface-variant font-mono mb-7 shadow-xs">
          Reserved Workspace: {meta.plannedDirectory}
        </div>

        <Button
          variant="primary"
          onClick={() => navigate(ROUTES.HOME)}
          className="inline-flex items-center gap-2"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Back to Landing Page</span>
        </Button>
      </div>
    </section>
  );
}

import {
  Banknote,
  BookOpen,
  Box,
  Calculator,
  Clock,
  Compass,
  Eye,
  GitBranch,
  Grid3X3,
  Hash,
  Layers,
  Percent,
  PieChart,
  Puzzle,
  SlidersHorizontal,
  Superscript,
  Target,
  TrendingUp,
  Triangle,
  Zap,
} from 'lucide-react';
import type { CalculationModuleMeta, MemoryGameMeta } from '@/features/speed-math/types/speedMath';
import type { ModuleProgressSummary } from '@/features/speed-math/hooks/useSpeedMathHistory';
import { cn } from '@/utils/cn';

export function ModuleIcon({
  name,
  className,
}: {
  name: CalculationModuleMeta['iconName'];
  className?: string;
}) {
  switch (name) {
    case 'grid':
      return <Grid3X3 className={className} aria-hidden="true" />;
    case 'zap':
      return <Zap className={className} aria-hidden="true" />;
    case 'layers':
      return <Layers className={className} aria-hidden="true" />;
    case 'sliders':
      return <SlidersHorizontal className={className} aria-hidden="true" />;
    case 'calculator':
      return <Calculator className={className} aria-hidden="true" />;
    case 'git-branch':
      return <GitBranch className={className} aria-hidden="true" />;
    case 'pie-chart':
      return <PieChart className={className} aria-hidden="true" />;
    case 'percent':
      return <Percent className={className} aria-hidden="true" />;
    case 'trending-up':
      return <TrendingUp className={className} aria-hidden="true" />;
    case 'banknote':
      return <Banknote className={className} aria-hidden="true" />;
    case 'clock':
      return <Clock className={className} aria-hidden="true" />;
    case 'triangle':
      return <Triangle className={className} aria-hidden="true" />;
    case 'box':
      return <Box className={className} aria-hidden="true" />;
    case 'compass':
      return <Compass className={className} aria-hidden="true" />;
    case 'superscript':
      return <Superscript className={className} aria-hidden="true" />;
  }
}

export function MemoryIcon({
  name,
  className,
}: {
  name: MemoryGameMeta['iconName'];
  className?: string;
}) {
  switch (name) {
    case 'hash':
      return <Hash className={className} aria-hidden="true" />;
    case 'book-open':
      return <BookOpen className={className} aria-hidden="true" />;
    case 'eye':
      return <Eye className={className} aria-hidden="true" />;
    case 'target':
      return <Target className={className} aria-hidden="true" />;
    case 'puzzle':
      return <Puzzle className={className} aria-hidden="true" />;
  }
}

interface ModuleCardProps {
  module: CalculationModuleMeta;
  summary: ModuleProgressSummary;
  onSelect: (moduleId: CalculationModuleMeta['id']) => void;
}

export function ModuleCard({ module, summary, onSelect }: ModuleCardProps) {
  const isPrimary = module.tone === 'primary';

  return (
    <button
      type="button"
      onClick={() => onSelect(module.id)}
      className="group relative text-left bg-surface-container-lowest rounded-2xl p-space-lg shadow-sm hover:shadow-md hover:bg-surface-container-low/60 transition-all flex flex-col justify-between cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container"
    >
      <div className="flex items-start justify-between w-full">
        <div
          className={cn(
            'w-12 h-12 rounded-xl flex items-center justify-center group-hover:scale-105 transition-transform',
            isPrimary ? 'bg-primary-fixed/60 text-primary' : 'bg-secondary-fixed/70 text-secondary'
          )}
        >
          <ModuleIcon name={module.iconName} className="w-[26px] h-[26px]" />
        </div>
        <span className="font-label-md text-label-md text-on-surface-variant bg-surface-container px-2.5 py-1 rounded-full font-semibold">
          {module.tag}
        </span>
      </div>

      <div className="mt-space-md">
        <h3 className="font-headline-sm text-headline-sm text-on-surface group-hover:text-primary transition-colors">
          {module.title}
        </h3>
        <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">
          {module.description}
        </p>
      </div>

      <div className="mt-space-md pt-space-sm flex items-center justify-between w-full font-label-md text-label-md text-on-surface-variant">
        <span>
          {summary.accuracyPercent !== null
            ? `Accuracy: ${summary.accuracyPercent}%`
            : 'No attempts yet'}
        </span>
        <span
          className={cn(
            'font-semibold',
            summary.accuracyPercent !== null
              ? isPrimary
                ? 'text-primary'
                : 'text-secondary'
              : 'text-primary'
          )}
        >
          {summary.statusLabel}
        </span>
      </div>
    </button>
  );
}

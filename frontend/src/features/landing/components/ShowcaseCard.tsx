import { BadgeCheck, CheckCircle2, Timer, TrendingUp, Zap } from 'lucide-react';
import type { ShowcaseItem } from '@/features/landing/data/showcaseItems';
import { cn } from '@/utils/cn';

interface ShowcaseCardProps {
  item: ShowcaseItem;
}

export function ShowcaseCard({ item }: ShowcaseCardProps) {
  const badgeTone =
    item.domain === 'speed-math' || item.id === 'ssc-cgl-5'
      ? 'bg-primary-fixed text-primary'
      : 'bg-surface-container-high text-on-surface-variant';

  const cardBadge = (
    <span
      className={cn(
        'px-2.5 py-0.5 rounded-full font-label-md text-[11px] font-medium inline-flex items-center gap-1',
        badgeTone
      )}
    >
      {item.badgeIcon === 'bolt' && (
        <Zap className="w-[13px] h-[13px] shrink-0" strokeWidth={2.2} aria-hidden="true" />
      )}
      <span>{item.badgeText}</span>
    </span>
  );

  if (item.variant === 'metric-equation') {
    return (
      <article className="p-4 rounded-xl bg-surface-container-lowest shadow-xs hover:shadow-sm transition-all duration-200">
        <div className="flex items-center justify-between gap-2 mb-2">
          {cardBadge}
          {item.rightMeta.kind === 'mono' && (
            <span className="font-label-md text-label-md text-on-surface-variant font-mono shrink-0">
              {item.rightMeta.text}
            </span>
          )}
          {item.rightMeta.kind === 'timer' && (
            <span className="font-label-md text-label-md text-success flex items-center gap-0.5 shrink-0">
              <Timer className="w-[15px] h-[15px]" strokeWidth={2} aria-hidden="true" />
              <span>{item.rightMeta.text}</span>
            </span>
          )}
          {item.rightMeta.kind === 'tag' && (
            <span className="px-2 py-0.5 rounded-md bg-surface-container font-mono text-[11px] text-tertiary shrink-0">
              {item.rightMeta.text}
            </span>
          )}
          {item.rightMeta.kind === 'verified' && (
            <span className="text-success font-bold text-xs flex items-center gap-1 shrink-0">
              <BadgeCheck className="w-[14px] h-[14px]" strokeWidth={2.2} aria-hidden="true" />
              <span>{item.rightMeta.text}</span>
            </span>
          )}
        </div>

        <div
          className={cn(
            'flex justify-between gap-3',
            item.answerStyle === 'accent-metric' ? 'items-baseline' : 'items-center'
          )}
        >
          <div className="min-w-0">
            {item.subLabel && (
              <span className="font-body-sm text-body-sm text-on-surface-variant block">
                {item.subLabel}
              </span>
            )}
            <p className="font-headline-sm text-headline-sm text-on-surface font-bold">
              {item.question}
            </p>
          </div>

          {item.answerStyle === 'success-check' && (
            <div className="px-3 py-1.5 rounded-lg bg-success-container text-success font-metric-num text-metric-num font-bold flex items-center gap-1 shrink-0">
              <span>{item.answer}</span>
              <CheckCircle2 className="w-[18px] h-[18px]" strokeWidth={2.2} aria-hidden="true" />
            </div>
          )}
          {item.answerStyle === 'success-compact' && (
            <div className="px-3 py-1 rounded-lg bg-success-container text-success font-title-lg text-title-lg font-bold shrink-0">
              {item.answer}
            </div>
          )}
          {item.answerStyle === 'neutral-metric' && (
            <span className="px-3 py-1 rounded-lg bg-surface-container-high text-on-surface font-metric-num text-metric-num font-bold shrink-0">
              {item.answer}
            </span>
          )}
          {item.answerStyle === 'accent-metric' && (
            <p className="font-metric-num text-metric-num text-primary-container font-bold shrink-0">
              {item.answer}
            </p>
          )}
        </div>

        {item.formulaNote && (
          <p className="font-body-sm text-body-sm text-on-surface-variant font-mono mt-1">
            {item.formulaNote}
          </p>
        )}
      </article>
    );
  }

  if (item.variant === 'qa-formula') {
    return (
      <article className="p-4 rounded-xl bg-surface-container-lowest shadow-xs hover:shadow-sm transition-all duration-200">
        <div className="flex items-center justify-between gap-2 mb-2">
          {cardBadge}
          <span className="px-2 py-0.5 rounded bg-primary-fixed text-primary font-label-md text-[11px] font-semibold shrink-0">
            {item.rightBadge}
          </span>
        </div>
        <p className="font-title-lg text-title-lg text-on-surface mb-1.5 font-semibold">
          {item.question}
        </p>
        <div className="flex flex-wrap items-center justify-between gap-2 text-on-surface-variant font-body-sm text-body-sm">
          <span className="font-mono text-tertiary">{item.formula}</span>
          <span className="font-semibold text-primary">{item.resultText}</span>
        </div>
      </article>
    );
  }

  if (item.variant === 'progress') {
    return (
      <article className="p-4 rounded-xl bg-surface-container-lowest shadow-xs hover:shadow-sm transition-all duration-200">
        <div className="flex items-center justify-between gap-2 mb-1.5">
          {cardBadge}
          <span className="font-label-md text-label-md text-success font-bold shrink-0">
            {item.rightMetric}
          </span>
        </div>
        <p className="font-body-md text-body-md text-on-surface font-medium">{item.title}</p>
        <div
          className="w-full bg-surface-container-high rounded-full h-1.5 mt-2.5 overflow-hidden"
          role="progressbar"
          aria-valuenow={item.progressPercent}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={`${item.badgeText} accuracy ${item.progressPercent}%`}
        >
          <div
            className="bg-primary-container h-full rounded-full"
            style={{ width: `${item.progressPercent}%` }}
          />
        </div>
      </article>
    );
  }

  if (item.variant === 'bodmas-grid') {
    return (
      <article className="p-4 rounded-xl bg-surface-container-lowest shadow-xs hover:shadow-sm transition-all duration-200">
        <div className="flex items-center justify-between gap-2 mb-2">
          {cardBadge}
          <span className="text-tertiary font-label-md text-label-md shrink-0">
            {item.rightLabel}
          </span>
        </div>
        <div className="grid grid-cols-2 gap-2 text-center">
          {item.cells.map((cell) => (
            <div key={cell.expression} className="p-2 rounded-lg bg-surface-container">
              <div className="text-on-surface-variant text-[11px] font-label-md">
                {cell.expression}
              </div>
              <div className="font-bold text-on-surface text-base">{cell.result}</div>
            </div>
          ))}
        </div>
      </article>
    );
  }

  return (
    <article className="p-4 rounded-xl bg-surface-container-lowest shadow-xs hover:shadow-sm transition-all duration-200">
      <div className="flex items-center justify-between gap-2 mb-1.5">
        {cardBadge}
        {item.rightMeta.kind === 'label' && item.rightMeta.text && (
          <span className="font-label-md text-label-md text-primary font-semibold shrink-0">
            {item.rightMeta.text}
          </span>
        )}
        {item.rightMeta.kind === 'tag' && item.rightMeta.text && (
          <span className="px-2 py-0.5 rounded bg-surface-container font-label-md text-[11px] text-tertiary shrink-0">
            {item.rightMeta.text}
          </span>
        )}
        {item.rightMeta.kind === 'insights-icon' && (
          <TrendingUp
            className="w-[18px] h-[18px] text-primary-container shrink-0"
            strokeWidth={2}
            aria-hidden="true"
          />
        )}
      </div>
      <p className="font-title-lg text-title-lg text-on-surface font-semibold">{item.title}</p>
      {item.subtitle && (
        <p className="font-body-sm text-body-sm text-on-surface-variant mt-0.5">{item.subtitle}</p>
      )}
      {item.bulletItems && (
        <div className="flex flex-wrap items-center gap-3 mt-1 text-on-surface-variant font-body-sm text-body-sm">
          {item.bulletItems.map((bullet) => (
            <span key={bullet}>• {bullet}</span>
          ))}
        </div>
      )}
    </article>
  );
}

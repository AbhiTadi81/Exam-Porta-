import { motion } from 'framer-motion';
import { MousePointerClick, Pause, Play } from 'lucide-react';
import { showcaseContainerVariants } from '@/features/landing/animations/heroAnimations';
import { ShowcaseCard } from '@/features/landing/components/ShowcaseCard';
import { SHOWCASE_ITEMS } from '@/features/landing/data/showcaseItems';
import { useShowcaseTicker } from '@/features/landing/hooks/useShowcaseTicker';
import { cn } from '@/utils/cn';

export function ShowcaseTicker() {
  const { isManuallyPaused, isPaused, toggleManualPause } = useShowcaseTicker();

  return (
    <motion.div
      variants={showcaseContainerVariants}
      initial="hidden"
      animate="visible"
      className="lg:col-span-5 h-[520px] sm:h-[580px] lg:h-[620px] rounded-3xl bg-surface-container-low shadow-sm flex flex-col overflow-hidden relative"
    >
      {/* Showcase Header */}
      <div className="px-4 sm:px-5 py-3.5 bg-surface-container-lowest flex flex-wrap items-center justify-between gap-2 z-20 shrink-0">
        <div className="flex items-center gap-2">
          <span className="relative flex h-2.5 w-2.5 shrink-0" aria-hidden="true">
            {!isPaused && (
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
            )}
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-success" />
          </span>
          <span className="font-label-md text-label-md text-on-surface font-semibold tracking-tight">
            Live Interactive Showcase
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-label-md font-semibold bg-primary-fixed text-primary">
            Speed Math
          </span>
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-label-md font-semibold bg-surface-container text-tertiary">
            SSC CGL
          </span>
        </div>
      </div>

      {/* Vertically Scrolling Showcase Window */}
      <div
        className="flex-1 w-full overflow-hidden mask-edge-fade relative p-3.5 sm:p-4"
        aria-label="Live Speed Math and SSC CGL feature showcase"
      >
        <div
          className="animate-marquee-vertical flex flex-col"
          data-paused={isPaused ? 'true' : 'false'}
        >
          <div className="flex flex-col gap-3.5 pb-3.5">
            {SHOWCASE_ITEMS.map((item) => (
              <ShowcaseCard key={item.id} item={item} />
            ))}
          </div>

          <div className="flex flex-col gap-3.5 pb-3.5" aria-hidden="true">
            {SHOWCASE_ITEMS.map((item) => (
              <ShowcaseCard key={`${item.id}-clone`} item={item} />
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Interactive Control Bar */}
      <div className="px-4 sm:px-5 py-2.5 bg-surface-container-lowest flex items-center justify-between gap-2 z-20 shrink-0">
        <button
          type="button"
          onClick={toggleManualPause}
          aria-pressed={isManuallyPaused}
          className="flex items-center gap-1.5 text-left text-on-surface-variant hover:text-on-surface font-label-md text-[11px] transition-colors cursor-pointer rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container"
        >
          {isManuallyPaused ? (
            <Play className="w-[14px] h-[14px] text-primary shrink-0" aria-hidden="true" />
          ) : (
            <Pause
              className="w-[14px] h-[14px] text-primary shrink-0 hidden sm:inline"
              aria-hidden="true"
            />
          )}
          <MousePointerClick
            className={cn(
              'w-[15px] h-[15px] text-primary shrink-0',
              isManuallyPaused ? 'hidden' : 'sm:hidden'
            )}
            aria-hidden="true"
          />
          <span>
            {isManuallyPaused
              ? 'Showcase paused • Click to resume'
              : 'Hover on card to pause & examine solution'}
          </span>
        </button>

        <span className="font-label-md text-[11px] text-primary font-medium tracking-tight shrink-0 hidden sm:inline">
          Adaptive Testing Engine
        </span>
      </div>
    </motion.div>
  );
}

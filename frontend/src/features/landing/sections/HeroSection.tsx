import { motion } from 'framer-motion';
import { ArrowRight, BookOpen, Calculator, Star, Zap } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { ROUTES } from '@/constants/routes';
import { heroItemVariants, heroStaggerContainer } from '@/features/landing/animations/heroAnimations';
import { ShowcaseTicker } from '@/features/landing/components/ShowcaseTicker';
import { LANDING_HERO_CONTENT } from '@/features/landing/data/landingContent';
import { cn } from '@/utils/cn';

export function HeroSection() {
  const navigate = useNavigate();

  return (
    <section className="w-full max-w-7xl mx-auto px-gutter-sm sm:px-gutter-lg py-6 sm:py-space-xl lg:py-12">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
        {/* LEFT COLUMN: Main Tagline Area, Supporting Narrative & Call-To-Action */}
        <motion.div
          variants={heroStaggerContainer}
          initial="hidden"
          animate="visible"
          className="lg:col-span-7 flex flex-col justify-center"
        >
          {/* Container 1: Main Headline Container */}
          <motion.div
            variants={heroItemVariants}
            className="rounded-2xl p-6 sm:p-9 bg-surface-container-low shadow-sm transition-all duration-300"
          >
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-primary-fixed text-primary font-label-md text-label-md mb-6 shadow-sm">
              <Zap className="w-[17px] h-[17px] text-primary shrink-0" strokeWidth={2.2} aria-hidden="true" />
              <span className="tracking-wide uppercase font-semibold">
                {LANDING_HERO_CONTENT.badgeText}
              </span>
            </div>

            <h1 className="font-display text-display-mobile sm:text-display text-on-surface tracking-tight leading-[1.14] font-bold">
              Calculate <span className="text-primary-container">Faster</span>.
              <br />
              Prepare <span className="text-primary-container">Smarter</span>.
              <br />
              Achieve More.
            </h1>

            <div className="mt-5 flex items-center gap-3">
              <span className="h-1.5 w-12 rounded-full bg-primary-container inline-block shrink-0" />
              <span className="font-label-md text-label-md text-on-surface-variant uppercase tracking-wider">
                {LANDING_HERO_CONTENT.accentLabel}
              </span>
            </div>
          </motion.div>

          {/* Container 2: Supporting Tagline Container */}
          <motion.div
            variants={heroItemVariants}
            className="rounded-2xl p-5 sm:p-7 mt-5 bg-surface-container-low shadow-sm"
          >
            <p className="font-body-lg text-base sm:text-body-lg text-tertiary leading-relaxed font-normal">
              {LANDING_HERO_CONTENT.supportingText}
            </p>

            <div className="flex flex-wrap items-center gap-2.5 mt-5 pt-4">
              {LANDING_HERO_CONTENT.domainChips.map((chip) => (
                <div
                  key={chip.id}
                  className={cn(
                    'inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-container-lowest font-label-md text-label-md shadow-xs',
                    chip.tone === 'primary' ? 'text-primary' : 'text-tertiary'
                  )}
                >
                  {chip.icon === 'calculate' ? (
                    <Calculator className="w-[15px] h-[15px] shrink-0" strokeWidth={2} aria-hidden="true" />
                  ) : (
                    <BookOpen className="w-[15px] h-[15px] shrink-0" strokeWidth={2} aria-hidden="true" />
                  )}
                  <span>{chip.label}</span>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Container 3: Interactive Buttons & Social Proof */}
          <motion.div variants={heroItemVariants} className="mt-7 flex flex-col gap-4">
            <div className="flex flex-wrap items-center gap-4">
              <Button variant="secondary" onClick={() => navigate(ROUTES.LOGIN)}>
                {LANDING_HERO_CONTENT.actions.loginLabel}
              </Button>
              <Button variant="primary" onClick={() => navigate(ROUTES.SIGNUP)}>
                <span>{LANDING_HERO_CONTENT.actions.signUpLabel}</span>
                <ArrowRight className="w-[18px] h-[18px]" strokeWidth={2.2} aria-hidden="true" />
              </Button>
            </div>

            <div className="flex items-center gap-2 text-on-surface-variant font-body-sm text-body-sm pt-1">
              <div className="flex items-center text-primary-container shrink-0">
                <Star
                  className="w-[18px] h-[18px] fill-primary-container text-primary-container"
                  aria-hidden="true"
                />
              </div>
              <span>
                <strong className="font-semibold text-on-surface">
                  {LANDING_HERO_CONTENT.socialProof.highlight}
                </strong>{' '}
                {LANDING_HERO_CONTENT.socialProof.description}
              </span>
            </div>
          </motion.div>
        </motion.div>

        {/* RIGHT COLUMN: Interactive Live Showcase Scrolling Ticker */}
        <ShowcaseTicker />
      </div>
    </section>
  );
}

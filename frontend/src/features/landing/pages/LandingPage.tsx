import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { SECTION_IDS } from '@/constants/routes';
import { ContactSection } from '@/features/landing/sections/ContactSection';
import { HeroSection } from '@/features/landing/sections/HeroSection';

export function LandingPage() {
  const location = useLocation();

  useEffect(() => {
    if (location.hash === `#${SECTION_IDS.CONTACT}`) {
      const element = document.getElementById(SECTION_IDS.CONTACT);
      if (element) {
        const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        element.scrollIntoView({
          behavior: reducedMotion ? 'auto' : 'smooth',
          block: 'start',
        });
      }
    }
  }, [location.hash]);

  return (
    <div className="flex flex-col w-full">
      <HeroSection />
      <ContactSection />
    </div>
  );
}

import { useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ROUTES } from '@/constants/routes';

function getScrollBehavior(): ScrollBehavior {
  if (typeof window === 'undefined') {
    return 'auto';
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
}

export function useScrollToSection() {
  const location = useLocation();
  const navigate = useNavigate();

  const scrollToTop = useCallback(() => {
    const behavior = getScrollBehavior();
    if (location.pathname !== ROUTES.HOME || location.hash) {
      navigate(ROUTES.HOME);
    }
    window.scrollTo({ top: 0, behavior });
  }, [location.hash, location.pathname, navigate]);

  const scrollToSection = useCallback(
    (sectionId: string) => {
      const behavior = getScrollBehavior();
      const targetHash = `#${sectionId}`;

      if (location.pathname !== ROUTES.HOME) {
        navigate(`${ROUTES.HOME}${targetHash}`);
        return;
      }

      if (location.hash !== targetHash) {
        navigate(`${ROUTES.HOME}${targetHash}`, { replace: true });
      }

      const element = document.getElementById(sectionId);
      if (element) {
        element.scrollIntoView({ behavior, block: 'start' });
      }
    },
    [location.hash, location.pathname, navigate]
  );

  return { scrollToTop, scrollToSection };
}

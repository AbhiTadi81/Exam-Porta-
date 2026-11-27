import type { ReactNode } from 'react';
import { Flame, UserCircle2, Zap } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ROUTES } from '@/constants/routes';
import { useSpeedMathHistory } from '@/features/speed-math/hooks/useSpeedMathHistory';
import { cn } from '@/utils/cn';

interface SpeedMathShellProps {
  children: ReactNode;
}

type SpeedMathTab = 'home' | 'math' | 'memory' | 'learn' | 'profile';

const DESKTOP_ACTIVE = 'bg-surface-container-low text-primary font-bold shadow-sm';
const DESKTOP_INACTIVE =
  'text-on-surface-variant hover:text-on-surface hover:bg-surface-container';

const MOBILE_ACTIVE = 'bg-surface-container-low text-primary font-bold';
const MOBILE_INACTIVE = 'text-on-surface-variant';

export function SpeedMathShell({ children }: SpeedMathShellProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const { aggregate } = useSpeedMathHistory();

  const resolveActiveTab = (): SpeedMathTab => {
    const path = location.pathname;
    if (path.startsWith('/speed-math/profile')) return 'profile';
    if (path.startsWith('/speed-math/memory')) return 'memory';
    if (
      path.startsWith('/speed-math/configure') ||
      path.startsWith('/speed-math/session') ||
      path.startsWith('/speed-math/results')
    ) {
      return 'math';
    }
    if (location.hash === '#math-modules') return 'math';
    if (location.hash === '#memory-booster') return 'memory';
    if (location.hash === '#learn-reference') return 'learn';
    return 'home';
  };

  const activeTab = resolveActiveTab();

  const handleTabNavigation = (tab: SpeedMathTab) => {
    if (tab === 'home') {
      navigate(ROUTES.SPEED_MATH);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (tab === 'profile') {
      navigate('/speed-math/profile');
      return;
    }

    const sectionId =
      tab === 'math'
        ? 'math-modules'
        : tab === 'memory'
          ? 'memory-booster'
          : 'learn-reference';

    if (location.pathname !== ROUTES.SPEED_MATH) {
      navigate(`${ROUTES.SPEED_MATH}#${sectionId}`);
      return;
    }

    navigate(`${ROUTES.SPEED_MATH}#${sectionId}`, { replace: true });
    document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const navItems: readonly { id: SpeedMathTab; label: string }[] = [
    { id: 'home', label: 'Home' },
    { id: 'math', label: 'Math' },
    { id: 'memory', label: 'Memory' },
    { id: 'learn', label: 'Learn' },
    { id: 'profile', label: 'Profile' },
  ];

  const streakDays = aggregate.currentStreakDays;
  const streakLabel = `${streakDays} ${streakDays === 1 ? 'Day' : 'Days'}`;

  return (
    <div className="min-h-screen flex flex-col bg-surface font-body-md text-on-surface antialiased overflow-x-clip">
      <header className="fixed top-0 w-full z-50 bg-surface-container-lowest border-b border-outline-variant">
        <div className="h-16 max-w-7xl mx-auto px-gutter sm:px-gutter-lg flex items-center justify-between gap-2">
          <div className="flex items-center gap-space-sm shrink-0">
            <Link
              to={ROUTES.HOME}
              title="Back to Exam Portal"
              className="w-9 h-9 rounded-xl bg-surface-container-low flex items-center justify-center hover:bg-primary-fixed transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container"
            >
              <Zap className="w-5 h-5 text-primary" strokeWidth={2.2} aria-hidden="true" />
            </Link>
            <div className="flex items-baseline gap-space-xs">
              <Link
                to={ROUTES.HOME}
                className="font-title-lg text-title-lg text-on-surface tracking-tight font-semibold hover:text-primary transition-colors rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container"
              >
                Exam Portal
              </Link>
              <span className="text-outline-variant font-label-md" aria-hidden="true">
                •
              </span>
              <Link
                to={ROUTES.SPEED_MATH}
                className="font-label-lg text-label-lg text-primary tracking-tight font-bold hover:text-secondary transition-colors rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container"
              >
                Speed Math
              </Link>
            </div>
          </div>

          <nav aria-label="Speed Math navigation" className="hidden md:flex items-center gap-space-xs">
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-current={isActive ? 'page' : undefined}
                  onClick={() => handleTabNavigation(item.id)}
                  className={cn(
                    'px-space-md py-space-sm rounded-xl font-label-lg text-label-lg transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container',
                    isActive ? DESKTOP_ACTIVE : DESKTOP_INACTIVE
                  )}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-space-sm sm:gap-space-md shrink-0">
            <button
              type="button"
              onClick={() => navigate('/speed-math/profile')}
              title="View active practice streak & history"
              className="flex items-center gap-space-xs px-3 sm:px-space-md py-1 rounded-full bg-surface-container-low text-primary font-label-md text-label-md border border-outline-variant hover:bg-primary-fixed/60 transition-colors cursor-pointer"
            >
              <Flame className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
              <span className="font-bold whitespace-nowrap">{streakLabel}</span>
            </button>

            <Link
              to="/speed-math/profile"
              aria-label="Speed Math profile and history"
              className="w-9 h-9 rounded-full bg-surface-container-high border border-outline-variant flex items-center justify-center hover:ring-2 hover:ring-primary/20 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container"
            >
              <UserCircle2 className="w-5 h-5 text-on-surface-variant" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </header>

      <main className="w-full pt-16 pb-20 md:pb-0 bg-surface flex-1 min-h-[calc(100vh-140px)]">
        <div className="flex flex-col w-full">{children}</div>
      </main>

      {/* Mobile Floating Pill Navigation Bar (Exact Stitch Design) */}
      <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 md:hidden w-[calc(100%-2rem)] max-w-sm">
        <nav
          aria-label="Mobile Speed Math navigation"
          className="bg-surface-container-lowest/95 backdrop-blur-md border border-outline-variant shadow-lg rounded-full px-space-xs py-1.5 flex items-center justify-around"
        >
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-current={isActive ? 'page' : undefined}
                onClick={() => handleTabNavigation(item.id)}
                className={cn(
                  'flex-1 py-space-sm text-center rounded-full font-label-md text-label-md transition-colors cursor-pointer',
                  isActive ? MOBILE_ACTIVE : MOBILE_INACTIVE
                )}
              >
                {item.label}
              </button>
            );
          })}
        </nav>
      </div>

      <footer className="w-full bg-surface-container-low border-t border-outline-variant py-space-xl">
        <div className="max-w-7xl mx-auto px-gutter-lg flex flex-col sm:flex-row items-center justify-between gap-space-md text-on-surface-variant font-body-sm text-body-sm">
          <div>© 2024 Exam Portal • Speed Math. High cognitive agility &amp; mental arithmetic.</div>
          <div className="flex items-center gap-space-lg">
            <button
              type="button"
              onClick={() => handleTabNavigation('math')}
              className="text-on-surface-variant hover:text-on-surface transition-colors cursor-pointer"
            >
              Daily Drills
            </button>
            <span className="text-outline-variant" aria-hidden="true">
              •
            </span>
            <button
              type="button"
              onClick={() => handleTabNavigation('memory')}
              className="text-on-surface-variant hover:text-on-surface transition-colors cursor-pointer"
            >
              Memory Palace
            </button>
            <span className="text-outline-variant" aria-hidden="true">
              •
            </span>
            <button
              type="button"
              onClick={() => handleTabNavigation('profile')}
              className="text-on-surface-variant hover:text-on-surface transition-colors cursor-pointer"
            >
              Analytics
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}

import { useEffect, useState } from 'react';
import { Menu, User, X } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { BrandLogo } from '@/components/common/BrandLogo';
import { PRIMARY_NAV_ITEMS, type NavItem } from '@/constants/navigation';
import { ROUTES, SECTION_IDS } from '@/constants/routes';
import { useScrollToSection } from '@/hooks/useScrollToSection';
import { cn } from '@/utils/cn';

const NAV_ACTIVE_CLASSES = 'bg-surface-container-low text-primary-container';
const NAV_INACTIVE_CLASSES =
  'text-on-surface-variant hover:text-on-surface hover:bg-surface-container';

export function Navbar() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { scrollToTop, scrollToSection } = useScrollToSection();

  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [location.pathname, location.hash]);

  useEffect(() => {
    if (!isMobileMenuOpen) {
      return;
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isMobileMenuOpen]);

  const isItemActive = (item: NavItem): boolean => {
    if (item.id === 'home') {
      return location.pathname === ROUTES.HOME && location.hash !== `#${SECTION_IDS.CONTACT}`;
    }
    if (item.id === 'contact') {
      return location.pathname === ROUTES.HOME && location.hash === `#${SECTION_IDS.CONTACT}`;
    }
    return location.pathname === item.to;
  };

  const handleNavClick = (event: React.MouseEvent<HTMLAnchorElement>, item: NavItem) => {
    if (item.id === 'home') {
      event.preventDefault();
      scrollToTop();
      setIsMobileMenuOpen(false);
      return;
    }
    if (item.id === 'contact') {
      event.preventDefault();
      scrollToSection(SECTION_IDS.CONTACT);
      setIsMobileMenuOpen(false);
    }
  };

  return (
    <header className="fixed top-0 w-full z-50 bg-surface-container-lowest border-b border-outline-variant">
      <div className="h-16 max-w-7xl mx-auto px-gutter-sm sm:px-gutter-lg flex items-center justify-between gap-2">
        <BrandLogo onNavigateHome={scrollToTop} />

        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-space-sm"
        >
          {PRIMARY_NAV_ITEMS.map((item) => {
            const active = isItemActive(item);
            return (
              <Link
                key={item.id}
                to={item.to}
                data-path={item.id}
                aria-current={active ? 'page' : undefined}
                onClick={(event) => handleNavClick(event, item)}
                className={cn(
                  'px-space-md py-space-sm rounded-xl font-label-lg text-label-lg transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container focus-visible:ring-offset-1',
                  active ? NAV_ACTIVE_CLASSES : NAV_INACTIVE_CLASSES
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            aria-label="Account login"
            onClick={() => navigate(ROUTES.LOGIN)}
            className="w-8 h-8 rounded-full bg-primary hover:bg-secondary flex items-center justify-center text-on-primary transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container focus-visible:ring-offset-2"
          >
            <User className="w-[18px] h-[18px]" strokeWidth={2} aria-hidden="true" />
          </button>

          <button
            type="button"
            aria-label={isMobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={isMobileMenuOpen}
            aria-controls="mobile-primary-navigation"
            onClick={() => setIsMobileMenuOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-9 h-9 rounded-xl text-on-surface-variant hover:text-on-surface hover:bg-surface-container transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container"
          >
            {isMobileMenuOpen ? (
              <X className="w-5 h-5" strokeWidth={2} aria-hidden="true" />
            ) : (
              <Menu className="w-5 h-5" strokeWidth={2} aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {isMobileMenuOpen && (
        <nav
          id="mobile-primary-navigation"
          aria-label="Mobile navigation"
          className="md:hidden border-t border-outline-variant bg-surface-container-lowest px-gutter-sm py-3 flex flex-col gap-1 shadow-sm"
        >
          {PRIMARY_NAV_ITEMS.map((item) => {
            const active = isItemActive(item);
            return (
              <Link
                key={item.id}
                to={item.to}
                data-path={item.id}
                aria-current={active ? 'page' : undefined}
                onClick={(event) => handleNavClick(event, item)}
                className={cn(
                  'px-space-md py-2.5 rounded-xl font-label-lg text-label-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container',
                  active ? NAV_ACTIVE_CLASSES : NAV_INACTIVE_CLASSES
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      )}
    </header>
  );
}

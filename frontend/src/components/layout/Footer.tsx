import { Link } from 'react-router-dom';
import { ROUTES, SECTION_IDS } from '@/constants/routes';
import { useScrollToSection } from '@/hooks/useScrollToSection';

export function Footer() {
  const { scrollToSection } = useScrollToSection();

  return (
    <footer className="w-full bg-surface-container-low border-t border-outline-variant py-space-xl">
      <div className="max-w-7xl mx-auto px-gutter-sm sm:px-gutter-lg flex flex-col sm:flex-row items-center justify-between gap-space-md text-on-surface-variant font-body-sm text-body-sm">
        <div>© 2024 Exam Portal. Calibrated academic precision.</div>
        <div className="flex items-center gap-space-lg">
          <Link
            to={ROUTES.CONTACT}
            data-path="contact"
            onClick={(event) => {
              event.preventDefault();
              scrollToSection(SECTION_IDS.CONTACT);
            }}
            className="text-on-surface-variant hover:text-on-surface transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container rounded"
          >
            Contact Desk
          </Link>
          <span className="text-outline-variant" aria-hidden="true">
            •
          </span>
          <Link
            to={ROUTES.EXAM}
            data-path="exam"
            className="text-on-surface-variant hover:text-on-surface transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container rounded"
          >
            SSC Drills
          </Link>
        </div>
      </div>
    </footer>
  );
}

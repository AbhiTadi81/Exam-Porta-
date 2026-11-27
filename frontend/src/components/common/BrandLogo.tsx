import { GraduationCap } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ROUTES } from '@/constants/routes';

interface BrandLogoProps {
  onNavigateHome?: () => void;
}

export function BrandLogo({ onNavigateHome }: BrandLogoProps) {
  return (
    <Link
      to={ROUTES.HOME}
      onClick={(event) => {
        if (onNavigateHome) {
          event.preventDefault();
          onNavigateHome();
        }
      }}
      className="flex items-center gap-space-sm group shrink-0 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container focus-visible:ring-offset-2"
      data-path="home"
    >
      <div className="w-9 h-9 rounded-xl bg-surface-container-low flex items-center justify-center transition-colors group-hover:bg-primary-fixed">
        <GraduationCap className="w-5 h-5 text-primary" strokeWidth={2} aria-hidden="true" />
      </div>
      <span className="font-title-lg text-title-lg text-on-surface tracking-tight">
        Exam Portal
      </span>
    </Link>
  );
}

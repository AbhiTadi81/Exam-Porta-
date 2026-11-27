import { ROUTES } from '@/constants/routes';

export interface NavItem {
  id: 'home' | 'contact' | 'speed-math' | 'exam';
  label: string;
  to: string;
}

export const PRIMARY_NAV_ITEMS: readonly NavItem[] = [
  { id: 'home', label: 'Home', to: ROUTES.HOME },
  { id: 'contact', label: 'Contact', to: ROUTES.CONTACT },
  { id: 'speed-math', label: 'Speed Math', to: ROUTES.SPEED_MATH },
  { id: 'exam', label: 'Exam', to: ROUTES.EXAM },
] as const;

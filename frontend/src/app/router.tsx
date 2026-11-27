import { useEffect } from 'react';
import { createBrowserRouter, Navigate, Outlet, useLocation } from 'react-router-dom';
import { MainLayout } from '@/components/layout/MainLayout';
import { ROUTES } from '@/constants/routes';
import { AuthPlaceholderPage } from '@/features/landing/pages/AuthPlaceholderPage';
import { LandingPage } from '@/features/landing/pages/LandingPage';
import { ModulePlaceholderPage } from '@/features/landing/pages/ModulePlaceholderPage';
import { SpeedMathShell } from '@/features/speed-math/components/SpeedMathShell';
import { ActivePracticePage } from '@/features/speed-math/pages/ActivePracticePage';
import { MemoryBoosterPage } from '@/features/speed-math/pages/MemoryBoosterPage';
import { PracticeConfigPage } from '@/features/speed-math/pages/PracticeConfigPage';
import { ProfileHistoryPage } from '@/features/speed-math/pages/ProfileHistoryPage';
import { ResultsPage } from '@/features/speed-math/pages/ResultsPage';
import { SpeedMathDashboardPage } from '@/features/speed-math/pages/SpeedMathDashboardPage';

function MainRootLayout() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (!hash) {
      window.scrollTo(0, 0);
    }
  }, [pathname, hash]);

  return (
    <MainLayout>
      <Outlet />
    </MainLayout>
  );
}

function SpeedMathRootLayout() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (!hash) {
      window.scrollTo(0, 0);
    }
  }, [pathname, hash]);

  return (
    <SpeedMathShell>
      <Outlet />
    </SpeedMathShell>
  );
}

export const router = createBrowserRouter([
  {
    element: <MainRootLayout />,
    children: [
      {
        path: ROUTES.HOME,
        element: <LandingPage />,
      },
      {
        path: ROUTES.EXAM,
        element: <ModulePlaceholderPage module="exam" />,
      },
      {
        path: ROUTES.LOGIN,
        element: <AuthPlaceholderPage mode="login" />,
      },
      {
        path: ROUTES.SIGNUP,
        element: <AuthPlaceholderPage mode="signup" />,
      },
    ],
  },
  {
    path: ROUTES.SPEED_MATH,
    element: <SpeedMathRootLayout />,
    children: [
      {
        index: true,
        element: <SpeedMathDashboardPage />,
      },
      {
        path: 'configure/:moduleId',
        element: <PracticeConfigPage />,
      },
      {
        path: 'session',
        element: <ActivePracticePage />,
      },
      {
        path: 'results/:sessionId',
        element: <ResultsPage />,
      },
      {
        path: 'memory/:gameId',
        element: <MemoryBoosterPage />,
      },
      {
        path: 'profile',
        element: <ProfileHistoryPage />,
      },
    ],
  },
  {
    path: '*',
    element: <Navigate to={ROUTES.HOME} replace />,
  },
]);

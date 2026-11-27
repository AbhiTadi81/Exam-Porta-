import type { ReactNode } from 'react';
import { Footer } from '@/components/layout/Footer';
import { Navbar } from '@/components/navigation/Navbar';

interface MainLayoutProps {
  children: ReactNode;
}

export function MainLayout({ children }: MainLayoutProps) {
  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface overflow-x-clip">
      <Navbar />
      <main className="w-full pt-16 bg-surface flex-1 min-h-[calc(100vh-140px)]">
        {children}
      </main>
      <Footer />
    </div>
  );
}

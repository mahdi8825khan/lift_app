import React from 'react';
import NavigationBar from '@/components/NavigationBar';
import { useIsMobile } from '@/hooks/use-mobile';

interface MainLayoutProps {
  children: React.ReactNode;
}

const MainLayout: React.FC<MainLayoutProps> = ({ children }) => {
  const isMobile = useIsMobile();

  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-gray-50 dark:bg-gray-950">
      {/* Desktop Navigation */}
      {!isMobile && (
        <div className="hidden md:block">
          <NavigationBar />
        </div>
      )}

      {/* Main Content Area */}
      <main className="flex-1 p-4 pb-20 md:pb-4 md:ml-64"> {/* Added pb-20 for mobile to prevent content from being hidden by fixed nav */}
        {children}
      </main>

      {/* Mobile Navigation */}
      {isMobile && (
        <div className="md:hidden">
          <NavigationBar />
        </div>
      )}
    </div>
  );
};

export default MainLayout;
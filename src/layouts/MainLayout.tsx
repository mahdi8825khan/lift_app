import React from 'react';
import NavigationBar from '@/components/NavigationBar';
import Header from '@/components/Header'; // Import the new Header component
import { useIsMobile } from '@/hooks/use-mobile';

interface MainLayoutProps {
  children: React.ReactNode;
}

const MainLayout: React.FC<MainLayoutProps> = ({ children }) => {
  const isMobile = useIsMobile();

  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-gray-50 dark:bg-gray-950">
      {/* Global Header */}
      <Header />

      {/* Desktop Navigation */}
      {!isMobile && (
        <div className="hidden md:block">
          <NavigationBar />
        </div>
      )}

      {/* Main Content Area */}
      {/* Added pt-16 for header height, pb-20 for mobile nav, and ml-64 for desktop nav */}
      <main className="flex-1 pt-16 p-4 pb-20 md:pb-4 md:ml-64">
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
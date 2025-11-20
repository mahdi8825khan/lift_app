import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Home, MessageSquare, User } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

const NavigationBar = () => {
  const location = useLocation();

  const navItems = [
    { name: 'Feed', href: '/', icon: Home },
    { name: 'Chat', href: '/chat', icon: MessageSquare },
    { name: 'Profile', href: '/profile', icon: User },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 shadow-lg md:relative md:w-64 md:h-screen md:border-r md:shadow-none md:flex md:flex-col md:justify-start md:pt-8">
      <div className="flex justify-around py-2 md:flex-col md:space-y-2 md:px-4">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.href;
          return (
            <Button
              key={item.name}
              asChild
              variant="ghost"
              className={cn(
                "flex flex-col items-center justify-center gap-1 text-gray-600 dark:text-gray-300 md:flex-row md:justify-start md:w-full",
                isActive && "text-primary dark:text-primary-foreground bg-gray-100 dark:bg-gray-700 hover:bg-gray-100 dark:hover:bg-gray-700"
              )}
            >
              <Link to={item.href} className="flex flex-col items-center md:flex-row md:gap-2 w-full py-2">
                <Icon className="h-5 w-5" />
                <span className="text-xs md:text-sm">{item.name}</span>
              </Link>
            </Button>
          );
        })}
      </div>
    </nav>
  );
};

export default NavigationBar;
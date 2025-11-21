import React from 'react';
import { Link } from 'react-router-dom';

interface HeaderProps {
  logoSrc?: string;
  appName?: string;
}

const Header: React.FC<HeaderProps> = ({ logoSrc = '/logo.svg', appName = 'LIFT' }) => {
  return (
    <header className="fixed top-0 left-0 right-0 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 p-4 z-40 flex items-center">
      <Link to="/" className="flex items-center gap-2">
        <img src={logoSrc} alt={`${appName} Logo`} className="h-8 w-auto" />
        <span className="text-xl font-bold text-heading-color dark:text-heading-color hidden sm:block">{appName}</span>
      </Link>
    </header>
  );
};

export default Header;
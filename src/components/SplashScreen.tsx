import React from 'react';

interface SplashScreenProps {
  logoSrc?: string;
  appName?: string;
}

const SplashScreen: React.FC<SplashScreenProps> = ({ logoSrc = '/logo.svg', appName = 'LIFT' }) => {
  return (
    <div className="fixed inset-0 flex flex-col items-center justify-center bg-gradient-to-br from-blue-500 to-purple-600 text-white z-50">
      <img src={logoSrc} alt={`${appName} Logo`} className="h-32 w-32 animate-pulse" />
      <h1 className="text-5xl font-extrabold mt-8 tracking-wide">{appName}</h1>
      <p className="text-lg mt-4">Connecting you with support</p>
      <div className="mt-12">
        <div className="w-16 h-16 border-4 border-t-4 border-white border-t-transparent rounded-full animate-spin"></div>
      </div>
    </div>
  );
};

export default SplashScreen;
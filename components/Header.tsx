import React from 'react';
import { BananaIcon } from './icons';
import { ThemeToggle } from './ThemeToggle';

interface HeaderProps {
  theme: 'light' | 'dark';
  onThemeToggle: () => void;
}

export const Header: React.FC<HeaderProps> = ({ theme, onThemeToggle }) => {
  return (
    <header className="bg-banana dark:bg-banana-dark shadow-md w-full sticky top-0 z-10">
      <div className="container mx-auto px-4 py-3 flex items-center justify-between">
        <div className="flex items-center">
          <BananaIcon className="w-8 h-8 text-brown dark:text-yellow-900" />
          <h1 className="ml-3 text-2xl font-bold text-brown dark:text-yellow-900 tracking-tight">
            Banana Booth
          </h1>
        </div>
        <ThemeToggle theme={theme} onToggle={onThemeToggle} />
      </div>
    </header>
  );
};
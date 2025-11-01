import React from 'react';

type GenerationMode = 'cartoon' | 'party' | 'travel';

interface ModeSelectorProps {
  currentMode: GenerationMode;
  onModeChange: (mode: GenerationMode) => void;
  disabled: boolean;
}

const Button: React.FC<{
    isActive: boolean;
    onClick: () => void;
    disabled: boolean;
    children: React.ReactNode;
}> = ({ isActive, onClick, disabled, children }) => {
    const baseClasses = "px-4 py-2 text-sm font-bold rounded-full transition-all duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-offset-2 dark:focus:ring-offset-gray-800 focus:ring-banana-dark";
    const activeClasses = "bg-banana text-brown shadow-md";
    const inactiveClasses = "bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600";
    const disabledClasses = "disabled:opacity-50 disabled:cursor-not-allowed";

    return (
        <button
            onClick={onClick}
            disabled={disabled}
            className={`${baseClasses} ${isActive ? activeClasses : inactiveClasses} ${disabledClasses}`}
        >
            {children}
        </button>
    );
};

export const ModeSelector: React.FC<ModeSelectorProps> = ({ currentMode, onModeChange, disabled }) => {
  return (
    <div className="w-full max-w-md mx-auto my-6 px-4">
       <label className="block text-center text-brown dark:text-yellow-300 font-bold mb-3">
        Generation Mode
      </label>
      <div className="flex items-center justify-center p-1 space-x-2 bg-gray-100 dark:bg-gray-900/50 rounded-full">
        <Button
            isActive={currentMode === 'cartoon'}
            onClick={() => onModeChange('cartoon')}
            disabled={disabled}
        >
            Cartoon Mode
        </Button>
        <Button
            isActive={currentMode === 'party'}
            onClick={() => onModeChange('party')}
            disabled={disabled}
        >
            Party Mode
        </Button>
        <Button
            isActive={currentMode === 'travel'}
            onClick={() => onModeChange('travel')}
            disabled={disabled}
        >
            Travel Mode
        </Button>
      </div>
    </div>
  );
};

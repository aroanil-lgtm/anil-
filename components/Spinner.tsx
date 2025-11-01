
import React from 'react';
import { BananaIcon } from './icons';

export const Spinner: React.FC = () => {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 flex flex-col items-center justify-center z-50">
      <div className="animate-spin text-banana-light">
        <BananaIcon className="w-24 h-24" />
      </div>
      <p className="text-white text-xl font-semibold mt-6 animate-pulse">
        Peeling back the pixels...
      </p>
    </div>
  );
};

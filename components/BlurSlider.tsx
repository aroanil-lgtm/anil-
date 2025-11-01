import React from 'react';

interface BlurSliderProps {
  blurAmount: number;
  onBlurChange: (value: number) => void;
  disabled: boolean;
}

export const BlurSlider: React.FC<BlurSliderProps> = ({ blurAmount, onBlurChange, disabled }) => {
  return (
    <div className="w-full max-w-md mx-auto my-6 px-4">
      <label htmlFor="blur-slider" className="block text-center text-brown dark:text-yellow-300 font-bold mb-3">
        Background Blur
      </label>
      <input
        id="blur-slider"
        type="range"
        min="0"
        max="100"
        value={blurAmount}
        onChange={(e) => onBlurChange(Number(e.target.value))}
        disabled={disabled}
        className="w-full h-3 bg-gray-200 dark:bg-gray-600 rounded-full appearance-none cursor-pointer focus:outline-none focus:ring-2 focus:ring-banana-dark accent-banana"
        aria-label="Background blur intensity slider"
      />
      <div className="flex justify-between text-xs text-gray-600 dark:text-gray-400 mt-2 font-medium">
        <span>No Blur</span>
        <span>Strong Blur</span>
      </div>
    </div>
  );
};

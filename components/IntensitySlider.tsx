import React from 'react';

interface IntensitySliderProps {
  intensity: number;
  onIntensityChange: (value: number) => void;
  disabled: boolean;
}

export const IntensitySlider: React.FC<IntensitySliderProps> = ({ intensity, onIntensityChange, disabled }) => {
  return (
    <div className="w-full max-w-md mx-auto my-6 px-4">
      <label htmlFor="intensity-slider" className="block text-center text-brown dark:text-yellow-300 font-bold mb-3">
        Cartoon Intensity
      </label>
      <input
        id="intensity-slider"
        type="range"
        min="0"
        max="100"
        value={intensity}
        onChange={(e) => onIntensityChange(Number(e.target.value))}
        disabled={disabled}
        className="w-full h-3 bg-gray-200 dark:bg-gray-600 rounded-full appearance-none cursor-pointer focus:outline-none focus:ring-2 focus:ring-banana-dark accent-banana"
        aria-label="Cartoon intensity slider"
      />
      <div className="flex justify-between text-xs text-gray-600 dark:text-gray-400 mt-2 font-medium">
        <span>Slightly Goofy</span>
        <span>Maximum Absurdity</span>
      </div>
    </div>
  );
};
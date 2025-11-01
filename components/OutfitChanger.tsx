import React from 'react';

interface OutfitChangerProps {
  outfitPrompt: string;
  onOutfitChange: (value: string) => void;
  disabled: boolean;
}

export const OutfitChanger: React.FC<OutfitChangerProps> = ({ outfitPrompt, onOutfitChange, disabled }) => {
  return (
    <div className="w-full max-w-md mx-auto my-6 px-4">
      <label htmlFor="outfit-input" className="block text-center text-brown dark:text-yellow-300 font-bold mb-3">
        Change Outfit (Optional)
      </label>
      <input
        id="outfit-input"
        type="text"
        value={outfitPrompt}
        onChange={(e) => onOutfitChange(e.target.value)}
        disabled={disabled}
        placeholder="e.g., a shiny knight's armor"
        className="w-full px-4 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-500 rounded-full shadow-sm focus:outline-none focus:ring-2 focus:ring-banana-dark focus:border-transparent disabled:bg-gray-100 dark:disabled:bg-gray-800 placeholder:text-gray-400 dark:placeholder:text-gray-400"
        aria-label="Outfit description"
      />
       <p className="text-center text-xs text-gray-500 dark:text-gray-400 mt-2">
        Describe a new outfit for the person in the photo.
      </p>
    </div>
  );
};
import React, { useRef } from 'react';
import { UploadIcon, SparklesIcon, TrashIcon, DownloadIcon, UndoIcon, RedoIcon } from './icons';

interface ActionFooterProps {
  onImageUpload: (file: File) => void;
  onGenerate: () => void;
  onReset: () => void;
  onDownloadComparison: () => void;
  onUndo: () => void;
  onRedo: () => void;
  hasImage: boolean;
  hasGeneratedImage: boolean;
  isLoading: boolean;
  canUndo: boolean;
  canRedo: boolean;
}

export const ActionFooter: React.FC<ActionFooterProps> = ({
  onImageUpload,
  onGenerate,
  onReset,
  onDownloadComparison,
  onUndo,
  onRedo,
  hasImage,
  hasGeneratedImage,
  isLoading,
  canUndo,
  canRedo,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      onImageUpload(event.target.files[0]);
    }
  };

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };
  
  const secondaryButtonClasses = "flex items-center justify-center px-5 py-3 bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-200 font-bold rounded-full shadow-lg transform hover:scale-105 transition-all duration-200 ease-in-out disabled:opacity-50 disabled:cursor-not-allowed";

  return (
    <footer className="fixed bottom-0 left-0 right-0 bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm border-t border-gray-200 dark:border-gray-700 p-4 z-20">
      <div className="container mx-auto flex items-center justify-center flex-wrap gap-2 md:gap-4">
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          className="hidden"
          accept="image/*"
          disabled={isLoading}
        />
        {!hasImage ? (
          <button
            onClick={handleUploadClick}
            disabled={isLoading}
            className="flex items-center justify-center w-full max-w-xs px-6 py-3 bg-banana hover:bg-banana-dark text-brown font-bold rounded-full shadow-lg transform hover:scale-105 transition-all duration-200 ease-in-out disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <UploadIcon className="w-6 h-6 mr-2" />
            Upload a Photo
          </button>
        ) : (
          <>
            <button
              onClick={onReset}
              disabled={isLoading}
              className={secondaryButtonClasses}
            >
              <TrashIcon className="w-6 h-6 mr-2" />
              Start Over
            </button>
            {hasGeneratedImage && (
               <>
                <button
                  onClick={onUndo}
                  disabled={!canUndo || isLoading}
                  className={secondaryButtonClasses}
                  aria-label="Undo last generation"
                  title="Undo"
                >
                  <UndoIcon className="w-6 h-6" />
                </button>
                <button
                  onClick={onRedo}
                  disabled={!canRedo || isLoading}
                  className={secondaryButtonClasses}
                  aria-label="Redo last generation"
                  title="Redo"
                >
                  <RedoIcon className="w-6 h-6" />
                </button>
                <button
                  onClick={onDownloadComparison}
                  disabled={isLoading}
                  className={secondaryButtonClasses}
                >
                  <DownloadIcon className="w-6 h-6 mr-2" />
                  Download
                </button>
              </>
            )}
            <button
              onClick={onGenerate}
              disabled={isLoading}
              className="flex items-center justify-center px-6 py-3 bg-banana hover:bg-banana-dark text-brown font-bold rounded-full shadow-lg transform hover:scale-105 transition-all duration-200 ease-in-out disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <SparklesIcon className="w-6 h-6 mr-2" />
              {isLoading ? 'Going Bananas...' : (hasGeneratedImage ? 'Regenerate' : 'Banana-fy!')}
            </button>
          </>
        )}
      </div>
    </footer>
  );
};
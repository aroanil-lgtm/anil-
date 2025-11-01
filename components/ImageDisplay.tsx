import React from 'react';
import { DownloadIcon, CropIcon } from './icons';

interface ImageDisplayProps {
  title: string;
  imageUrl: string;
  downloadable?: boolean;
  downloadFilename?: string;
  onCrop?: () => void;
}

export const ImageDisplay: React.FC<ImageDisplayProps> = ({ title, imageUrl, downloadable = false, downloadFilename = 'image.png', onCrop }) => {
  return (
    <div className="relative bg-white dark:bg-gray-700 rounded-xl shadow-lg p-4 transition-all duration-300 ease-in-out transform hover:scale-105">
      <h3 className="text-lg font-bold text-center text-gray-700 dark:text-gray-200 mb-3">{title}</h3>
      <div className="aspect-w-1 aspect-h-1 w-full overflow-hidden rounded-lg">
        <img
          src={imageUrl}
          alt={title}
          className="w-full h-full object-contain"
        />
      </div>
      <div className="absolute top-2 right-2 flex flex-col gap-2">
        {onCrop && (
          <button
            onClick={onCrop}
            className="p-2 bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm rounded-full text-gray-700 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors duration-200"
            aria-label="Crop image"
            title="Crop Image"
          >
            <CropIcon className="w-6 h-6" />
          </button>
        )}
        {downloadable && (
          <a
            href={imageUrl}
            download={downloadFilename}
            className="p-2 bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm rounded-full text-gray-700 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors duration-200"
            aria-label="Download image"
            title="Download Image"
          >
            <DownloadIcon className="w-6 h-6" />
          </a>
        )}
      </div>
    </div>
  );
};
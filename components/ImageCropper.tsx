import React, { useState, useCallback } from 'react';
import Cropper from 'react-easy-crop';
import { getCroppedImg } from '../utils/imageUtils';

interface ImageCropperProps {
  imageSrc: string;
  onCropComplete: (croppedImage: {url: string, base64: string, mimeType: string}) => void;
  onCancel: () => void;
}

interface Point {
    x: number;
    y: number;
}

interface Area {
    width: number;
    height: number;
    x: number;
    y: number;
}

export const ImageCropper: React.FC<ImageCropperProps> = ({ imageSrc, onCropComplete, onCancel }) => {
  const [crop, setCrop] = useState<Point>({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<Area | null>(null);
  const [isCropping, setIsCropping] = useState(false);

  const onCropChange = useCallback((location: Point) => {
    setCrop(location);
  }, []);

  const onZoomChange = useCallback((zoom: number) => {
    setZoom(zoom);
  }, []);

  const onCropFull = useCallback((_croppedArea: Area, croppedAreaPixels: Area) => {
    setCroppedAreaPixels(croppedAreaPixels);
  }, []);

  const handleApplyCrop = useCallback(async () => {
    if (!croppedAreaPixels) return;
    setIsCropping(true);
    try {
      const croppedImage = await getCroppedImg(imageSrc, croppedAreaPixels);
      if(croppedImage) {
        onCropComplete(croppedImage);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsCropping(false);
    }
  }, [imageSrc, croppedAreaPixels, onCropComplete]);

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex flex-col items-center justify-center z-50 p-4">
      <div className="relative w-full max-w-2xl h-[70vh] bg-gray-800 rounded-lg overflow-hidden">
        <Cropper
          image={imageSrc}
          crop={crop}
          zoom={zoom}
          aspect={1}
          onCropChange={onCropChange}
          onZoomChange={onZoomChange}
          onCropComplete={onCropFull}
        />
      </div>
      <div className="w-full max-w-2xl mt-4">
        <label htmlFor="zoom-slider" className="block text-center text-white font-bold mb-2">
            Zoom
        </label>
        <input
            id="zoom-slider"
            type="range"
            value={zoom}
            min={1}
            max={3}
            step={0.1}
            aria-labelledby="Zoom"
            onChange={(e) => setZoom(Number(e.target.value))}
            className="w-full h-2 bg-gray-600 rounded-lg appearance-none cursor-pointer accent-banana"
        />
      </div>
      <div className="mt-6 flex gap-4">
        <button
          onClick={onCancel}
          disabled={isCropping}
          className="px-6 py-2 bg-gray-600 text-white font-bold rounded-full hover:bg-gray-500 transition-colors disabled:opacity-50"
        >
          Cancel
        </button>
        <button
          onClick={handleApplyCrop}
          disabled={isCropping}
          className="px-6 py-2 bg-banana text-brown font-bold rounded-full hover:bg-banana-dark transition-colors disabled:opacity-50"
        >
          {isCropping ? 'Cropping...' : 'Apply Crop'}
        </button>
      </div>
    </div>
  );
};

import React, { useState, useCallback, useEffect } from 'react';
import { Header } from './components/Header';
import { ImageDisplay } from './components/ImageDisplay';
import { ActionFooter } from './components/ActionFooter';
import { Spinner } from './components/Spinner';
import { fileToBase64 } from './utils/imageUtils';
import { generateFunnyCartoonImage } from './services/geminiService';
import { UploadIcon } from './components/icons';
import { IntensitySlider } from './components/IntensitySlider';
import { OutfitChanger } from './components/OutfitChanger';
import { ModeSelector } from './components/ModeSelector';
import { BlurSlider } from './components/BlurSlider';
import { LocationChanger } from './components/LocationChanger';
import { ImageCropper } from './components/ImageCropper';

interface ImageData {
  base64: string;
  mimeType: string;
  previewUrl: string;
}

interface CroppingState {
  type: 'original' | 'generated';
  imageUrl: string;
}

type Theme = 'light' | 'dark';
type GenerationMode = 'cartoon' | 'party' | 'travel';

export default function App() {
  const [originalImage, setOriginalImage] = useState<ImageData | null>(null);
  const [history, setHistory] = useState<string[]>([]);
  const [currentIndex, setCurrentIndex] = useState<number>(-1);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [intensity, setIntensity] = useState<number>(60);
  const [outfitPrompt, setOutfitPrompt] = useState<string>('');
  const [generationMode, setGenerationMode] = useState<GenerationMode>('cartoon');
  const [blurAmount, setBlurAmount] = useState<number>(0);
  const [locationPrompt, setLocationPrompt] = useState<string>('');
  const [croppingState, setCroppingState] = useState<CroppingState | null>(null);

  const generatedImage = history[currentIndex] ?? null;

  const [theme, setTheme] = useState<Theme>(() => {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark' || (!savedTheme && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
        return 'dark';
    }
    return 'light';
  });

  useEffect(() => {
    if (theme === 'dark') {
        document.documentElement.classList.add('dark');
        localStorage.setItem('theme', 'dark');
    } else {
        document.documentElement.classList.remove('dark');
        localStorage.setItem('theme', 'light');
    }
  }, [theme]);

  const handleThemeToggle = () => {
    setTheme(prevTheme => prevTheme === 'light' ? 'dark' : 'light');
  };

  const handleImageUpload = useCallback(async (file: File) => {
    if (originalImage?.previewUrl) {
      URL.revokeObjectURL(originalImage.previewUrl);
    }
    setError(null);
    setHistory([]);
    setCurrentIndex(-1);
    if (!file.type.startsWith('image/')) {
      setError('Please upload a valid image file.');
      setOriginalImage(null);
      return;
    }

    try {
      const { base64, mimeType } = await fileToBase64(file);
      const previewUrl = URL.createObjectURL(file);
      setOriginalImage({ base64, mimeType, previewUrl });
    } catch (err) {
      console.error(err);
      setError('Failed to process the image. Please try again.');
      setOriginalImage(null);
    }
  }, [originalImage?.previewUrl]);
  
  const handleIntensityChange = useCallback((value: number) => {
    setIntensity(value);
  }, []);

  const handleOutfitChange = useCallback((value: string) => {
    setOutfitPrompt(value);
  }, []);
  
  const handleModeChange = useCallback((mode: GenerationMode) => {
    setGenerationMode(mode);
  }, []);

  const handleBlurChange = useCallback((value: number) => {
    setBlurAmount(value);
  }, []);

  const handleLocationChange = useCallback((value: string) => {
    setLocationPrompt(value);
  }, []);

  const handleGenerate = useCallback(async () => {
    if (!originalImage) {
      setError('Please upload an image first.');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const resultImageUrl = await generateFunnyCartoonImage(
        originalImage.base64,
        originalImage.mimeType,
        generationMode,
        intensity,
        outfitPrompt,
        blurAmount,
        locationPrompt
      );
      const newHistory = history.slice(0, currentIndex + 1);
      newHistory.push(resultImageUrl);
      setHistory(newHistory);
      setCurrentIndex(newHistory.length - 1);
    } catch (err) {
      console.error(err);
      const errorMessage = err instanceof Error ? err.message : 'An unknown error occurred.';
      setError(`Failed to generate image: ${errorMessage}`);
    } finally {
      setIsLoading(false);
    }
  }, [originalImage, intensity, outfitPrompt, generationMode, blurAmount, locationPrompt, history, currentIndex]);

  const handleReset = () => {
    if (originalImage?.previewUrl) {
      URL.revokeObjectURL(originalImage.previewUrl);
    }
    history.forEach(url => {
        if (url.startsWith('blob:')) {
            URL.revokeObjectURL(url);
        }
    });

    setOriginalImage(null);
    setHistory([]);
    setCurrentIndex(-1);
    setError(null);
    setIsLoading(false);
    setIntensity(60);
    setOutfitPrompt('');
    setGenerationMode('cartoon');
    setBlurAmount(0);
    setLocationPrompt('');
  };

  const handleUndo = useCallback(() => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
    }
  }, [currentIndex]);

  const handleRedo = useCallback(() => {
    if (currentIndex < history.length - 1) {
      setCurrentIndex(currentIndex + 1);
    }
  }, [currentIndex, history.length]);

  const handleDownloadComparison = useCallback(async () => {
    if (!originalImage || !generatedImage) return;

    setIsLoading(true);
    try {
      const loadImage = (src: string): Promise<HTMLImageElement> => 
        new Promise((resolve, reject) => {
          const img = new Image();
          img.crossOrigin = 'anonymous'; // Important for canvas
          img.onload = () => resolve(img);
          img.onerror = (err) => reject(err);
          img.src = src;
        });

      const [original, generated] = await Promise.all([
        loadImage(originalImage.previewUrl),
        loadImage(generatedImage)
      ]);
      
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const padding = 50;
      const titleHeight = 60;
      const totalHeight = Math.max(original.height, generated.height) + padding * 2 + titleHeight;
      const totalWidth = original.width + generated.width + padding * 3;

      canvas.width = totalWidth;
      canvas.height = totalHeight;

      const isDarkMode = document.documentElement.classList.contains('dark');
      ctx.fillStyle = isDarkMode ? '#1F2937' : '#FFFFFF';
      ctx.fillRect(0, 0, totalWidth, totalHeight);

      ctx.fillStyle = isDarkMode ? '#F3F4F6' : '#374151';
      ctx.font = 'bold 32px sans-serif';
      ctx.textAlign = 'center';
      
      ctx.fillText('Original Photo', padding + original.width / 2, padding + titleHeight / 2);
      ctx.fillText('Banana-fied Photo', padding * 2 + original.width + generated.width / 2, padding + titleHeight / 2);

      ctx.drawImage(original, padding, padding + titleHeight, original.width, original.height);
      ctx.drawImage(generated, padding * 2 + original.width, padding + titleHeight, generated.width, generated.height);

      const link = document.createElement('a');
      link.download = 'banana-booth-comparison.png';
      link.href = canvas.toDataURL('image/png');
      link.click();

    } catch (err) {
      console.error("Failed to create comparison image", err);
      setError("Sorry, there was a problem creating the comparison download.");
    } finally {
      setIsLoading(false);
    }
  }, [originalImage, generatedImage]);

  const handleStartCrop = (type: 'original' | 'generated') => {
    const imageUrl = type === 'original' ? originalImage?.previewUrl : history[currentIndex];
    if (imageUrl) {
      setCroppingState({ type, imageUrl });
    }
  };

  const handleCropCancel = () => {
    setCroppingState(null);
  };

  const handleCropComplete = (croppedImage: { url: string; base64: string; mimeType: string; }) => {
    if (!croppingState) return;

    if (croppingState.type === 'original' && originalImage) {
      URL.revokeObjectURL(originalImage.previewUrl);
      setOriginalImage({
        base64: croppedImage.base64,
        mimeType: croppedImage.mimeType,
        previewUrl: croppedImage.url
      });
      history.forEach(url => {
        if (url.startsWith('blob:')) {
            URL.revokeObjectURL(url);
        }
      });
      setHistory([]);
      setCurrentIndex(-1);
    } else if (croppingState.type === 'generated') {
      const newHistory = [...history];
      const oldUrl = newHistory[currentIndex];
      if (oldUrl.startsWith('blob:')) {
        URL.revokeObjectURL(oldUrl);
      }
      newHistory[currentIndex] = croppedImage.url;
      setHistory(newHistory);
    }
    setCroppingState(null);
  };


  const canUndo = currentIndex > 0;
  const canRedo = currentIndex < history.length - 1;

  return (
    <div className="flex flex-col min-h-screen bg-yellow-50 dark:bg-gray-800 font-sans text-gray-800 dark:text-gray-200">
      {isLoading && <Spinner />}
      {croppingState && (
        <ImageCropper 
          imageSrc={croppingState.imageUrl}
          onCropComplete={handleCropComplete}
          onCancel={handleCropCancel}
        />
      )}
      <Header theme={theme} onThemeToggle={handleThemeToggle} />
      <main className="flex-grow container mx-auto p-4 pb-28">
        {!originalImage && (
          <div className="flex flex-col items-center justify-center h-full text-center text-gray-500 dark:text-gray-400 pt-16">
            <UploadIcon className="w-24 h-24 mb-4 text-gray-300 dark:text-gray-600" />
            <h2 className="text-2xl font-bold mb-2">Welcome to the Banana Booth!</h2>
            <p className="max-w-md">Upload a photo using the button below to get started. We'll turn it into a funny cartoon masterpiece!</p>
          </div>
        )}

        {error && (
            <div className="bg-red-100 dark:bg-red-900/50 border-l-4 border-red-500 text-red-700 dark:text-red-300 p-4 rounded-md shadow-md mb-6" role="alert">
                <p className="font-bold">Oops, a banana slip!</p>
                <p>{error}</p>
            </div>
        )}

        {originalImage && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
                <ImageDisplay 
                  title="Original Photo" 
                  imageUrl={originalImage.previewUrl} 
                  onCrop={() => handleStartCrop('original')}
                />
                {generatedImage && 
                  <ImageDisplay 
                    title="Banana-fied Photo" 
                    imageUrl={generatedImage} 
                    downloadable 
                    downloadFilename="banana-fied-photo.png"
                    onCrop={() => handleStartCrop('generated')}
                  />
                }
            </div>
        )}

        {originalImage && (
            <div className="w-full max-w-lg mx-auto mt-8">
                <ModeSelector currentMode={generationMode} onModeChange={handleModeChange} disabled={isLoading} />

                {generationMode === 'cartoon' && <IntensitySlider intensity={intensity} onIntensityChange={handleIntensityChange} disabled={isLoading} />}
                
                {generationMode === 'travel' && <LocationChanger locationPrompt={locationPrompt} onLocationChange={handleLocationChange} disabled={isLoading} />}

                <OutfitChanger outfitPrompt={outfitPrompt} onOutfitChange={handleOutfitChange} disabled={isLoading} />
                
                <BlurSlider blurAmount={blurAmount} onBlurChange={handleBlurChange} disabled={isLoading} />
            </div>
        )}
      </main>
      <ActionFooter
        onImageUpload={handleImageUpload}
        onGenerate={handleGenerate}
        onReset={handleReset}
        onDownloadComparison={handleDownloadComparison}
        onUndo={handleUndo}
        onRedo={handleRedo}
        hasImage={!!originalImage}
        hasGeneratedImage={!!generatedImage}
        isLoading={isLoading}
        canUndo={canUndo}
        canRedo={canRedo}
      />
    </div>
  );
}
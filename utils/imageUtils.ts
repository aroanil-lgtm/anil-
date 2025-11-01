
/**
 * Converts a File object to a base64 encoded string and extracts its MIME type.
 * @param file The image file to convert.
 * @returns A promise that resolves with an object containing the base64 string and MIME type.
 */
export const fileToBase64 = (file: File): Promise<{ base64: string; mimeType: string }> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      const result = reader.result as string;
      // result is in format "data:image/jpeg;base64,...."
      // we only need the part after the comma
      const base64 = result.split(',')[1];
      if (base64) {
        resolve({ base64, mimeType: file.type });
      } else {
        reject(new Error("Failed to extract base64 data from file."));
      }
    };
    reader.onerror = (error) => reject(error);
  });
};

/**
 * Creates an Image element from a URL.
 * @param url The image URL.
 * @returns A promise that resolves with the HTMLImageElement.
 */
export const createImage = (url: string): Promise<HTMLImageElement> =>
  new Promise((resolve, reject) => {
    const image = new Image();
    image.addEventListener('load', () => resolve(image));
    image.addEventListener('error', (error) => reject(error));
    image.setAttribute('crossOrigin', 'anonymous'); // Important for canvas Tainting
    image.src = url;
  });

/**
 * Crops an image using canvas.
 * @param imageSrc The source image URL.
 * @param pixelCrop The crop area in pixels.
 * @returns A promise that resolves with the cropped image data (URL, base64, mimeType) or null.
 */
export async function getCroppedImg(imageSrc: string, pixelCrop: { x: number; y: number; width: number; height: number; }): Promise<{url: string, base64: string, mimeType: string} | null> {
  const image = await createImage(imageSrc);
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');

  if (!ctx) {
    return null;
  }

  // set canvas size to match the cropped area
  canvas.width = pixelCrop.width;
  canvas.height = pixelCrop.height;

  // draw the cropped image onto the canvas
  ctx.drawImage(
    image,
    pixelCrop.x,
    pixelCrop.y,
    pixelCrop.width,
    pixelCrop.height,
    0,
    0,
    pixelCrop.width,
    pixelCrop.height
  );

  // Get the data URL and convert to blob for an object URL
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (!blob) {
        console.error('Canvas is empty');
        reject(new Error('Canvas is empty'));
        return;
      }
      const reader = new FileReader();
      reader.readAsDataURL(blob);
      reader.onloadend = () => {
        const dataUrl = reader.result as string;
        const base64 = dataUrl.split(',')[1];
        resolve({ url: window.URL.createObjectURL(blob), base64, mimeType: blob.type });
      };
      reader.onerror = (error) => reject(error);
    }, 'image/jpeg', 0.95); // Use high quality JPEG
  });
}

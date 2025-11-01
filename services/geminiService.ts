import { GoogleGenAI, Modality, GenerateContentResponse } from "@google/genai";

const getPromptForIntensity = (intensity: number): string => {
    if (intensity <= 20) {
        return `Give this photo a subtle cartoon makeover. Apply a light, gentle stylization, like a soft-focus comic. Keep features mostly realistic but with a hint of whimsy and slightly brightened colors.`;
    }
    if (intensity <= 40) {
        return `Transform this photo into a standard cartoon style. Exaggerate key features moderately, like slightly larger eyes and simplified shapes. Use a bright, cheerful color palette.`;
    }
    if (intensity <= 60) {
        return `Give this photo a major cartoon makeover! I want a hilarious, highly stylized transformation with big expressive eyes, exaggerated features, and a bright, poppy color palette. The final image should be clearly a cartoon.`;
    }
    if (intensity <= 80) {
        return `Push the cartoon effect to be very expressive and over-the-top. I want wildly exaggerated features, dynamic lines, and a vibrant, almost surreal color scheme. Think classic zany animations.`;
    }
    return `Go for maximum absurdity! Transform this photo into an extremely over-the-top, surreal cartoon. Make the features ridiculously exaggerated, the colors explosive, and the overall style completely wild and unpredictable. It should be overwhelmingly cartoonish and fun.`;
};

const getBlurPrompt = (blurAmount: number): string => {
    if (blurAmount <= 0) return '';
    if (blurAmount <= 33) return ' Apply a slight background blur, keeping the main subject in sharp focus.';
    if (blurAmount <= 66) return ' Apply a medium background blur, creating a clear separation between the subject and the background.';
    return ' Apply a strong background blur for a dramatic, portrait-like effect, ensuring the main subject remains perfectly sharp.';
}

/**
 * Calls the Gemini API to transform an image into a funny style.
 * @param base64ImageData The base64-encoded string of the input image.
 * @param mimeType The MIME type of the input image (e.g., 'image/jpeg').
 * @param mode The generation mode, 'cartoon', 'party', or 'travel'.
 * @param intensity A number from 0-100 indicating cartoonishness (used in 'cartoon' mode).
 * @param outfitPrompt A string describing the desired outfit change.
 * @param blurAmount A number from 0-100 indicating blur intensity.
 * @param locationPrompt A string describing the desired location for 'travel' mode.
 * @returns A promise that resolves to a data URL (base64) of the generated image.
 */
export const generateFunnyCartoonImage = async (
  base64ImageData: string,
  mimeType: string,
  mode: 'cartoon' | 'party' | 'travel',
  intensity: number,
  outfitPrompt: string,
  blurAmount: number,
  locationPrompt: string
): Promise<string> => {
  // Assume process.env.API_KEY is available in the environment
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API_KEY environment variable is not set.");
  }
  const ai = new GoogleGenAI({ apiKey });

  let basePrompt: string;

  if (mode === 'party') {
    basePrompt = `Give this photo a wild party-themed makeover. Add fun party elements like confetti, party hats, streamers, and disco lights. Make the atmosphere celebratory and energetic, while still keeping the person recognizable. The style should be vibrant and exciting.`;
  } else if (mode === 'travel') {
    const location = locationPrompt.trim() !== '' ? locationPrompt.trim() : 'an interesting and imaginative place';
    basePrompt = `Transport the subject of this photo to a new location: ${location}. Creatively change the background and surrounding environment to match this new theme, while keeping the main subject clearly recognizable and seamlessly integrated. The style should be evocative of the described location.`;
  }
  else { // 'cartoon' mode
    basePrompt = getPromptForIntensity(intensity);
  }

  let finalPrompt = basePrompt;
  if (outfitPrompt && outfitPrompt.trim() !== '') {
    finalPrompt += ` Additionally, change the main subject's outfit to be ${outfitPrompt.trim()}. Make the new outfit match the generated style. If there is no person or clear outfit to change, interpret this creatively.`;
  }

  finalPrompt += getBlurPrompt(blurAmount);

  const response: GenerateContentResponse = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: {
      parts: [
        {
          inlineData: {
            data: base64ImageData,
            mimeType: mimeType,
          },
        },
        { text: finalPrompt },
      ],
    },
    config: {
      responseModalities: [Modality.IMAGE],
    },
  });

  const generatedParts = response.candidates?.[0]?.content?.parts;
  if (generatedParts) {
    for (const part of generatedParts) {
      if (part.inlineData) {
        return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
      }
    }
  }

  // Fallback error if no image is found
  throw new Error("No image was generated by the API. The response may have been blocked.");
};

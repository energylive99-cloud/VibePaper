
import { GoogleGenAI } from "@google/genai";
import { AspectRatio } from "../types";

export const generateWallpaper = async (
  prompt: string, 
  config: { aspectRatio: AspectRatio },
  referenceImageBase64?: string
): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const contents: any = {
    parts: [
      { text: prompt }
    ]
  };

  if (referenceImageBase64) {
    // Adding the reference image as part of the prompt for remixing
    contents.parts.unshift({
      inlineData: {
        data: referenceImageBase64.split(',')[1] || referenceImageBase64,
        mimeType: 'image/png'
      }
    });
  }

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents,
      config: {
        imageConfig: {
          aspectRatio: config.aspectRatio,
        }
      },
    });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
    
    throw new Error("No image generated in the response");
  } catch (error: any) {
    throw error;
  }
};

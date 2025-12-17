
import { GoogleGenAI, Type } from "@google/genai";
import { TranslationResponse } from "./types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const translateText = async (
  text: string,
  targetLang: string,
  sourceLang: string = "auto"
): Promise<TranslationResponse> => {
  const model = "gemini-3-flash-preview";

  const response = await ai.models.generateContent({
    model,
    contents: `Translate this text from ${sourceLang} to ${targetLang}. 
    Provide the translation and a phonetic transliteration (Romanized form) if the target language uses non-Latin characters (like Arabic, Chinese, Japanese, Korean, Hindi, etc.). 
    If it uses Latin characters, you can set transliteration to null.
    
    Text to translate: "${text}"`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          translatedText: {
            type: Type.STRING,
            description: "The translated content",
          },
          transliteration: {
            type: Type.STRING,
            description: "The phonetic Romanization of the translated text, or null if not applicable",
            nullable: true
          },
          detectedSourceLanguage: {
            type: Type.STRING,
            description: "The detected ISO code of the input text",
          },
        },
        required: ["translatedText", "detectedSourceLanguage"],
      },
    },
  });

  try {
    const data = JSON.parse(response.text || "{}");
    return data as TranslationResponse;
  } catch (error) {
    console.error("Failed to parse Gemini response:", error);
    throw new Error("Translation failed. Please try again.");
  }
};

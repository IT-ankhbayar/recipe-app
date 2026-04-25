import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });

export async function generateRecipe(prompt: string) {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `You are a world-class chef. Generate a creative and delicious recipe based on the following: ${prompt}.
    Return the recipe as a JSON object with:
    - title: string
    - ingredients: string[]
    - instructions: string (markdown formatted)
    - theme: string (one word vibe e.g. "Rustic", "Modern", "Classic")`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          ingredients: { type: Type.ARRAY, items: { type: Type.STRING } },
          instructions: { type: Type.STRING },
          theme: { type: Type.STRING }
        },
        required: ["title", "ingredients", "instructions", "theme"]
      }
    }
  });

  return JSON.parse(response.text || '{}');
}

export async function generateRecipeImage(recipeTitle: string) {
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: {
      parts: [
        {
          text: `A professional food photography shot of ${recipeTitle}. High-end gourmet plating, natural lighting, beautiful textures, cinematic atmosphere.`,
        },
      ],
    },
    config: {
      imageConfig: {
        aspectRatio: "1:1"
      }
    }
  });

  for (const part of response.candidates[0].content.parts) {
    if (part.inlineData) {
      return `data:image/png;base64,${part.inlineData.data}`;
    }
  }
  return null;
}

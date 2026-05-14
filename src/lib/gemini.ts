import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });

export async function getSmartSearchSuggestions(query: string) {
  if (!query) return [];
  
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Given the hyperlocal marketplace query "${query}", provide 5 related product terms or categories found in Indian local markets (like Pottery, Handloom, Spices). Return as a JSON array of strings.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: { type: Type.STRING }
        }
      }
    });
    
    return JSON.parse(response.text || "[]");
  } catch (error) {
    console.error("Gemini Error:", error);
    return [];
  }
}

export async function getProductRecommendations(userInterest: string) {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `A buyer is interested in "${userInterest}". Recommend 3 types of artisanal products that would pair well with this interest in an Indian marketplace context. Return a JSON object with a "recommendations" key containing an array of {title, description}.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            recommendations: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  description: { type: Type.STRING }
                }
              }
            }
          }
        }
      }
    });
    
    return JSON.parse(response.text || '{"recommendations": []}');
  } catch (error) {
    console.error("Gemini Error:", error);
    return { recommendations: [] };
  }
}

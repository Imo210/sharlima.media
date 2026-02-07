
import { GoogleGenAI, Type } from "@google/genai";
import { Post } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateGlobalFeed = async (): Promise<Post[]> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: "Agisci come il motore di un social network chiamato Sharlima. Genera 8 nuovi post di utenti diversi da tutto il mondo (usa nomi internazionali, ma scrivi i contenuti principalmente in italiano o inglese moderno). Ogni post deve avere un 'content' creativo, breve e di tendenza (tech, lifestyle, arte, sogni). Ritorna solo JSON.",
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING },
              username: { type: Type.STRING },
              content: { type: Type.STRING },
              likes: { type: Type.NUMBER }
            },
            required: ["id", "username", "content", "likes"]
          }
        }
      }
    });

    const data = JSON.parse(response.text || "[]");
    return data.map((p: any) => ({
      ...p,
      userId: `global-${p.id}-${Math.random().toString(36).substr(2, 5)}`,
      userAvatar: `https://avatar.iran.liara.run/public/${Math.floor(Math.random() * 100)}`,
      mediaUrl: Math.random() > 0.3 ? `https://picsum.photos/seed/${p.id + Math.random()}/1080/1080` : undefined,
      timestamp: Date.now() - Math.floor(Math.random() * 10000000), // Post recenti nelle ultime ore
      likedByMe: false
    }));
  } catch (error) {
    console.error("Gemini global feed error:", error);
    return [];
  }
};

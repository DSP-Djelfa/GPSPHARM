
import { GoogleGenAI, Type } from "@google/genai";
import { Pharmacist } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || "" });

export const analyzePharmacistData = async (pharmacists: Pharmacist[]) => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Analyse cette liste de pharmaciens et donne un résumé rapide en français sur la distribution géographique et la complétude des données: ${JSON.stringify(pharmacists)}`,
      config: {
        systemInstruction: "Tu es un expert en gestion de données médicales. Réponds de manière concise et professionnelle en français.",
      }
    });
    return response.text;
  } catch (error) {
    console.error("Erreur Gemini:", error);
    return "Impossible d'obtenir l'analyse pour le moment.";
  }
};

export const validateEntry = async (data: Partial<Pharmacist>) => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Vérifie la validité de ces données pour un pharmacien: ${JSON.stringify(data)}. Est-ce que cela semble réel et correct ?`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            isValid: { type: Type.BOOLEAN },
            feedback: { type: Type.STRING },
            suggestions: { type: Type.STRING }
          },
          required: ["isValid", "feedback"]
        }
      }
    });
    return JSON.parse(response.text || "{}");
  } catch (error) {
    return { isValid: true, feedback: "Validation ignorée." };
  }
};

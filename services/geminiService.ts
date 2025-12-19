
import { GoogleGenAI, Type } from "@google/genai";
import { TowerState, Move } from "../types";

export const getGeminiHint = async (state: TowerState): Promise<{ advice: string; nextMoves: Move[] }> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const prompt = `
    I am playing Tower of Hanoi. Here is the current state of the 3 towers (index 0, 1, 2):
    Tower 0: [${state[0].join(', ')}]
    Tower 1: [${state[1].join(', ')}]
    Tower 2: [${state[2].join(', ')}]
    
    The disks are represented by their sizes (larger number = larger disk).
    Disks are listed from bottom to top in each array.
    Provide a short strategic advice and the next 3 optimal moves to solve the puzzle.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            advice: { type: Type.STRING },
            nextMoves: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  from: { type: Type.INTEGER, description: "Source tower index (0-2)" },
                  to: { type: Type.INTEGER, description: "Target tower index (0-2)" }
                },
                required: ["from", "to"]
              }
            }
          },
          required: ["advice", "nextMoves"]
        }
      }
    });

    return JSON.parse(response.text);
  } catch (error) {
    console.error("Gemini Error:", error);
    return { advice: "Keep the smallest disks moving towards the target!", nextMoves: [] };
  }
};

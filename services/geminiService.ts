
import { GoogleGenAI, Type } from "@google/genai";
import { Task, Priority } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getSmartSubtasks = async (taskTitle: string, description: string) => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Break down this task into 3-5 actionable subtasks: "${taskTitle}". Context: ${description}`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING, description: "A concise subtask title" }
          },
          required: ["title"]
        }
      }
    }
  });

  try {
    return JSON.parse(response.text);
  } catch (e) {
    console.error("Failed to parse AI subtasks", e);
    return [];
  }
};

export const analyzeProductivity = async (tasks: Task[]) => {
  const taskContext = tasks.map(t => `${t.title} (${t.status})`).join(", ");
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `As a productivity coach, analyze these tasks and provide a brief (2-sentence) insight or advice: ${taskContext}`,
  });
  return response.text;
};

export const suggestPriority = async (taskTitle: string, dueDate: string): Promise<Priority> => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Analyze the urgency and importance of this task: "${taskTitle}" due on ${dueDate}. Respond with exactly one word: low, medium, high, or urgent.`,
  });
  const result = response.text.trim().toLowerCase() as Priority;
  const validPriorities: Priority[] = ['low', 'medium', 'high', 'urgent'];
  return validPriorities.includes(result) ? result : 'medium';
};

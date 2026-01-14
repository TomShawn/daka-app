import { GoogleGenAI } from "@google/genai";
import { CheckInRecord } from "../types";

const getClient = () => {
  return new GoogleGenAI({ apiKey: process.env.API_KEY });
};

export const generateAttendanceSummary = async (records: CheckInRecord[]) => {
  if (!process.env.API_KEY) {
    throw new Error("API Key is missing");
  }

  const ai = getClient();
  
  // Format data for the model to consume efficiently
  const dataSummary = records.map(r => ({
    user: r.userName,
    date: new Date(r.timestamp).toLocaleDateString(),
    duration: r.durationMinutes,
    colleagues: r.colleagues
  }));

  const prompt = `
    Analyze the following attendance/check-in data for a team.
    Data: ${JSON.stringify(dataSummary)}

    Please provide a concise summary report in Simplified Chinese (简体中文) using Markdown format, including:
    1. Total hours worked by each person (每人总工时).
    2. Who has the highest attendance duration (工时最长的人).
    3. Any patterns noticed (e.g., common check-in dates, frequent collaborations) (发现的规律).
    4. A brief encouraging message for the team (鼓励的话).
    
    Keep the tone professional yet motivating.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });

    return response.text || "无法生成摘要。";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "生成 AI 摘要时出错。请检查您的 API 密钥。";
  }
};

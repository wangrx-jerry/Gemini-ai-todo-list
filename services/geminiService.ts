import { GoogleGenAI, Type, Schema } from "@google/genai";
import { Priority, AIParsedTask, AISubtaskResponse } from "../types";

// 确保 API KEY 存在
const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

/**
 * 使用 AI 解析自然语言输入，提取任务详情
 */
export const parseTaskWithAI = async (input: string): Promise<AIParsedTask> => {
  if (!apiKey) throw new Error("API Key not found");

  const schema: Schema = {
    type: Type.OBJECT,
    properties: {
      title: { type: Type.STRING, description: "任务的具体内容标题" },
      priority: { 
        type: Type.STRING, 
        enum: [Priority.LOW, Priority.MEDIUM, Priority.HIGH],
        description: "根据任务紧急程度推断的优先级"
      },
      dueDate: { 
        type: Type.STRING, 
        description: "推断的截止日期，格式为 YYYY-MM-DD，如果没有提及则为空" 
      }
    },
    required: ["title", "priority"],
  };

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `分析用户的任务意图并提取结构化数据。当前日期是: ${new Date().toISOString()}。用户输入: "${input}"`,
      config: {
        responseMimeType: "application/json",
        responseSchema: schema,
      },
    });

    const text = response.text;
    if (!text) throw new Error("No response from AI");
    
    return JSON.parse(text) as AIParsedTask;
  } catch (error) {
    console.error("AI Parse Error:", error);
    // Fallback if AI fails
    return {
      title: input,
      priority: Priority.MEDIUM,
    };
  }
};

/**
 * 使用 AI (Thinking Mode) 智能拆解任务
 */
export const generateSubtasks = async (taskTitle: string): Promise<string[]> => {
  if (!apiKey) throw new Error("API Key not found");

  const schema: Schema = {
    type: Type.OBJECT,
    properties: {
      subtasks: {
        type: Type.ARRAY,
        items: { type: Type.STRING },
        description: "拆解后的 3-6 个具体的子任务步骤",
      },
    },
    required: ["subtasks"],
  };

  try {
    // 使用 Thinking Config 来处理任务拆解逻辑
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash', // Flash 2.5 支持 thinking budget
      contents: `请将这个复杂任务拆解为 3 到 6 个可执行的具体步骤。任务: "${taskTitle}"`,
      config: {
        responseMimeType: "application/json",
        responseSchema: schema,
        // 给予一定的思考预算以获得更好的逻辑拆解
        thinkingConfig: { thinkingBudget: 1024 }, 
      },
    });

    const text = response.text;
    if (!text) return [];

    const data = JSON.parse(text) as AISubtaskResponse;
    return data.subtasks || [];
  } catch (error) {
    console.error("AI Breakdown Error:", error);
    return [];
  }
};
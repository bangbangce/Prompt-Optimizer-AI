import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export async function optimizePrompt(simplePrompt: string, options: { 
  role?: string, 
  tone?: string, 
  audience?: string,
  format?: string,
  detail?: string,
  reasoning?: string
}) {
  const model = "gemini-3-flash-preview";
  
  const systemInstruction = `你是一位顶尖的提示词工程师。你的任务是将用户简单的提示词转化为高质量、结构化且极具执行力的 AI 提示词。

请严格遵循以下用户设定的偏好来构建提示词：
- **赋予 AI 的角色**: ${options.role || "通用助手"}
- **语调风格**: ${options.tone || "专业"}
- **目标受众**: ${options.audience || "普通大众"}
- **期望输出格式**: ${options.format || "Markdown"}
- **详细程度**: ${options.detail || "标准"}
- **思考模式**: ${options.reasoning || "直接回答"}

优化的提示词必须包含以下结构：
1. **Role (身份)**: 基于所选角色进行深度设定。
2. **Context (背景)**: 补充必要的行业背景或场景信息。
3. **Task (任务)**: 极度清晰地描述需要完成的事项。
4. **Constraints (约束)**: 结合语调和受众，设定字数、风格、负面约束等。
5. **Workflow (工作流)**: 如果选择了“逐步思考”，请在提示词中加入明确的步骤指令。
6. **Output (输出控制)**: 明确要求的格式（如 ${options.format}）。

请使用中文返回结果，格式为 JSON 对象，包含两个字段：
- 'optimizedPrompt': 最终生成的、可直接复制使用的提示词。
- 'explanation': 简短说明，解释如何结合上述选项进行了优化。`;

  try {
    const response = await ai.models.generateContent({
      model,
      contents: `请优化这个提示词: "${simplePrompt}"`,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            optimizedPrompt: { type: Type.STRING },
            explanation: { type: Type.STRING }
          },
          required: ["optimizedPrompt", "explanation"]
        }
      },
    });

    const text = response.text;
    if (!text) throw new Error("No response from AI");
    return JSON.parse(text);
  } catch (error) {
    console.error("Error optimizing prompt:", error);
    throw error;
  }
}

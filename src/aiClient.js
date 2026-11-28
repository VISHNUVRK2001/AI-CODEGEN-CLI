import "dotenv/config";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { systemPrompt } from "./promptTemplate.js";

/**
 * Strips markdown code blocks and isolates JSON content
 * @param {string} raw 
 * @returns {string}
 */
export function extractCleanJson(raw) {
  let cleaned = raw.trim();

  // Strip Markdown code fence wrappers (```json ... ``` or ``` ...)
  if (cleaned.startsWith("```")) {
    cleaned = cleaned.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "");
  }

  // Find boundaries of outer JSON object if extra text exists
  const firstBrace = cleaned.indexOf("{");
  const lastBrace = cleaned.lastIndexOf("}");
  if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
    cleaned = cleaned.substring(firstBrace, lastBrace + 1);
  }

  return cleaned;
}

/**
 * Generates code files using Google Gemini API
 * @param {string} task 
 * @param {string} [tests] 
 * @returns {Promise<{ summary?: string, files: Array<{ path: string, content: string }> }>}
 */
export async function generateCode(task, tests = "") {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "your_gemini_api_key_here") {
    throw new Error(
      "Missing GEMINI_API_KEY. Please provide a valid API key in your .env file or environment variables."
    );
  }

  const genAI = new GoogleGenerativeAI(apiKey);
  const modelName = process.env.GEMINI_MODEL || "gemini-1.5-flash";

  const model = genAI.getGenerativeModel({
    model: modelName,
    generationConfig: {
      temperature: 0.2,
      responseMimeType: "application/json",
    },
  });

  const prompt = `
${systemPrompt}

TASK:
${task}

TEST CASES / CONSTRAINTS:
${tests || "None provided. Implement standard best practices, unit tests, and production structure."}
`;

  const res = await model.generateContent(prompt);
  const text = res.response.text();

  try {
    const cleanedJson = extractCleanJson(text);
    const parsed = JSON.parse(cleanedJson);

    if (!parsed || !Array.isArray(parsed.files)) {
      throw new Error("Invalid response format: 'files' array is required.");
    }

    return parsed;
  } catch (err) {
    throw new Error(`Failed to parse AI response into file structure: ${err.message}\nRaw response:\n${text}`);
  }
}

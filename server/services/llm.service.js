
/**
 * SECTION 06 — Initialize LangChain with Gemini
 *
 * Teach:
 * - SDK vs LangChain
 * - Chat models
 * - invoke()
 * - Environment variables
 *
 * Run from level-1:
 * node sections/06_langchain_client.js
 */

import "dotenv/config";
import { ChatGoogleGenerativeAI } from "@langchain/google-genai";

if (!process.env.GEMINI_API_KEY) {
  throw new Error("GEMINI_API_KEY is required. Add it to server/.env.");
}

export const llm = new ChatGoogleGenerativeAI({
  model: process.env.GEMINI_MODEL || "gemini-2.5-flash",
  apiKey: process.env.GEMINI_API_KEY,
  temperature: 0.7,
  maxRetries: 2,
  maxOutputTokens: 5000,
});

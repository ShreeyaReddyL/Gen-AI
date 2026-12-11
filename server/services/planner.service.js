import { llm } from "./llm.service.js";

import {
  STUDY_PLANNER_SYSTEM_PROMPT,
  buildStudyPlannerPrompt,
} from "../prompts/PlanGenerationPrompt.js";

export async function generateStudyPlan(goal, days) {
  const prompt = buildStudyPlannerPrompt(goal, days);
  const messages = [
    {
      role: "system",
      content: STUDY_PLANNER_SYSTEM_PROMPT,
    },
    {
      role: "user",
      content: prompt,
    },
  ];

  const result = await llm.invoke(messages);
  const content = result?.content;
  const generatedPlan = typeof content === "string"
    ? content.trim()
    : Array.isArray(content)
      ? content.filter((part) => typeof part?.text === "string").map((part) => part.text).join("\n").trim()
      : result?.text?.trim() || "";
  if (!generatedPlan) {
    throw new Error("AI returned an empty study plan");
  }
  return generatedPlan;
}

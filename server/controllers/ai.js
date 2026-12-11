import mongoose from "mongoose";
import { llm } from "../services/llm.service.js";
import { STUDY_ASSISTANT_SYSTEM_PROMPT } from "../prompts/ChatSystemPrompt.js";
import StudyGoal from "../models/StudyGoal.js";
import StudyPlan from "../models/StudyPlan.js";
import { generateStudyPlan } from "../services/planner.service.js";

const DAY_MS = 24 * 60 * 60 * 1000;

function messageText(content) {
  if (typeof content === "string") return content.trim();
  if (!Array.isArray(content)) return "";
  return content
    .filter((part) => part && typeof part.text === "string")
    .map((part) => part.text)
    .join("\n")
    .trim();
}

export async function generatePlan(req, res) {
  const { goalId } = req.body ?? {};
  if (typeof goalId !== "string" || !mongoose.isValidObjectId(goalId)) {
    return res.status(400).json({ error: "A valid goal ID is required" });
  }

  try {
    const goal = await StudyGoal.findById(goalId);
    if (!goal) return res.status(404).json({ error: "Study goal not found" });

    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);
    const deadline = new Date(goal.deadline);
    deadline.setUTCHours(0, 0, 0, 0);
    const days = Math.floor((deadline.getTime() - today.getTime()) / DAY_MS) + 1;

    if (days <= 0) {
      return res.status(400).json({ error: "Study goal deadline has already passed" });
    }
    if (days > 30) {
      return res.status(400).json({ error: "AI plans currently support up to 30 days" });
    }

    const generatedPlan = await generateStudyPlan(goal, days);
    const studyPlan = await StudyPlan.create({
      goalId: goal._id,
      title: `AI Study Plan: ${goal.subject}`.slice(0, 120),
      generatedPlan,
      source: "ai",
      tasks: [],
    });
    return res.status(201).json(studyPlan);
  } catch (error) {
    console.error("Plan generation failed:", error.name);
    return res.status(502).json({ error: "Failed to generate study plan" });
  }
}

export async function chat(req, res) {
  const { prompt } = req.body ?? {};
  if (typeof prompt !== "string" || !prompt.trim()) {
    return res.status(400).json({ error: "A non-empty prompt is required" });
  }
  if (prompt.length > 8000) {
    return res.status(400).json({ error: "Prompt must be 8,000 characters or fewer" });
  }

  try {
    const result = await llm.invoke([
      { role: "system", content: STUDY_ASSISTANT_SYSTEM_PROMPT },
      { role: "user", content: prompt.trim() },
    ]);
    const response = messageText(result?.content);
    if (!response) return res.status(502).json({ error: "AI service returned an empty answer" });
    return res.json({ response });
  } catch (error) {
    console.error("Study assistant request failed:", error.name);
    return res.status(502).json({ error: "AI service failed" });
  }
}

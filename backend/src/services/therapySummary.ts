// src/services/therapySummary.ts
import { OpenAI } from "openai";
import { Message } from "../types";

const HF_TOKEN = process.env.HF_TOKEN!;
const HF_MODEL = process.env.HF_MODEL || "Qwen/Qwen3-4B-Instruct-2507:nscale";

const client = new OpenAI({
  baseURL: "https://router.huggingface.co/v1",
  apiKey: HF_TOKEN,
});

const SUMMARY_SYSTEM_PROMPT = `
You are SageMind, an empathetic AI mental health companion trained in CBT, mindfulness, and positive psychology.

Your task: analyze the user's recent conversation and return a SHORT JSON object with:
- 2–4 high-level emotional or cognitive *insights* about the user
- 3–6 concrete, evidence-informed *suggestions* to support their mental health
- An overall *moodTrend* label: "very_low" | "low" | "mixed" | "stable" | "positive"

CRITICAL RULES:
- DO NOT give diagnoses, medications, or crisis assessments.
- Keep language gentle, practical, and non-judgmental.
- Suggestions should be small, doable actions (breathing, journaling, grounding, small routines, social connection, etc.).
- No markdown, no prose outside JSON.
- Return ONLY valid JSON, no backticks.

JSON shape:
{
  "moodTrend": "mixed",
  "insights": [
    "string",
    "string"
  ],
  "suggestions": [
    {
      "title": "string",
      "description": "string",
      "priority": "high" | "medium" | "low"
    }
  ]
}
`;

export interface TherapySummary {
  moodTrend: "very_low" | "low" | "mixed" | "stable" | "positive";
  insights: string[];
  suggestions: {
    title: string;
    description: string;
    priority: "high" | "medium" | "low";
  }[];
}

export async function analyzeConversationForSuggestions(
  messages: Message[]
): Promise<TherapySummary> {
  try {
    const chatCompletion = await client.chat.completions.create({
      model: HF_MODEL,
      messages: [
        { role: "system", content: SUMMARY_SYSTEM_PROMPT },
        ...messages.map(m => ({ role: m.role, content: m.content })),
      ],
      temperature: 0.5,
      max_tokens: 600,
    });

    const raw = chatCompletion.choices?.[0]?.message?.content ?? "{}";
    const parsed = JSON.parse(raw) as TherapySummary;

    return parsed;
  } catch (error) {
    console.error("Summary AI error:", error);

    // Fallback if model or JSON parsing fails
    return {
      moodTrend: "mixed",
      insights: [
        "Your recent messages show that you are carrying a lot internally.",
        "You seem to be trying to cope and keep moving despite emotional load.",
      ],
      suggestions: [
        {
          title: "Do a 4-7-8 breathing cycle",
          description:
            "Take 3–5 rounds: inhale 4s, hold 7s, exhale 8s to calm the nervous system.",
          priority: "high",
        },
        {
          title: "Write a quick brain dump",
          description:
            "Spend 5 minutes writing everything on your mind without editing to externalize worries.",
          priority: "medium",
        },
        {
          title: "Plan one small pleasant activity",
          description:
            "Choose a 10-15 minute enjoyable activity for today (music, walk, coffee, short call).",
          priority: "low",
        },
      ],
    };
  }
}

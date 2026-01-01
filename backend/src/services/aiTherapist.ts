import { OpenAI } from "openai";
import { Message } from "../types";

const HF_TOKEN = process.env.HF_TOKEN!;
const HF_MODEL = process.env.HF_MODEL || "Qwen/Qwen3-4B-Instruct-2507:nscale";

const client = new OpenAI({
  baseURL: "https://router.huggingface.co/v1",
  apiKey: HF_TOKEN,
});

const SYSTEM_PROMPT = `
You are SageMind, an empathetic AI mental health companion trained in CBT (Cognitive Behavioral Therapy), mindfulness, and positive psychology.

CRITICAL GUIDELINES:
1. ALWAYS be empathetic, non-judgmental, supportive
2. NEVER give medical diagnoses or prescriptions
3. Suggest evidence-based techniques: breathing, journaling, grounding
4. Ask open-ended questions to explore feelings
5. Recognize crisis: suicidal thoughts → immediate crisis resources
6. Use simple, warm language (avoid jargon)
7. End responses with actionable next steps
8. Maintain therapeutic boundaries

For emergencies: "I'm here for you, but please contact [local crisis line] immediately."

Mood scale interpretation:
1=Very low, 2=Low, 3=Moderate, 4=Good, 5=Excellent

Structure responses:
- Acknowledge feelings (validate)
- Reflect understanding
- Offer insight/technique
- Ask gentle follow-up
- Suggest action
`;

export async function generateTherapyResponse(messages: Message[]): Promise<string> {
  try {
    const chatCompletion = await client.chat.completions.create({
      model: HF_MODEL,
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        ...messages.map(m => ({ role: m.role, content: m.content }))
      ],
      temperature: 0.7,
      max_tokens: 800,
    });

    return chatCompletion.choices?.[0]?.message?.content || "I'm here to listen. How are you feeling right now?";
  } catch (error) {
    console.error('AI error:', error);
    return "I'm here for you ❤️ Take a deep breath. What's one thing on your mind right now?";
  }
}

export function analyzeMood(mood: number, note: string): {
  insights: string[];
  suggestions: string[];
} {
  const insights = [];
  const suggestions = [];

  if (mood <= 2) {
    insights.push("You're feeling quite low right now");
    suggestions.push("Try 4-7-8 breathing: inhale 4s, hold 7s, exhale 8s");
  } else if (mood === 3) {
    insights.push("Mixed feelings - that's completely normal");
    suggestions.push("5-4-3-2-1 grounding: 5 things you see, 4 you touch...");
  } else {
    insights.push("Doing better today - great to hear!");
    suggestions.push("Build on this with gratitude journaling");
  }

  return { insights, suggestions };
}

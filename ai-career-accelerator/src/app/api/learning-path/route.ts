import { NextResponse } from "next/server";
import { z } from "zod";
import { buildLearningPlan } from "../../../lib/learningResources";
import { generateLearningPlanPrompt } from "../../../lib/huggingface";

export const runtime = "nodejs";

const schema = z.object({
  goal: z.string().min(4),
  currentSkills: z.string().min(4),
  hoursPerWeek: z.number().min(1).max(40),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { goal, currentSkills, hoursPerWeek } = schema.parse(body);

    const plan = buildLearningPlan({ goal, currentSkills, hoursPerWeek });

    const prompt = `You are an AI career coach. Refine this 12-week learning plan for ${goal}.\nCurrent skills: ${currentSkills}.\nHours per week: ${hoursPerWeek}.\nPlan: ${JSON.stringify(plan.plan)}\nReturn a concise 3 sentence summary plus a coach note.`;

    const aiPlanRaw = await generateLearningPlanPrompt(prompt);
    const [aiSummary, aiNote] = aiPlanRaw.split(/coach note[:\-]/i);

    return NextResponse.json({
      plan: {
        summary: aiSummary?.trim() || plan.summary,
        plan: plan.plan,
        aiNote: aiNote?.trim() || plan.aiNote,
      },
    });
  } catch (error) {
    console.error("learning-path error", error);
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.message }, { status: 422 });
    }
    return NextResponse.json(
      { error: "Unable to generate learning path." },
      { status: 500 }
    );
  }
}

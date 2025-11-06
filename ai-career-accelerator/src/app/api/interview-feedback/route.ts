import { NextResponse } from "next/server";
import { z } from "zod";
import { generateInterviewFeedbackPrompt, generateInterviewQuestionsPrompt } from "../../../lib/huggingface";
import { env } from "../../../lib/env";
import type { protos } from "@google-cloud/speech";

let speechClient: import("@google-cloud/speech").v1.SpeechClient | null = null;

async function getSpeechClient() {
  if (speechClient) return speechClient;
  if (!env.googleApplicationCredentials && !process.env.GOOGLE_APPLICATION_CREDENTIALS_JSON) {
    return null;
  }
  const speechModule = await import("@google-cloud/speech");
  speechClient = new speechModule.SpeechClient();
  return speechClient;
}

export const runtime = "nodejs";

const postSchema = z.object({
  role: z.string().min(2),
  question: z.string().min(4),
  answerText: z.string().min(10),
  audioBase64: z.string().optional(),
});

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const role = searchParams.get("role") || "Product Designer";
    const prompt = `Generate 5 interview questions for a ${role}. Provide competency labels. Format each line as: Question || Competency.`;
    const raw = await generateInterviewQuestionsPrompt(prompt);
    const questions = parseQuestions(raw);
    return NextResponse.json({ questions });
  } catch (error) {
    console.error("interview GET error", error);
    return NextResponse.json({ questions: fallbackQuestions() });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { role, question, answerText, audioBase64 } = postSchema.parse(body);

    const transcript = audioBase64 ? await transcribeAudio(audioBase64) : null;
    const combinedAnswer = transcript ? `${answerText}\nTranscript: ${transcript}` : answerText;

    const prompt = `You are an interview coach. Score the answer out of 10 and provide highlights, improvements, and tone.\nRole: ${role}\nQuestion: ${question}\nAnswer: ${combinedAnswer}`;

    const rawFeedback = await generateInterviewFeedbackPrompt(prompt);
    const feedback = parseFeedback(rawFeedback) ?? fallbackFeedback(combinedAnswer);

    return NextResponse.json({ feedback });
  } catch (error) {
    console.error("interview POST error", error);
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.message }, { status: 422 });
    }
    return NextResponse.json({ error: "Unable to score answer." }, { status: 500 });
  }
}

function parseQuestions(raw: string) {
  const lines = raw.split(/\n+/).filter(Boolean);
  return lines.slice(0, 5).map((line) => {
    const [prompt, competency] = line.split(/\|\|/);
    return {
      id: crypto.randomUUID(),
      prompt: prompt?.trim() || line.trim(),
      competency: competency?.trim() || "General",
    };
  });
}

async function transcribeAudio(base64: string) {
  try {
    const client = await getSpeechClient();
    if (!client) return null;
    const request: protos.google.cloud.speech.v1.IRecognizeRequest = {
      audio: { content: base64 },
      config: {
        encoding: "WEBM_OPUS",
        languageCode: "en-US",
        sampleRateHertz: 48000,
        enableAutomaticPunctuation: true,
      },
    };
    const [response] = await client.recognize(request);
    return response.results?.map((result) => result.alternatives?.[0]?.transcript).filter(Boolean).join(" ") || null;
  } catch (error) {
    console.warn("transcribeAudio fallback", error);
    return null;
  }
}

function parseFeedback(raw: string) {
  try {
    const scoreMatch = raw.match(/score[:\-]?\s*(\d{1,2})/i);
    const toneMatch = raw.match(/tone[:\-]?\s*([^\n]+)/i);
    const highlightsMatch = raw.match(/highlights?[:\-]?([\s\S]*?)(improvements|growth|$)/i);
    const improvementsMatch = raw.match(/improvements?[:\-]?([\s\S]*?)(tone|score|$)/i);

    const highlights = highlightsMatch?.[1]
      ?.split(/\n|\*/)
      .map((item) => item.replace(/^[^a-zA-Z0-9]+/, "").trim())
      .filter(Boolean)
      .slice(0, 4);

    const improvements = improvementsMatch?.[1]
      ?.split(/\n|\*/)
      .map((item) => item.replace(/^[^a-zA-Z0-9]+/, "").trim())
      .filter(Boolean)
      .slice(0, 4);

    if (!highlights?.length && !improvements?.length) {
      return null;
    }

    return {
      score: Number(scoreMatch?.[1] || 7),
      tone: toneMatch?.[1]?.trim() || "Confident",
      highlights: highlights?.length ? highlights : ["Clear narrative and structure"],
      improvements: improvements?.length ? improvements : ["Reference a measurable outcome"],
    };
  } catch (error) {
    console.warn("parseFeedback fallback", error);
    return null;
  }
}

function fallbackFeedback(answer: string) {
  const score = Math.min(10, Math.max(5, Math.round(answer.length / 120)));
  const hasMetric = /\d+%|\$|\d+/.test(answer);
  const highlights = ["Structured response", hasMetric ? "Quantified impact" : "Clear narrative flow"];
  const improvements = [
    hasMetric ? "Mention the risk or trade-off you managed" : "Add a quantified result to strengthen credibility",
    "Close with a forward-looking statement (e.g. what you'd do next)",
  ];
  return {
    score,
    tone: "Professional",
    highlights,
    improvements,
  };
}

function fallbackQuestions(): { id: string; prompt: string; competency: string }[] {
  return [
    {
      id: crypto.randomUUID(),
      prompt: "Tell me about a time you shipped a project on a tight timeline.",
      competency: "Delivery",
    },
    {
      id: crypto.randomUUID(),
      prompt: "How do you measure success in your role?",
      competency: "Analytics",
    },
    {
      id: crypto.randomUUID(),
      prompt: "Describe a moment you influenced stakeholders without authority.",
      competency: "Collaboration",
    },
  ];
}

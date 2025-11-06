import { PDFParse } from "pdf-parse";
import { NextResponse } from "next/server";
import { summarizeText } from "../../../lib/huggingface";
import { analyzeSkills } from "../../../lib/skills";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const resumeTextField = formData.get("resumeText");
    const file = formData.get("resumeFile") as File | null;

    let resumeText = typeof resumeTextField === "string" ? resumeTextField : "";

    if (file && file.size > 0) {
      const buffer = Buffer.from(await file.arrayBuffer());
      const ext = (file.name?.split(".").pop() || "").toLowerCase();
      if (ext === "pdf") {
        const parsedText = await parsePdf(buffer);
        resumeText = parsedText || resumeText;
      } else {
        resumeText = buffer.toString("utf-8");
      }
    }

    if (!resumeText) {
      return NextResponse.json(
        { error: "Resume text not provided." },
        { status: 400 }
      );
    }

    const normalized = resumeText.replace(/\s+/g, " ").trim();
    const [summary, skills] = await Promise.all([
      summarizeText(normalized),
      Promise.resolve(analyzeSkills(normalized)),
    ]);

    return NextResponse.json({
      analysis: {
        summary,
        skillGaps: skills.gaps,
        improvementIdeas: skills.improvements,
        keywords: skills.keywords,
        atsScore: skills.atsScore,
        insights: skills.insights,
      },
    });
  } catch (error) {
    console.error("analyze-resume error", error);
    return NextResponse.json(
      { error: "Something went wrong while analyzing the resume." },
      { status: 500 }
    );
  }
}

async function parsePdf(buffer: Buffer) {
  try {
    const parser = new PDFParse({ data: buffer });
    const parsed = await parser.getText();
    await parser.destroy();
    return parsed.text as string;
  } catch (error) {
    console.warn("pdf parse fallback", error);
    return "";
  }
}

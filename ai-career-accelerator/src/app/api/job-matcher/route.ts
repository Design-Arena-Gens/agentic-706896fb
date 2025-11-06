import { NextResponse } from "next/server";
import { z } from "zod";

type RemotiveJob = {
  id: number;
  title: string;
  company_name: string;
  candidate_required_location?: string;
  url: string;
  salary?: string;
  description?: string;
};

const schema = z.object({
  role: z.string().min(2),
  location: z.string().min(2),
  resumeHighlights: z.string().min(10),
});

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { role, location, resumeHighlights } = schema.parse(body);

    const query = `${role} ${location}`.trim();
    const response = await fetch(
      `https://remotive.com/api/remote-jobs?search=${encodeURIComponent(query)}`
    );

    if (!response.ok) {
      throw new Error(`Job board request failed with status ${response.status}`);
    }

    const data = await response.json();
    const jobs: RemotiveJob[] = Array.isArray(data.jobs) ? data.jobs : [];
    const highlights = resumeHighlights.toLowerCase();

    const scored = jobs
      .slice(0, 20)
      .map((job) => {
        const description = `${job.description || ""}`.toLowerCase();
        const skills = extractTopSkills(description).slice(0, 6);
        const score = computeMatchScore(highlights, description, skills);
        return {
          id: String(job.id || job.url || Math.random()),
          title: job.title,
          company: job.company_name,
          location: job.candidate_required_location || "Remote",
          url: job.url,
          salary: job.salary ? String(job.salary) : undefined,
          summary: summarizeDescription(job.description ?? ""),
          skills,
          score,
        };
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, 10);

    return NextResponse.json({ jobs: scored });
  } catch (error) {
    console.error("job-matcher error", error);
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.message }, { status: 422 });
    }
    return NextResponse.json({ error: "Unable to fetch job matches." }, { status: 500 });
  }
}

function extractTopSkills(text: string): string[] {
  const keywords = text
    .replace(/<[^>]+>/g, " ")
    .split(/[^a-zA-Z0-9+#]+/)
    .map((word) => word.trim().toLowerCase())
    .filter((word) => word.length > 2 && word.length < 25);

  const frequencies = new Map<string, number>();
  keywords.forEach((word) => {
    if (!word || ['and', 'the', 'with', 'from', 'this', 'that'].includes(word)) return;
    frequencies.set(word, (frequencies.get(word) || 0) + 1);
  });

  return Array.from(frequencies.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([word]) => word);
}

function computeMatchScore(resume: string, description: string, skills: string[]): number {
  const resumeSet = new Set(resume.split(/[^a-z0-9+#]+/));
  const descriptionSet = new Set(description.split(/[^a-z0-9+#]+/));

  let overlap = 0;
  skills.forEach((skill) => {
    if (resumeSet.has(skill) || resume.includes(skill)) {
      overlap += 8;
    }
    if (descriptionSet.has(skill)) {
      overlap += 2;
    }
  });

  const resumeKeywords = resume.match(/[a-z0-9+#]{4,}/g) || [];
  resumeKeywords.forEach((word) => {
    if (description.includes(word)) {
      overlap += 1;
    }
  });

  return Math.min(99, Math.max(35, Math.round(overlap)));
}

function summarizeDescription(description: string): string {
  const clean = description.replace(/<[^>]+>/g, " ");
  return clean.split(/\.(\s|$)/).slice(0, 2).join(". ").trim();
}

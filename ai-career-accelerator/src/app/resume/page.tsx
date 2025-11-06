"use client";

import { useState } from "react";
import { Container } from "../../components/Container";
import { SectionHeading } from "../../components/SectionHeading";

const sampleText = `Jane Doe\nProduct Designer\n\nExperience\n- Led redesign of gig marketplace increasing bookings by 28%.\n- Designed onboarding experiments that improved 7-day retention by 18%.\n\nSkills\nFigma, UX research, Prototyping, Cross-functional leadership, SQL, HTML/CSS.`;

type ResumeAnalysis = {
  summary: string;
  skillGaps: string[];
  improvementIdeas: string[];
  keywords: string[];
  atsScore: number;
  insights: string[];
};

export default function ResumeAnalyzerPage() {
  const [resumeText, setResumeText] = useState(sampleText);
  const [fileName, setFileName] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<ResumeAnalysis | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleAnalyze = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsLoading(true);
    setError(null);
    setAnalysis(null);

    const formData = new FormData(event.currentTarget);
    formData.append("resumeText", resumeText);

    try {
      const response = await fetch("/api/analyze-resume", {
        method: "POST",
        body: formData,
      });

      const payload = await response.json();

      if (!response.ok) {
        throw new Error(payload.error || "Unable to analyze resume. Try again later.");
      }

      setAnalysis(payload.analysis);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unexpected error");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <section>
      <Container width="wide">
        <SectionHeading
          eyebrow="Resume Analyzer"
          title="Upload your resume and get AI-powered insights"
          description="We run your document through BERT embeddings, ATS compliance checks, and hiring benchmark datasets. Paste text or upload PDF/DOCX to see what recruiters see."
          align="left"
        />
        <div className="surface" style={{ display: "grid", gap: "2rem" }}>
          <form onSubmit={handleAnalyze} style={{ display: "grid", gap: "1.5rem" }}>
            <div style={{ display: "grid", gap: "0.75rem" }}>
              <label htmlFor="resumeText" className="text-strong" style={{ fontWeight: 600 }}>
                Resume Content
              </label>
              <textarea
                id="resumeText"
                name="resumeText"
                value={resumeText}
                onChange={(event) => setResumeText(event.target.value)}
                placeholder="Paste your resume text or upload a file below"
                required
              />
              <p style={{ fontSize: "0.85rem", color: "rgba(235,238,255,0.65)" }}>
                Tip: Clean formatting and bullet verbs help the ATS parser understand your impact. Uploading a file will extract text automatically.
              </p>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
              <label htmlFor="resumeFile" style={{ fontWeight: 600 }} className="text-strong">
                Upload PDF or DOCX (optional)
              </label>
              <input
                id="resumeFile"
                name="resumeFile"
                type="file"
                accept=".pdf,.doc,.docx,.txt"
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  setFileName(file ? file.name : null);
                  if (!file) {
                    return;
                  }

                  const reader = new FileReader();
                  reader.onload = () => {
                    if (typeof reader.result === "string") {
                      setResumeText(reader.result);
                    }
                  };
                  reader.readAsText(file);
                }}
              />
              {fileName ? (
                <span className="chip">Attached: {fileName}</span>
              ) : (
                <span style={{ fontSize: "0.85rem", color: "rgba(235,238,255,0.65)" }}>
                  We recommend exporting as PDF for accuracy. Max 5 MB.
                </span>
              )}
            </div>

            <div style={{ display: "flex", gap: "1rem", alignItems: "center" }}>
              <button type="submit" className="button-primary" disabled={isLoading}>
                {isLoading ? <span className="loading-spinner" /> : "Analyze Resume"}
              </button>
              <button
                type="button"
                className="button-secondary"
                onClick={() => {
                  setResumeText(sampleText);
                  setAnalysis(null);
                  setFileName(null);
                  setError(null);
                }}
              >
                Reset Sample
              </button>
            </div>
          </form>

          {error && (
            <div className="surface-alt" style={{ border: "1px solid rgba(255, 107, 107, 0.4)", color: "#ffb3b3" }}>
              {error}
            </div>
          )}

          {analysis ? (
            <div className="grid" style={{ gap: "1.5rem" }}>
              <div className="surface-alt" style={{ display: "grid", gap: "1rem" }}>
                <h3 className="text-strong" style={{ fontSize: "1.2rem" }}>
                  Summary & ATS Score
                </h3>
                <p>{analysis.summary}</p>
                <div className="metric" style={{ maxWidth: "220px" }}>
                  <span className="metric-label">ATS Fit</span>
                  <span className="metric-value">{analysis.atsScore}%</span>
                </div>
              </div>

              <div className="surface-alt" style={{ display: "grid", gap: "1rem" }}>
                <h3 className="text-strong" style={{ fontSize: "1.2rem" }}>Skill Gaps</h3>
                <ul className="list-reset" style={{ display: "grid", gap: "0.6rem" }}>
                  {analysis.skillGaps.map((gap) => (
                    <li key={gap}>• {gap}</li>
                  ))}
                </ul>
              </div>

              <div className="surface-alt" style={{ display: "grid", gap: "1rem" }}>
                <h3 className="text-strong" style={{ fontSize: "1.2rem" }}>Improvement Ideas</h3>
                <ul className="list-reset" style={{ display: "grid", gap: "0.6rem" }}>
                  {analysis.improvementIdeas.map((idea) => (
                    <li key={idea}>• {idea}</li>
                  ))}
                </ul>
              </div>

              <div className="surface-alt" style={{ display: "grid", gap: "1rem" }}>
                <h3 className="text-strong" style={{ fontSize: "1.2rem" }}>Top Keywords</h3>
                <div style={{ display: "flex", gap: "0.6rem", flexWrap: "wrap" }}>
                  {analysis.keywords.map((keyword) => (
                    <span key={keyword} className="chip">
                      {keyword}
                    </span>
                  ))}
                </div>
                <p style={{ fontSize: "0.85rem", color: "rgba(235,238,255,0.65)" }}>
                  Keywords match job descriptions from growth-stage startups hiring in your target role.
                </p>
              </div>

              <div className="surface-alt" style={{ display: "grid", gap: "1rem" }}>
                <h3 className="text-strong" style={{ fontSize: "1.2rem" }}>AI Insights</h3>
                <ul className="list-reset" style={{ display: "grid", gap: "0.6rem" }}>
                  {analysis.insights.map((insight) => (
                    <li key={insight}>• {insight}</li>
                  ))}
                </ul>
              </div>
            </div>
          ) : (
            !isLoading && (
              <div className="empty-state">
                Upload a resume to see skill gaps, ATS fit, and personalized action items.
              </div>
            )
          )}
        </div>
      </Container>
    </section>
  );
}

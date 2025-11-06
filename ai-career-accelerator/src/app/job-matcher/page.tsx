"use client";

import { useState } from "react";
import { Container } from "../../components/Container";
import { SectionHeading } from "../../components/SectionHeading";

type JobMatch = {
  id: string;
  title: string;
  company: string;
  location: string;
  url: string;
  score: number;
  summary: string;
  skills: string[];
  salary?: string;
};

export default function JobMatcherPage() {
  const [role, setRole] = useState("Product Designer");
  const [location, setLocation] = useState("Remote");
  const [resumeHighlights, setResumeHighlights] = useState(
    "UX research, prototyping, marketplace design, data storytelling"
  );
  const [matches, setMatches] = useState<JobMatch[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const search = async () => {
    setIsLoading(true);
    setMatches([]);
    setError(null);

    try {
      const response = await fetch("/api/job-matcher", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role, location, resumeHighlights }),
      });

      const payload = await response.json();
      if (!response.ok) {
        throw new Error(payload.error || "Unable to fetch job matches.");
      }

      setMatches(payload.jobs);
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
          eyebrow="Job Matcher"
          title="Find roles ranked by AI fit score"
          description="We scan open job boards, vectorize descriptions with PyTorch embeddings, and rank by similarity to your resume. Free-tier pulls the top 10 roles updated daily."
          align="left"
        />

        <div className="surface" style={{ display: "grid", gap: "1.5rem" }}>
          <div className="grid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "1.25rem" }}>
            <div style={{ display: "grid", gap: "0.75rem" }}>
              <label htmlFor="role" className="text-strong" style={{ fontWeight: 600 }}>
                Target Role
              </label>
              <input
                id="role"
                value={role}
                onChange={(event) => setRole(event.target.value)}
                placeholder="e.g. Customer Success Manager"
              />
            </div>
            <div style={{ display: "grid", gap: "0.75rem" }}>
              <label htmlFor="location" className="text-strong" style={{ fontWeight: 600 }}>
                Location / Preference
              </label>
              <input
                id="location"
                value={location}
                onChange={(event) => setLocation(event.target.value)}
                placeholder="Remote, Hybrid, or City"
              />
            </div>
            <div style={{ display: "grid", gap: "0.75rem" }}>
              <label htmlFor="highlights" className="text-strong" style={{ fontWeight: 600 }}>
                Resume Highlights
              </label>
              <textarea
                id="highlights"
                value={resumeHighlights}
                onChange={(event) => setResumeHighlights(event.target.value)}
                placeholder="Paste bullet points or skills"
              />
            </div>
          </div>

          <div style={{ display: "flex", gap: "1rem" }}>
            <button className="button-primary" onClick={search} disabled={isLoading}>
              {isLoading ? <span className="loading-spinner" /> : "Search Roles"}
            </button>
            <button
              className="button-secondary"
              onClick={() => {
                setRole("Product Designer");
                setLocation("Remote");
                setResumeHighlights("UX research, prototyping, marketplace design, data storytelling");
                setMatches([]);
                setError(null);
              }}
            >
              Reset
            </button>
          </div>

          {error && (
            <div className="surface-alt" style={{ border: "1px solid rgba(255, 107, 107, 0.4)", color: "#ffb3b3" }}>
              {error}
            </div>
          )}

          {matches.length ? (
            <div className="grid" style={{ gap: "1.25rem" }}>
              {matches.map((job) => (
                <div key={job.id} className="surface-alt" style={{ display: "grid", gap: "0.85rem" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "1rem" }}>
                    <div style={{ display: "grid", gap: "0.3rem" }}>
                      <h3 className="text-strong" style={{ fontSize: "1.2rem" }}>
                        {job.title}
                      </h3>
                      <span style={{ color: "rgba(235,238,255,0.7)" }}>
                        {job.company} • {job.location}
                      </span>
                    </div>
                    <div className="metric" style={{ minWidth: "120px" }}>
                      <span className="metric-label">Fit Score</span>
                      <span className="metric-value">{job.score}</span>
                    </div>
                  </div>

                  <p style={{ color: "rgba(235,238,255,0.75)" }}>{job.summary}</p>

                  <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
                    {job.skills.map((skill) => (
                      <span key={skill} className="chip">
                        {skill}
                      </span>
                    ))}
                  </div>

                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <a href={job.url} target="_blank" rel="noreferrer" className="button-secondary">
                      View Role →
                    </a>
                    {job.salary && (
                      <span className="badge">{job.salary}</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            !isLoading && (
              <div className="empty-state">
                Request a search to prioritize the roles aligned with your portfolio.
              </div>
            )
          )}
        </div>
      </Container>
    </section>
  );
}

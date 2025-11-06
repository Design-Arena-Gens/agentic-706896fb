"use client";

import { useState } from "react";
import { Container } from "../../components/Container";
import { SectionHeading } from "../../components/SectionHeading";

type WeekPlan = {
  week: number;
  focus: string;
  objectives: string[];
  resources: { title: string; url: string; type: string }[];
  deliverable: string;
};

type LearningPathResponse = {
  summary: string;
  plan: WeekPlan[];
  aiNote: string;
};

const defaultGoal = "Transition from gig work into a junior data analyst role";

export default function LearningPathsPage() {
  const [goal, setGoal] = useState(defaultGoal);
  const [currentSkills, setCurrentSkills] = useState("Excel, customer analytics, SQL basics");
  const [hoursPerWeek, setHoursPerWeek] = useState(6);
  const [plan, setPlan] = useState<LearningPathResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const generatePlan = async () => {
    setIsLoading(true);
    setError(null);
    setPlan(null);

    try {
      const response = await fetch("/api/learning-path", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ goal, currentSkills, hoursPerWeek }),
      });

      const payload = await response.json();
      if (!response.ok) {
        throw new Error(payload.error || "Unable to generate learning path.");
      }

      setPlan(payload.plan);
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
          eyebrow="Learning Paths"
          title="Build a 12-week AI-personalized learning path"
          description="Llama 2 generates the scaffolding, and we pair it with curated, no-cost resources to help you execute a focused sprint. Centered around the weekly hours you can invest."
          align="left"
        />

        <div className="surface" style={{ display: "grid", gap: "1.5rem" }}>
          <div className="grid" style={{ gap: "1.5rem", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))" }}>
            <div style={{ display: "grid", gap: "0.75rem" }}>
              <label htmlFor="goal" className="text-strong" style={{ fontWeight: 600 }}>
                Target Outcome
              </label>
              <textarea
                id="goal"
                value={goal}
                onChange={(event) => setGoal(event.target.value)}
                placeholder="e.g. Transition into a full-time product manager role"
              />
            </div>

            <div style={{ display: "grid", gap: "0.75rem" }}>
              <label htmlFor="skills" className="text-strong" style={{ fontWeight: 600 }}>
                Current Skills & Experience
              </label>
              <textarea
                id="skills"
                value={currentSkills}
                onChange={(event) => setCurrentSkills(event.target.value)}
                placeholder="List current strengths, tools, or industry knowledge"
              />
            </div>

            <div style={{ display: "grid", gap: "0.75rem" }}>
              <label htmlFor="hours" className="text-strong" style={{ fontWeight: 600 }}>
                Weekly Capacity
              </label>
              <input
                id="hours"
                type="number"
                min={1}
                max={30}
                value={hoursPerWeek}
                onChange={(event) => setHoursPerWeek(Number(event.target.value))}
              />
              <p style={{ fontSize: "0.85rem", color: "rgba(235,238,255,0.65)" }}>
                We adjust sprint intensity based on the hours you can commit.
              </p>
            </div>
          </div>

          <div style={{ display: "flex", gap: "1rem" }}>
            <button className="button-primary" onClick={generatePlan} disabled={isLoading}>
              {isLoading ? <span className="loading-spinner" /> : "Generate 12-Week Plan"}
            </button>
            <button
              className="button-secondary"
              onClick={() => {
                setGoal(defaultGoal);
                setCurrentSkills("Excel, customer analytics, SQL basics");
                setHoursPerWeek(6);
                setPlan(null);
                setError(null);
              }}
            >
              Reset Sample Input
            </button>
          </div>

          {error && (
            <div className="surface-alt" style={{ border: "1px solid rgba(255, 107, 107, 0.4)", color: "#ffb3b3" }}>
              {error}
            </div>
          )}

          {plan ? (
            <div className="grid" style={{ gap: "1.5rem" }}>
              <div className="surface-alt" style={{ display: "grid", gap: "1rem" }}>
                <h3 className="text-strong" style={{ fontSize: "1.2rem" }}>AI Summary</h3>
                <p>{plan.summary}</p>
                <div className="chip">Weekly Load ~ {hoursPerWeek} hrs</div>
              </div>

              {plan.plan.map((week) => (
                <div key={week.week} className="surface-alt" style={{ display: "grid", gap: "0.9rem" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <h4 className="text-strong" style={{ fontSize: "1.1rem" }}>
                      Week {week.week}: {week.focus}
                    </h4>
                    <span className="badge">Deliverable</span>
                  </div>
                  <p style={{ color: "rgba(235,238,255,0.75)" }}>{week.deliverable}</p>
                  <div>
                    <h5 className="text-strong" style={{ fontSize: "0.95rem", marginBottom: "0.4rem" }}>
                      Objectives
                    </h5>
                    <ul className="list-reset" style={{ display: "grid", gap: "0.5rem" }}>
                      {week.objectives.map((item) => (
                        <li key={item}>• {item}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h5 className="text-strong" style={{ fontSize: "0.95rem", marginBottom: "0.4rem" }}>
                      Resources
                    </h5>
                    <ul className="list-reset" style={{ display: "grid", gap: "0.5rem" }}>
                      {week.resources.map((resource) => (
                        <li key={resource.url}>
                          <a href={resource.url} target="_blank" rel="noreferrer">
                            {resource.title}
                          </a>{" "}
                          <span style={{ opacity: 0.7 }}>({resource.type})</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              ))}

              <div className="surface-alt" style={{ display: "grid", gap: "1rem" }}>
                <h3 className="text-strong" style={{ fontSize: "1.2rem" }}>Coach Notes</h3>
                <p>{plan.aiNote}</p>
              </div>
            </div>
          ) : (
            !isLoading && <div className="empty-state">Run the generator to unlock your personalized sprint.</div>
          )}
        </div>
      </Container>
    </section>
  );
}

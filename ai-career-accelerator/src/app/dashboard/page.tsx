"use client";

import { useEffect, useState } from "react";
import { Container } from "../../components/Container";
import { SectionHeading } from "../../components/SectionHeading";

type ProgressMetric = {
  label: string;
  value: number;
  unit?: string;
};

type ProgressEntry = {
  id: string;
  week: number;
  highlights: string[];
  blockers: string[];
  metrics: ProgressMetric[];
  recommendations: string[];
  trendLabel: string;
};

type ProgressResponse = {
  summary: string;
  forecast: {
    nextWeekFocus: string;
    projectedGrowth: string;
  };
  metrics: {
    velocity: number;
    completionRate: number;
    consistency: number;
  };
  entries: ProgressEntry[];
};

export default function DashboardPage() {
  const [progress, setProgress] = useState<ProgressResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void fetchProgress();
  }, []);

  const fetchProgress = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/progress");
      const payload = await response.json();
      if (!response.ok) {
        throw new Error(payload.error || "Unable to fetch progress data.");
      }
      setProgress(payload.progress);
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
          eyebrow="Dashboard"
          title="Stay on track with weekly AI insights"
          description="Each week we blend Supabase activity logs with statsmodels trend analysis to surface your velocity, consistency, and next best actions."
          align="left"
        />

        <div className="surface" style={{ display: "grid", gap: "1.5rem" }}>
          {isLoading && <div className="loading-spinner" />}
          {error && (
            <div className="surface-alt" style={{ border: "1px solid rgba(255, 107, 107, 0.4)", color: "#ffb3b3" }}>
              {error}
            </div>
          )}

          {progress ? (
            <>
              <div className="surface-alt" style={{ display: "grid", gap: "1rem" }}>
                <h3 className="text-strong" style={{ fontSize: "1.2rem" }}>Weekly Summary</h3>
                <p>{progress.summary}</p>
                <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap" }}>
                  <div className="metric">
                    <span className="metric-label">Velocity</span>
                    <span className="metric-value">{progress.metrics.velocity}%</span>
                  </div>
                  <div className="metric">
                    <span className="metric-label">Completion</span>
                    <span className="metric-value">{progress.metrics.completionRate}%</span>
                  </div>
                  <div className="metric">
                    <span className="metric-label">Consistency</span>
                    <span className="metric-value">{progress.metrics.consistency}%</span>
                  </div>
                </div>
              </div>

              <div className="surface-alt" style={{ display: "grid", gap: "1rem" }}>
                <h3 className="text-strong" style={{ fontSize: "1.2rem" }}>Forecast</h3>
                <p>{progress.forecast.projectedGrowth}</p>
                <div className="chip">Next Week: {progress.forecast.nextWeekFocus}</div>
              </div>

              <div className="grid" style={{ gap: "1.2rem" }}>
                {progress.entries.map((entry) => (
                  <div key={entry.id} className="surface-alt" style={{ display: "grid", gap: "0.9rem" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                      <h4 className="text-strong" style={{ fontSize: "1.05rem" }}>
                        Week {entry.week}
                      </h4>
                      <span className="badge">{entry.trendLabel}</span>
                    </div>
                    <div>
                      <h5 className="text-strong" style={{ fontSize: "0.95rem", marginBottom: "0.35rem" }}>
                        Highlights
                      </h5>
                      <ul className="list-reset" style={{ display: "grid", gap: "0.45rem" }}>
                        {entry.highlights.map((item) => (
                          <li key={item}>• {item}</li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <h5 className="text-strong" style={{ fontSize: "0.95rem", marginBottom: "0.35rem" }}>
                        Blockers
                      </h5>
                      <ul className="list-reset" style={{ display: "grid", gap: "0.45rem" }}>
                        {entry.blockers.map((item) => (
                          <li key={item}>• {item}</li>
                        ))}
                      </ul>
                    </div>
                    <div style={{ display: "flex", gap: "0.85rem", flexWrap: "wrap" }}>
                      {entry.metrics.map((metric) => (
                        <div key={metric.label} className="metric" style={{ minWidth: "140px" }}>
                          <span className="metric-label">{metric.label}</span>
                          <span className="metric-value">
                            {metric.value}
                            {metric.unit ?? ""}
                          </span>
                        </div>
                      ))}
                    </div>
                    <div>
                      <h5 className="text-strong" style={{ fontSize: "0.95rem", marginBottom: "0.35rem" }}>
                        Recommendations
                      </h5>
                      <ul className="list-reset" style={{ display: "grid", gap: "0.45rem" }}>
                        {entry.recommendations.map((item) => (
                          <li key={item}>• {item}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                ))}
              </div>
            </>
          ) : (
            !isLoading && <div className="empty-state">Run the Resume Analyzer or Learning Paths to populate your dashboard.</div>
          )}
        </div>
      </Container>
    </section>
  );
}

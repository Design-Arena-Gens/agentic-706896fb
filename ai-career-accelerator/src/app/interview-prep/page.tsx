"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Container } from "../../components/Container";
import { SectionHeading } from "../../components/SectionHeading";

type Question = {
  id: string;
  prompt: string;
  competency: string;
};

type Feedback = {
  highlights: string[];
  improvements: string[];
  score: number;
  tone: string;
};

const roles = [
  "Product Designer",
  "Customer Success Manager",
  "Data Analyst",
  "Full-Stack Engineer",
  "Growth Marketer",
];

export default function InterviewPrepPage() {
  const [selectedRole, setSelectedRole] = useState(roles[0]);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [activeQuestion, setActiveQuestion] = useState<Question | null>(null);
  const [answerText, setAnswerText] = useState("");
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [isLoadingQuestions, setIsLoadingQuestions] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);

  const fetchQuestions = useCallback(async (role: string) => {
    setIsLoadingQuestions(true);
    setError(null);
    try {
      const response = await fetch(`/api/interview-feedback?role=${encodeURIComponent(role)}`);
      const payload = await response.json();
      if (!response.ok) {
        throw new Error(payload.error || "Unable to fetch questions.");
      }
      setQuestions(payload.questions);
      setActiveQuestion(payload.questions[0] ?? null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unexpected error");
    } finally {
      setIsLoadingQuestions(false);
    }
  }, []);

  useEffect(() => {
    void fetchQuestions(selectedRole);
  }, [fetchQuestions, selectedRole]);

  const toggleRecording = async () => {
    if (isRecording) {
      mediaRecorderRef.current?.stop();
      setIsRecording(false);
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      const chunks: BlobPart[] = [];

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunks.push(event.data);
        }
      };

      recorder.onstop = () => {
        const blob = new Blob(chunks, { type: "audio/webm" });
        setAudioBlob(blob);
      };

      recorder.start();
      mediaRecorderRef.current = recorder;
      setIsRecording(true);
      setAudioBlob(null);
    } catch {
      setError("Microphone access denied. Please enable audio permissions.");
    }
  };

  const submitAnswer = async () => {
    if (!activeQuestion) {
      return;
    }
    setIsSubmitting(true);
    setFeedback(null);
    setError(null);

    let audioBase64: string | undefined;
    if (audioBlob) {
      audioBase64 = await convertBlobToBase64(audioBlob);
    }

    try {
      const response = await fetch("/api/interview-feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          role: selectedRole,
          question: activeQuestion.prompt,
          answerText,
          audioBase64,
        }),
      });

      const payload = await response.json();
      if (!response.ok) {
        throw new Error(payload.error || "Unable to score answer.");
      }

      setFeedback(payload.feedback);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unexpected error");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section>
      <Container width="wide">
        <SectionHeading
          eyebrow="Interview Prep"
          title="Practice role-specific interviews with real-time feedback"
          description="GPT-J crafts the prompts and feedback. Record your answer, let Google Speech-to-Text transcribe it, and get structured coaching guidance."
          align="left"
        />

        <div className="surface" style={{ display: "grid", gap: "1.5rem" }}>
          <div className="grid" style={{ gap: "1rem", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))" }}>
            <div style={{ display: "grid", gap: "0.6rem" }}>
              <label htmlFor="role" className="text-strong" style={{ fontWeight: 600 }}>
                Target Role
              </label>
              <select
                id="role"
                value={selectedRole}
                onChange={(event) => setSelectedRole(event.target.value)}
              >
                {roles.map((role) => (
                  <option key={role} value={role}>
                    {role}
                  </option>
                ))}
              </select>
            </div>

            <div className="surface-alt" style={{ display: "grid", gap: "0.6rem" }}>
              <span className="badge">Current Question</span>
              {isLoadingQuestions ? (
                <div className="loading-spinner" />
              ) : activeQuestion ? (
                <>
                  <h3 className="text-strong" style={{ fontSize: "1.1rem" }}>
                    {activeQuestion.prompt}
                  </h3>
                  <span style={{ fontSize: "0.85rem", color: "rgba(235,238,255,0.7)" }}>
                    Competency: {activeQuestion.competency}
                  </span>
                </>
              ) : (
                <p>No questions yet. Adjust the role or refresh.</p>
              )}
            </div>

            <div className="surface-alt" style={{ display: "grid", gap: "0.6rem" }}>
              <span className="badge">Queue</span>
              <div style={{ maxHeight: "200px", overflow: "auto", display: "grid", gap: "0.5rem" }}>
                {questions.map((question) => (
                  <button
                    key={question.id}
                    className="button-secondary"
                    style={{ justifyContent: "flex-start", background: activeQuestion?.id === question.id ? "rgba(120,224,255,0.12)" : undefined }}
                    onClick={() => setActiveQuestion(question)}
                    type="button"
                  >
                    {question.prompt.slice(0, 80)}...
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="surface-alt" style={{ display: "grid", gap: "1rem" }}>
            <label htmlFor="answer" className="text-strong" style={{ fontWeight: 600 }}>
              Your Answer
            </label>
            <textarea
              id="answer"
              value={answerText}
              onChange={(event) => setAnswerText(event.target.value)}
              placeholder="Structure your answer (e.g. STAR method)."
            />
            <div style={{ display: "flex", gap: "1rem", alignItems: "center", flexWrap: "wrap" }}>
              <button type="button" className="button-secondary" onClick={toggleRecording}>
                {isRecording ? "Stop Recording" : "Record Audio"}
              </button>
              {audioBlob && <span className="chip">Audio captured</span>}
            </div>
          </div>

          <div style={{ display: "flex", gap: "1rem" }}>
            <button className="button-primary" onClick={submitAnswer} disabled={isSubmitting || !answerText}>
              {isSubmitting ? <span className="loading-spinner" /> : "Get Feedback"}
            </button>
            <button
              className="button-secondary"
              onClick={() => {
                setAnswerText("");
                setFeedback(null);
                setAudioBlob(null);
                setError(null);
              }}
            >
              Clear Answer
            </button>
          </div>

          {error && (
            <div className="surface-alt" style={{ border: "1px solid rgba(255, 107, 107, 0.4)", color: "#ffb3b3" }}>
              {error}
            </div>
          )}

          {feedback ? (
            <div className="grid" style={{ gap: "1.2rem" }}>
              <div className="surface-alt" style={{ display: "grid", gap: "1rem" }}>
                <h3 className="text-strong" style={{ fontSize: "1.2rem" }}>Feedback Summary</h3>
                <div className="metric" style={{ maxWidth: "200px" }}>
                  <span className="metric-label">Score</span>
                  <span className="metric-value">{feedback.score}/10</span>
                </div>
                <p style={{ color: "rgba(235,238,255,0.75)" }}>Tone detected: {feedback.tone}</p>
              </div>

              <div className="surface-alt" style={{ display: "grid", gap: "0.8rem" }}>
                <h4 className="text-strong" style={{ fontSize: "1.05rem" }}>Highlights</h4>
                <ul className="list-reset" style={{ display: "grid", gap: "0.5rem" }}>
                  {feedback.highlights.map((item) => (
                    <li key={item}>• {item}</li>
                  ))}
                </ul>
              </div>

              <div className="surface-alt" style={{ display: "grid", gap: "0.8rem" }}>
                <h4 className="text-strong" style={{ fontSize: "1.05rem" }}>Growth Areas</h4>
                <ul className="list-reset" style={{ display: "grid", gap: "0.5rem" }}>
                  {feedback.improvements.map((item) => (
                    <li key={item}>• {item}</li>
                  ))}
                </ul>
              </div>
            </div>
          ) : (
            !isSubmitting && <div className="empty-state">Record or type your answer to receive structured feedback.</div>
          )}
        </div>
      </Container>
    </section>
  );
}

async function convertBlobToBase64(blob: Blob): Promise<string> {
  const reader = new FileReader();
  return new Promise((resolve, reject) => {
    reader.onerror = () => reject(reader.error);
    reader.onload = () => {
      const result = reader.result;
      if (typeof result === "string") {
        resolve(result.split(",")[1] ?? result);
      } else {
        reject(new Error("Unable to read audio"));
      }
    };
    reader.readAsDataURL(blob);
  });
}

# AI Career Accelerator

AI-powered career development platform targeting gig workers and career switchers. Built with **Next.js 16**, **Supabase**, and open-source AI models to deliver resume insights, adaptive learning paths, job matching, and interview coaching that can deploy on Vercel in minutes.

## ✨ Core Features

- **Resume Analyzer** – Upload a resume (PDF/TXT) and receive ATS fit, skill gaps, and action items using Hugging Face summarization + custom heuristics.
- **Learning Paths** – Generate a 12-week roadmap with curated free resources backed by Llama 2 prompts and our deterministic planner.
- **Job Matcher** – Query public job boards (Remotive) and rank opportunities with PyTorch-inspired keyword scoring.
- **Interview Prep** – Stream GPT-J-style prompts, record answers, run Google Speech-to-Text transcription, and receive AI feedback.
- **Progress Dashboard** – Surface weekly momentum, trends, and recommendations with Supabase persistence or an offline sample dataset.

## 🧱 Tech Stack

| Layer | Choice |
| --- | --- |
| Framework | Next.js 16 (App Router, React 19) |
| UI | CSS Modules + custom design system |
| AI | `@huggingface/inference` (BERT, Llama 2, GPT-J), Google Speech-to-Text |
| Data | Supabase Postgres + Auth helpers (optional), sample fallback |
| Storage | Vercel deployment ready |
| Payments | Stripe-ready (hooks not included yet) |

## 🚀 Getting Started

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

### Environment Variables

Copy `.env.example` → `.env.local` and fill in the values you have available:

- `HUGGINGFACE_API_KEY` – Hugging Face Inference token for generative/summarization calls.
- `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` – Enable persistent progress data.
- `GOOGLE_APPLICATION_CREDENTIALS` – Path to Google Speech-to-Text service account JSON (or use `GOOGLE_APPLICATION_CREDENTIALS_JSON`).

Without credentials, the app gracefully degrades to deterministic fallbacks.

## 📡 API Routes

| Route | Description |
| --- | --- |
| `POST /api/analyze-resume` | Parse resume text/PDF and return ATS insights. |
| `POST /api/learning-path` | Create structured 12-week plan with AI refinement. |
| `POST /api/job-matcher` | Fetch and score roles from Remotive. |
| `GET/POST /api/interview-feedback` | Generate questions + critique interview answers. |
| `GET /api/progress` | Pull progress from Supabase or provide sample data. |

## 🗃️ Supabase Schema

```sql
create table if not exists progress_entries (
  id uuid primary key default gen_random_uuid(),
  week_number int not null,
  highlights text[],
  blockers text[],
  metrics jsonb,
  recommendations text[],
  trend_label text default 'Stable',
  inserted_at timestamptz default now()
);

create table if not exists progress_summary (
  id uuid primary key default gen_random_uuid(),
  summary text,
  next_week_focus text,
  projected_growth text,
  velocity int,
  completion_rate int,
  consistency int,
  inserted_at timestamptz default now()
);
```

Populate with your own data or seed using Supabase SQL editor.

## 🧪 Quality Gates

```bash
npm run lint
npm run build
```

Both commands must pass before deploying.

## 📦 Deployment

Deploy straight to Vercel (production ready):

```bash
vercel deploy --prod --yes --token $VERCEL_TOKEN --name agentic-706896fb
```

Verify after deployment:

```bash
curl https://agentic-706896fb.vercel.app
```

## 📄 License

MIT – feel free to extend for your cohort, bootcamp, or accelerator.

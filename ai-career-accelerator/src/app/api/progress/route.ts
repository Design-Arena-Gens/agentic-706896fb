import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "../../../lib/supabaseServer";
import { sampleProgress } from "../../../lib/sampleProgress";

export const runtime = "nodejs";

export async function GET() {
  try {
    const supabase = getSupabaseAdmin();
    if (!supabase) {
      return NextResponse.json({ progress: sampleProgress });
    }

    const [{ data: entries, error: entriesError }, { data: summary, error: summaryError }] = await Promise.all([
      supabase
        .from("progress_entries")
        .select("id, week_number, highlights, blockers, metrics, recommendations, trend_label")
        .order("week_number", { ascending: false }),
      supabase
        .from("progress_summary")
        .select("summary, next_week_focus, projected_growth, velocity, completion_rate, consistency")
        .single(),
    ]);

    if (entriesError || summaryError || !entries?.length || !summary) {
      console.warn("progress fallback", entriesError || summaryError);
      return NextResponse.json({ progress: sampleProgress });
    }

    const progress = {
      summary: summary.summary,
      forecast: {
        nextWeekFocus: summary.next_week_focus,
        projectedGrowth: summary.projected_growth,
      },
      metrics: {
        velocity: summary.velocity,
        completionRate: summary.completion_rate,
        consistency: summary.consistency,
      },
      entries: entries.map((entry) => ({
        id: entry.id,
        week: entry.week_number,
        highlights: entry.highlights || [],
        blockers: entry.blockers || [],
        metrics: Array.isArray(entry.metrics) ? entry.metrics : [],
        recommendations: entry.recommendations || [],
        trendLabel: entry.trend_label || "Stable",
      })),
    };

    return NextResponse.json({ progress });
  } catch (error) {
    console.error("progress error", error);
    return NextResponse.json({ progress: sampleProgress });
  }
}

import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { createServerSupabase } from "@/lib/supabase";

/**
 * GET /api/progress
 *
 * Returns time-series data for the dashboard trend charts.
 * Normalises parameter names (e.g. "Hb" → "Haemoglobin") before grouping.
 * Also returns tips from the last 3 roadmaps' "home" category actions.
 */

// Parameter name normalisation map
const PARAM_ALIASES: Record<string, string> = {
  hb: "Haemoglobin",
  hemoglobin: "Haemoglobin",
  haemoglobin: "Haemoglobin",
  "vitamin d": "Vitamin D",
  "vit d": "Vitamin D",
  "25-oh vitamin d": "Vitamin D",
  "fasting glucose": "Blood Glucose (Fasting)",
  "fasting sugar": "Blood Glucose (Fasting)",
  "blood sugar fasting": "Blood Glucose (Fasting)",
  "blood glucose": "Blood Glucose (Fasting)",
  tsh: "TSH",
  "thyroid stimulating hormone": "TSH",
  cholesterol: "Cholesterol (Total)",
  "total cholesterol": "Cholesterol (Total)",
  "vitamin b12": "Vitamin B12",
  "vit b12": "Vitamin B12",
  b12: "Vitamin B12",
};

function normaliseName(name: string): string {
  const lower = name.toLowerCase().trim();
  return PARAM_ALIASES[lower] || name;
}

export async function GET() {
  try {
    const cookieStore = await cookies();
    const supabase = createServerSupabase(cookieStore);

    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Fetch all completed reports sorted by date
    const { data: reports } = await supabase
      .from("reports")
      .select("parsed_json, uploaded_at")
      .eq("user_id", user.id)
      .eq("status", "done")
      .order("uploaded_at", { ascending: true });

    if (!reports || reports.length === 0) {
      return NextResponse.json({ trends: [], tips: [], reportCount: 0 });
    }

    // Build time-series grouped by normalised parameter name
    const paramMap: Record<string, { date: string; value: number; unit: string }[]> = {};

    for (const report of reports) {
      const json = report.parsed_json as { parameters?: { name: string; value: string; unit: string }[] } | null;
      if (!json?.parameters) continue;

      const date = new Date(report.uploaded_at).toLocaleDateString("en-IN", {
        month: "short",
        year: "numeric",
      });

      for (const param of json.parameters) {
        const normName = normaliseName(param.name);
        const numVal = parseFloat(param.value);
        if (isNaN(numVal)) continue;

        if (!paramMap[normName]) paramMap[normName] = [];
        paramMap[normName].push({ date, value: numVal, unit: param.unit });
      }
    }

    // Convert to array format for the frontend
    const trends = Object.entries(paramMap).map(([parameter, points]) => ({
      parameter,
      points,
    }));

    // Fetch tips from last 3 roadmaps' "home" category
    const { data: roadmaps } = await supabase
      .from("roadmaps")
      .select("actions")
      .eq("user_id", user.id)
      .eq("is_family_view", false)
      .order("generated_at", { ascending: false })
      .limit(3);

    const tips: string[] = [];
    if (roadmaps) {
      for (const rm of roadmaps) {
        const actions = rm.actions as { action: string; category: string }[];
        if (Array.isArray(actions)) {
          for (const a of actions) {
            if (a.category === "home" && tips.length < 5) {
              tips.push(a.action);
            }
          }
        }
      }
    }

    // Latest report summary
    const latestReport = reports[reports.length - 1];
    const latestJson = latestReport?.parsed_json as {
      overall_summary_hindi?: string;
      overall_summary_english?: string;
    } | null;

    return NextResponse.json({
      trends,
      tips,
      reportCount: reports.length,
      latestSummary: latestJson
        ? {
            hindi: latestJson.overall_summary_hindi || "",
            english: latestJson.overall_summary_english || "",
            date: latestReport.uploaded_at,
          }
        : null,
    });

  } catch (error) {
    console.error("Progress error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

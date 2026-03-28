import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { createServerSupabase } from "@/lib/supabase";
import Anthropic from "@anthropic-ai/sdk";

/**
 * POST /api/further-tests
 *
 * Takes { report_id }, returns { tests: [{ name, reason, confidence, hindi_reason }] }
 * Only includes tests where confidence is medium or high.
 * Can be called in parallel with /api/doctor-talk via Promise.all()
 */
export async function POST(request: Request) {
  try {
    const cookieStore = await cookies();
    const supabase = createServerSupabase(cookieStore);

    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { report_id } = await request.json();
    if (!report_id) {
      return NextResponse.json({ error: "report_id is required" }, { status: 400 });
    }

    const { data: report } = await supabase
      .from("reports")
      .select("parsed_json")
      .eq("id", report_id)
      .eq("user_id", user.id)
      .single();

    if (!report?.parsed_json) {
      return NextResponse.json({ error: "Report not found" }, { status: 404 });
    }

    const anthropicApiKey = process.env.ANTHROPIC_API_KEY;
    if (!anthropicApiKey) {
      return NextResponse.json({ tests: [], message: "API key not configured" });
    }

    const anthropic = new Anthropic({ apiKey: anthropicApiKey });

    const response = await anthropic.messages.create({
      model: "claude-sonnet-4-20250514",
      max_tokens: 1024,
      temperature: 0,
      system: `You are a medical screening advisor. You ONLY respond in valid JSON. No text outside the JSON.

Based on the medical report results, suggest further tests the patient should consider.
ONLY include tests where you have medium or high confidence that they are needed.
Do NOT suggest tests for parameters that are already in the normal range.

For each test provide:
- name: the test name  
- reason: why this test is recommended (English)
- confidence: "medium" or "high" only (never include "low")
- hindi_reason: the reason in Hindi

Return ONLY this JSON:
{ "tests": [{ "name": "", "reason": "", "confidence": "medium|high", "hindi_reason": "" }] }`,
      messages: [
        { role: "user", content: `Medical report: ${JSON.stringify(report.parsed_json)}` },
      ],
    });

    const textBlock = response.content.find((b) => b.type === "text");
    const parsed = JSON.parse(textBlock?.text || '{"tests":[]}');

    return NextResponse.json(parsed);

  } catch (error) {
    console.error("Further tests error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

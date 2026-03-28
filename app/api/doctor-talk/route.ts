import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { createServerSupabase } from "@/lib/supabase";
import Anthropic from "@anthropic-ai/sdk";

/**
 * POST /api/doctor-talk
 *
 * Takes { report_id }, returns { questions, statements, hindi_questions }
 * Can be called in parallel with /api/further-tests via Promise.all()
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
      return NextResponse.json({ questions: [], statements: [], hindi_questions: [], message: "API key not configured" });
    }

    const anthropic = new Anthropic({ apiKey: anthropicApiKey });

    const response = await anthropic.messages.create({
      model: "claude-sonnet-4-20250514",
      max_tokens: 1024,
      temperature: 0,
      system: `You are a patient communication advisor. You ONLY respond in valid JSON. No text outside the JSON.

Based on the medical report results, generate:
1. "statements" — what the patient should TELL their doctor about their results (in English)
2. "questions" — what the patient should ASK their doctor (in English)  
3. "hindi_questions" — the questions translated to Hindi

Return ONLY this JSON:
{ "statements": ["..."], "questions": ["..."], "hindi_questions": ["..."] }`,
      messages: [
        { role: "user", content: `Medical report: ${JSON.stringify(report.parsed_json)}` },
      ],
    });

    const textBlock = response.content.find((b) => b.type === "text");
    const parsed = JSON.parse(textBlock?.text || "{}");

    return NextResponse.json(parsed);

  } catch (error) {
    console.error("Doctor talk error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

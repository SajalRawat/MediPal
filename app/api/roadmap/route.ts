import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { createServerSupabase } from "@/lib/supabase";
import Anthropic from "@anthropic-ai/sdk";

/**
 * POST /api/roadmap
 *
 * Accepts { report_id: string, is_family_view?: boolean, target_name?: string }
 * Flow:
 *   1. Fetch parsed_json from reports table
 *   2. Fetch user profile from profiles table
 *   3. Call Claude with report + profile
 *   4. Save to roadmaps table
 *   5. Return actions array
 *
 * Constraints:
 *   - Claude must NOT suggest specific drug names/dosages
 *   - Separate call from report parsing (retry independently)
 *   - Family view: rewrite first-person to third-person
 */
export async function POST(request: Request) {
  try {
    const cookieStore = await cookies();
    const supabase = createServerSupabase(cookieStore);

    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { report_id, is_family_view = false, target_name = "" } = await request.json();

    if (!report_id) {
      return NextResponse.json({ error: "report_id is required" }, { status: 400 });
    }

    // Fetch report
    const { data: report, error: reportError } = await supabase
      .from("reports")
      .select("parsed_json")
      .eq("id", report_id)
      .eq("user_id", user.id)
      .single();

    if (reportError || !report?.parsed_json) {
      return NextResponse.json({ error: "Report not found or not yet parsed" }, { status: 404 });
    }

    // Fetch profile
    const { data: profile } = await supabase
      .from("profiles")
      .select("name, age, sex, weight_kg, height_cm, blood_group, allergies, medications")
      .eq("id", user.id)
      .single();

    const anthropicApiKey = process.env.ANTHROPIC_API_KEY;
    if (!anthropicApiKey) {
      return NextResponse.json({
        actions: [],
        message: "ANTHROPIC_API_KEY not configured — roadmap generation skipped.",
      });
    }

    // Build the system prompt
    let systemPrompt = `You are a health recovery advisor. You ONLY respond in valid JSON. Never add explanation outside the JSON.

Based on the patient's medical report results and profile, generate a personalised recovery roadmap — a list of actionable suggestions ranked by priority.

CRITICAL RULES:
- Never suggest specific drug names, dosages, or prescriptions. If a doctor visit is needed, say so without naming drugs.
- Each action must have: action (English), category ("home"|"lifestyle"|"doctor"), priority (1=highest, 2=medium, 3=low), hindi (Hindi translation of the action)`;

    if (is_family_view && target_name) {
      systemPrompt += `\n\nIMPORTANT: This is being viewed by a family member. Rewrite all actions in third person using the name "${target_name}".
For example: Instead of "Drink more water", write "Make sure ${target_name} drinks more water".
Instead of "Get thyroid checked", write "Take ${target_name} for a thyroid check".`;
    }

    systemPrompt += `\n\nReturn ONLY this JSON:
{ "actions": [{ "action": "", "category": "home|lifestyle|doctor", "priority": 1, "hindi": "" }] }`;

    try {
      const anthropic = new Anthropic({ apiKey: anthropicApiKey });

      const response = await anthropic.messages.create({
        model: "claude-sonnet-4-20250514",
        max_tokens: 2048,
        temperature: 0,
        system: systemPrompt,
        messages: [
          {
            role: "user",
            content: `Patient profile: ${JSON.stringify(profile || {})}\n\nMedical report results: ${JSON.stringify(report.parsed_json)}`,
          },
        ],
      });

      const textBlock = response.content.find((b) => b.type === "text");
      const parsed = JSON.parse(textBlock?.text || "{}");

      // Save to roadmaps table
      await supabase.from("roadmaps").insert({
        report_id,
        user_id: user.id,
        actions: parsed.actions || [],
        is_family_view: is_family_view,
        target_name: target_name || null,
      });

      return NextResponse.json({ actions: parsed.actions || [] });

    } catch (aiError) {
      console.error("Claude roadmap error:", aiError);
      return NextResponse.json({ error: "Failed to generate roadmap" }, { status: 500 });
    }

  } catch (error) {
    console.error("Roadmap error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

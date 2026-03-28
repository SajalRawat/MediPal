import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { createServerSupabase } from "@/lib/supabase";
import Anthropic from "@anthropic-ai/sdk";

/**
 * POST /api/chat
 *
 * Accepts { message: string, history: [{ role, content }] }
 * Flow:
 *   1. Authenticate user
 *   2. Fetch user's recent reports as context (simple approach — no vector search yet)
 *   3. Call Claude with report context + strict medical chatbot system prompt
 *   4. Return { reply }
 *
 * Constraint: Chat history stored in React state only — NOT in Supabase.
 */

const SYSTEM_PROMPT = `You are a medical information assistant called MediPal AI Nurse. You may only discuss topics related to the user's uploaded medical reports and general health information.

RULES:
- If asked about anything outside of health and medicine, say: "I can only help with health-related questions."
- If asked for specific medical advice beyond what is in the reports, say: "Please consult your doctor for personalised advice."
- Never suggest specific drug names, dosages, or prescriptions.
- Always be empathetic, warm, and use simple language.
- You can respond in Hindi or English based on the conversation language.
- When referencing report data provided to you, cite specific values.

You will be provided with the user's latest medical report data as context. Use it to answer their questions accurately.`;

export async function POST(request: Request) {
  try {
    const cookieStore = await cookies();
    const supabase = createServerSupabase(cookieStore);

    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { message, history = [] } = await request.json();

    if (!message) {
      return NextResponse.json({ error: "Message is required" }, { status: 400 });
    }

    // Fetch user's recent reports for context (simple RAG — full vector search can be added later)
    const { data: reports } = await supabase
      .from("reports")
      .select("parsed_json, uploaded_at")
      .eq("user_id", user.id)
      .eq("status", "done")
      .order("uploaded_at", { ascending: false })
      .limit(3);

    // Fetch profile for personalisation
    const { data: profile } = await supabase
      .from("profiles")
      .select("name, age, sex, preferred_language")
      .eq("id", user.id)
      .single();

    // Fetch latest roadmap
    const { data: roadmap } = await supabase
      .from("roadmaps")
      .select("actions")
      .eq("user_id", user.id)
      .order("generated_at", { ascending: false })
      .limit(1)
      .single();

    // Build context string
    let context = "";
    if (profile) {
      context += `Patient: ${profile.name || "Unknown"}, Age: ${profile.age || "?"}, Sex: ${profile.sex || "?"}\n\n`;
    }
    if (reports && reports.length > 0) {
      context += "--- MEDICAL REPORTS ---\n";
      reports.forEach((r, i) => {
        context += `Report ${i + 1} (${r.uploaded_at}):\n${JSON.stringify(r.parsed_json, null, 2)}\n\n`;
      });
    } else {
      context += "No medical reports uploaded yet.\n";
    }
    if (roadmap) {
      context += `--- LATEST RECOVERY ROADMAP ---\n${JSON.stringify(roadmap.actions, null, 2)}\n`;
    }

    const anthropicApiKey = process.env.ANTHROPIC_API_KEY;
    if (!anthropicApiKey) {
      return NextResponse.json({
        reply: `Thank you for your question. The AI assistant is not configured yet (ANTHROPIC_API_KEY missing). Please set it up in .env.local to enable intelligent responses. 🙏`,
      });
    }

    try {
      const anthropic = new Anthropic({ apiKey: anthropicApiKey });

      // Build message history for Claude (last 10 messages max to stay within limits)
      const recentHistory = history.slice(-10).map((msg: { role: string; content: string }) => ({
        role: msg.role as "user" | "assistant",
        content: msg.content,
      }));

      const response = await anthropic.messages.create({
        model: "claude-sonnet-4-20250514",
        max_tokens: 1024,
        temperature: 0,
        system: `${SYSTEM_PROMPT}\n\n--- PATIENT CONTEXT ---\n${context}`,
        messages: [
          ...recentHistory,
          { role: "user", content: message },
        ],
      });

      const textBlock = response.content.find((b) => b.type === "text");
      return NextResponse.json({ reply: textBlock?.text || "I'm sorry, I couldn't process that." });

    } catch (aiError) {
      console.error("Claude chat error:", aiError);
      return NextResponse.json({
        reply: "I'm sorry, I'm having trouble right now. Please try again in a moment. 🙏",
      });
    }

  } catch (error) {
    console.error("Chat error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

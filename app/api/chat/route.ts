import { NextResponse } from "next/server";

/**
 * POST /api/chat
 *
 * Accepts { message: string, history: [{ role, content }] }
 * Flow (to be implemented):
 *   1. Convert message to vector embedding (OpenAI text-embedding-3-small)
 *   2. Search report_embeddings in Supabase with vector similarity
 *   3. Attach top-k context chunks to Claude system prompt
 *   4. Call Claude with strict medical chatbot system prompt
 *   5. Return { reply: string }
 *
 * System prompt constraint:
 *   "You are a medical information assistant. You may only discuss topics
 *    related to the user's uploaded medical reports and general health
 *    information. If asked about anything outside of health and medicine,
 *    say: I can only help with health-related questions. If asked for
 *    specific medical advice beyond what is in the reports, say: Please
 *    consult your doctor for personalised advice."
 */
export async function POST(request: Request) {
  try {
    const { message } = await request.json();

    if (!message) {
      return NextResponse.json(
        { error: "Message is required" },
        { status: 400 }
      );
    }

    // TODO: Implement RAG pipeline
    // 1. Embed message → vector
    // 2. Query Supabase report_embeddings
    // 3. Build Claude prompt with context
    // 4. Get response

    return NextResponse.json({
      reply: `Thank you for your question about "${message}". This is a stub response — connect Claude API with RAG context here. For now, please consult your doctor for personalised advice. 🙏`,
    });
  } catch (error) {
    console.error("Chat error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

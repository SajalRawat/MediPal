import { NextResponse } from "next/server";

/**
 * POST /api/upload-report
 *
 * Accepts a multipart form with a PDF/image file.
 * Flow (to be implemented):
 *   1. Save file to Supabase Storage at {user_id}/{timestamp}.pdf
 *   2. Extract text with pdf-parse
 *   3. If text < 100 chars, return error (scanned/image PDF)
 *   4. Call Claude (claude-sonnet-4-20250514, temperature=0) with strict JSON schema
 *   5. Save parsed_json to reports table
 *   6. Return { reportId }
 */
export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get("report");

    if (!file || !(file instanceof Blob)) {
      return NextResponse.json(
        { error: "No file provided" },
        { status: 400 }
      );
    }

    // TODO: Implement the upload + AI parsing pipeline
    // 1. Upload to Supabase Storage
    // 2. Extract text with pdf-parse
    // 3. Call Claude API with:
    //    - model: "claude-sonnet-4-20250514"
    //    - temperature: 0
    //    - System prompt: respond ONLY in valid JSON, no markdown fences
    //    - Schema: { parameters: [{ name, value, unit, status, hindi_summary, severity }],
    //               overall_summary_hindi, overall_summary_english }
    // 4. Save to Supabase reports table
    // 5. Return the report ID

    return NextResponse.json({
      reportId: "demo-1",
      message: "Report uploaded successfully (stub — connect backend here)",
    });
  } catch (error) {
    console.error("Upload error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { createServerSupabase } from "@/lib/supabase";
import Anthropic from "@anthropic-ai/sdk";

/**
 * POST /api/upload-report
 *
 * Flow:
 *   1. Authenticate user via Supabase session
 *   2. Upload PDF to Supabase Storage: reports/{user_id}/{timestamp}.pdf
 *   3. Extract text with pdf-parse
 *   4. If text < 100 chars → scanned image error
 *   5. Create report row with status 'processing'
 *   6. Call Claude (claude-sonnet-4-20250514, temp=0) with strict JSON schema
 *   7. Save parsed_json, set status to 'done'
 *   8. Return { reportId }
 */
export async function POST(request: Request) {
  try {
    const cookieStore = await cookies();
    const supabase = createServerSupabase(cookieStore);

    // 1. Authenticate
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // 2. Get file from FormData
    const formData = await request.formData();
    const file = formData.get("report");
    if (!file || !(file instanceof Blob)) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    // Upload to Supabase Storage: {user_id}/{timestamp}.pdf
    const timestamp = Date.now();
    const filePath = `${user.id}/${timestamp}.pdf`;
    const fileBuffer = Buffer.from(await file.arrayBuffer());

    const { error: uploadError } = await supabase.storage
      .from("reports")
      .upload(filePath, fileBuffer, {
        contentType: file.type || "application/pdf",
        upsert: false,
      });

    if (uploadError) {
      console.error("Storage upload error:", uploadError);
      return NextResponse.json({ error: "Failed to upload file" }, { status: 500 });
    }

    // 3. Extract text with pdf-parse
    let rawText = "";
    try {
      const pdfData = await pdfParse(fileBuffer);
      rawText = pdfData.text;
    } catch (pdfError) {
      console.error("PDF parse error:", pdfError);
    }

    // 4. Check for scanned image PDF
    if (rawText.trim().length < 100) {
      // Still create the report but with error status
      const { data: report } = await supabase
        .from("reports")
        .insert({
          user_id: user.id,
          file_path: filePath,
          raw_text: rawText,
          status: "error",
          error_message: "This appears to be a scanned image. Please upload a digital PDF.",
        })
        .select("id")
        .single();

      return NextResponse.json({
        error: "This appears to be a scanned image. Please upload a digital PDF.",
        reportId: report?.id,
      }, { status: 422 });
    }

    // 5. Create report row with status 'processing'
    const { data: report, error: insertError } = await supabase
      .from("reports")
      .insert({
        user_id: user.id,
        file_path: filePath,
        raw_text: rawText,
        status: "processing",
      })
      .select("id")
      .single();

    if (insertError || !report) {
      console.error("Report insert error:", insertError);
      return NextResponse.json({ error: "Failed to create report" }, { status: 500 });
    }

    // 6. Call Claude API
    const anthropicApiKey = process.env.ANTHROPIC_API_KEY;
    if (!anthropicApiKey) {
      // If no API key configured, return the report ID with processing status
      // The user can configure the key later
      return NextResponse.json({
        reportId: report.id,
        message: "Report saved. ANTHROPIC_API_KEY not configured — AI analysis skipped.",
      });
    }

    try {
      const anthropic = new Anthropic({ apiKey: anthropicApiKey });

      const response = await anthropic.messages.create({
        model: "claude-sonnet-4-20250514",
        max_tokens: 4096,
        temperature: 0,
        system: `You are a medical report analyser. You ONLY respond in valid JSON. Never add explanation text outside the JSON. Never wrap in markdown code fences. Never add any preamble.

Analyse the medical report text and extract all test parameters. For each parameter, provide:
- name: the test parameter name
- value: the numeric or text value
- unit: the measurement unit
- status: "normal", "low", or "high" based on standard reference ranges
- hindi_summary: a 1-2 line plain Hindi explanation of what this means for the patient
- severity: "ok" (normal), "watch" (needs monitoring), or "urgent" (needs immediate attention)

Also provide:
- overall_summary_hindi: a 2-3 line Hindi summary of the entire report
- overall_summary_english: a 2-3 line English summary of the entire report

Return ONLY this JSON schema:
{
  "parameters": [{ "name": "", "value": "", "unit": "", "status": "normal|low|high", "hindi_summary": "", "severity": "ok|watch|urgent" }],
  "overall_summary_hindi": "",
  "overall_summary_english": ""
}`,
        messages: [
          {
            role: "user",
            content: `Extract all blood test parameters from this report:\n\n${rawText}`,
          },
        ],
      });

      // Extract text content from Claude response
      const textBlock = response.content.find((b) => b.type === "text");
      const responseText = textBlock ? textBlock.text : "";

      // Parse the JSON response
      const parsedJson = JSON.parse(responseText);

      // 7. Update report with parsed data
      await supabase
        .from("reports")
        .update({
          parsed_json: parsedJson,
          status: "done",
        })
        .eq("id", report.id);

      return NextResponse.json({ reportId: report.id });

    } catch (aiError) {
      console.error("Claude API error:", aiError);

      // Set report status to error
      await supabase
        .from("reports")
        .update({
          status: "error",
          error_message: aiError instanceof Error ? aiError.message : "AI analysis failed",
        })
        .eq("id", report.id);

      return NextResponse.json({
        reportId: report.id,
        error: "AI analysis failed. The report has been saved and you can retry later.",
      }, { status: 500 });
    }

  } catch (error) {
    console.error("Upload error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

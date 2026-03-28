import { NextResponse } from "next/server";

/**
 * POST /api/roadmap
 *
 * Accepts { report_id: string }
 * Flow (to be implemented):
 *   1. Fetch parsed_json from reports table
 *   2. Fetch user profile from profiles table
 *   3. Call Claude (claude-sonnet-4-20250514, temperature=0) with report + profile
 *   4. Schema: { actions: [{ action, category: 'home'|'lifestyle'|'doctor', priority: 1|2|3, hindi }] }
 *   5. Constraint: Claude must NOT suggest specific drug names/dosages
 *   6. Save to roadmaps table
 *   7. Return the actions array
 *
 * For family view: pass is_family_view=true and target_name='Papa'
 *   - Claude rewrites first-person to third-person
 */
export async function POST(request: Request) {
  try {
    const { report_id } = await request.json();

    if (!report_id) {
      return NextResponse.json(
        { error: "report_id is required" },
        { status: 400 }
      );
    }

    // TODO: Implement Claude call with report + profile data

    return NextResponse.json({
      actions: [
        { action: "Reduce sugar intake", category: "lifestyle", priority: 1, hindi: "Cheeni kam khaayein" },
        { action: "Get thyroid rechecked in 6 weeks", category: "doctor", priority: 1, hindi: "6 hafte baad thyroid check karayein" },
      ],
      message: "Stub response — connect Claude API here",
    });
  } catch (error) {
    console.error("Roadmap error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

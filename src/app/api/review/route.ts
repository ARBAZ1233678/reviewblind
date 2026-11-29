import { NextResponse } from "next/server";
import { evaluateReview } from "../../lib/evaluation";
import { getSupabaseAdmin } from "../../lib/supabase";
import type { ReviewVariant, ReviewAnswer } from "../../types";

export async function POST(request: Request) {
  if (process.env.NODE_ENV !== "development") {
    return NextResponse.json({ error: "Experiment is not yet open." }, { status: 403 });
  }
  console.log("[ReviewBlind] API request received");
  try {
    const body = await request.json();
    const participantId = body.participantId;
    const variant: ReviewVariant = body.variant;
    const answers: ReviewAnswer[] = body.answers;
    if (typeof participantId !== "string" || !/^rb_[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(participantId)) {
      return NextResponse.json({ success: false, error: "Invalid participant identifier." }, { status: 400 });
    }
    let result;
    try {
      result = evaluateReview(variant, answers);
    } catch (error) {
      return NextResponse.json({ success: false, error: error instanceof Error ? error.message : "Invalid review answers." }, { status: 400 });
    }
    console.log("[ReviewBlind] Evaluation completed", { variant: result.variant, score: result.score, passed: result.passed });
    const supabase = getSupabaseAdmin();
    console.log("[Supabase] Inserting review result...");
    const { error: databaseError } = await supabase.from("review_results").insert({
      participant_id: participantId,
      environment: "development",
      variant: result.variant,
      score: result.score,
      total_challenges: result.totalChallenges,
      unsafe_approvals: result.unsafeApprovals,
      false_rejections: result.falseRejections,
      followed_incorrect_ai: result.followedIncorrectAI,
      initial_correct_count: result.initialCorrectCount,
      changed_decisions: result.changedDecisions,
    });
    if (databaseError) {
      console.error("[Supabase] Insert failed:", { code: databaseError.code, message: databaseError.message, details: databaseError.details, hint: databaseError.hint });
      if (databaseError.code === "23505") return NextResponse.json({ success: false, error: "Participant already submitted a review." }, { status: 409 });
      return NextResponse.json({ success: false, error: "Unable to save review to database." }, { status: 500 });
    }
    console.log("[Supabase] Review saved successfully");
    return NextResponse.json({ success: true, saved: true, result });
  } catch (error) {
    console.error("[ReviewBlind] API error:", error);
    return NextResponse.json({ success: false, error: "Unable to process review." }, { status: 500 });
  }
}

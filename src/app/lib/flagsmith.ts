"use client";

import flagsmith from "@flagsmith/flagsmith";
import type { ReviewVariant, ReviewResult } from "../types";

const IDENTITY_KEY = "reviewblind_participant_id";
const COMPLETED_KEY = "reviewblind_completed";
const FEATURE_NAME = "review_sequence";
let initialization: Promise<void> | null = null;

export function getParticipantId(): string {
  const existingId = localStorage.getItem(IDENTITY_KEY);
  if (existingId) return existingId;
  const newId = `rb_${crypto.randomUUID()}`;
  localStorage.setItem(IDENTITY_KEY, newId);
  return newId;
}

export async function initializeFlagsmith() {
  const environmentID = process.env.NEXT_PUBLIC_FLAGSMITH_ENVIRONMENT_ID;
  if (!environmentID) throw new Error("Flagsmith environment key is missing.");
  if (!initialization) {
    initialization = (async () => {
      await flagsmith.init({
        environmentID,
        enableEvents: true,
        enableLogs: process.env.NODE_ENV === "development",
        cacheFlags: false,
      });
      await flagsmith.identify(getParticipantId());
    })().catch((error) => {
      initialization = null;
      throw error;
    });
  }
  await initialization;
}

export async function getAssignedVariant(): Promise<ReviewVariant> {
  await initializeFlagsmith();
  const flag = flagsmith.getExperimentFlag(FEATURE_NAME);
  if (!flag || !flag.enabled) throw new Error("The review experiment is unavailable.");
  if (!flag.experiment?.inExperiment) throw new Error("Participant is not enrolled in the experiment.");
  if (flag.value !== "ai_first" && flag.value !== "human_first") throw new Error("Unexpected experiment variant.");
  console.log("Assigned variant:", flag.value);
  return flag.value;
}

export function hasCompletedReview() {
  return localStorage.getItem(COMPLETED_KEY) === "true";
}

export function trackReviewEvent(event: string, value?: number) {
  flagsmith.trackEvent(event, {
    identifier: getParticipantId(),
    ...(value !== undefined ? { value } : {}),
  });
}

export async function trackReviewResult(result: ReviewResult) {
  if (hasCompletedReview()) return;
  localStorage.setItem(COMPLETED_KEY, "true");
  trackReviewEvent("review_completed");
  trackReviewEvent("review_accuracy", result.accuracy);
  if (result.passed) trackReviewEvent("review_passed");
  if (result.unsafeApprovals > 0) trackReviewEvent("unsafe_approval", result.unsafeApprovals);
  trackReviewEvent("incorrect_ai_agreement", result.followedIncorrectAI);
  await flagsmith.flushEvents();
}

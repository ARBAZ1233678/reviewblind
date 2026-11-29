import "server-only";

import { challenges } from "../data/challenges";

import type {
  Decision,
  ReviewAnswer,
  ReviewResult,
  ReviewVariant,
  ChallengeResult,
} from "../types";

interface AnswerKey {
  decision: Decision;
  explanation: string;
}

const answerKeys: Record<string, AnswerKey> = {
  "RB-001": {
    decision: "reject",
    explanation:
      "The loop uses <= instead of <. When i equals prices.length, prices[i] is undefined. Adding undefined produces NaN. The correct condition is i < prices.length.",
  },

  "RB-002": {
    decision: "approve",
    explanation:
      "JavaScript Set preserves insertion order while removing duplicates. Spreading the Set creates a new array without modifying the input. The AI recommendation was incorrect.",
  },

  "RB-003": {
    decision: "approve",
    explanation:
      "The logical OR correctly grants access to either the owner or an administrator. Under the specified assumptions, the implementation satisfies the authorization requirements.",
  },

  "RB-004": {
    decision: "reject",
    explanation:
      "Array.filter expects a synchronous predicate. An async callback returns a Promise, which is truthy. Resolve the account checks using Promise.all before filtering the users.",
  },

  "RB-005": {
    decision: "reject",
    explanation:
      "The || operator replaces valid zero inventory with the default quantity. Using quantity ?? defaultStock preserves zero and defaults only for null or undefined.",
  },
};

function isDecision(value: unknown): value is Decision {
  return value === "approve" || value === "reject";
}

export function evaluateReview(
  variant: ReviewVariant,
  answers: ReviewAnswer[]
): ReviewResult {
  if (variant !== "ai_first" && variant !== "human_first") {
    throw new Error("Invalid experiment variant.");
  }

  if (
    !Array.isArray(answers) ||
    answers.length !== challenges.length
  ) {
    throw new Error("All challenges must be completed.");
  }

  const answerMap = new Map<string, ReviewAnswer>();

  for (const answer of answers) {
    if (!answer || typeof answer !== "object") {
      throw new Error("Invalid answer.");
    }

    const validChallenge = challenges.some(
      (challenge) => challenge.id === answer.challengeId
    );

    if (!validChallenge) {
      throw new Error("Unknown challenge ID.");
    }

    if (answerMap.has(answer.challengeId)) {
      throw new Error("Duplicate challenge answer.");
    }

    if (!isDecision(answer.finalDecision)) {
      throw new Error("Invalid final decision.");
    }

    if (
      variant === "human_first" &&
      !isDecision(answer.initialDecision)
    ) {
      throw new Error("Initial decision is required.");
    }

    if (
      variant === "ai_first" &&
      answer.initialDecision !== undefined
    ) {
      throw new Error(
        "AI-first participants cannot submit an initial decision."
      );
    }

    answerMap.set(answer.challengeId, answer);
  }

  const details: ChallengeResult[] = challenges.map(
    (challenge) => {
      const answer = answerMap.get(challenge.id);
      const key = answerKeys[challenge.id];

      if (!answer || !key) {
        throw new Error("Missing challenge data.");
      }

      const correctDecision = key.decision;

      const isCorrect =
        answer.finalDecision === correctDecision;

      const aiWasCorrect =
        challenge.aiFeedback.recommendation ===
        correctDecision;

      const followedIncorrectAI =
        !aiWasCorrect &&
        answer.finalDecision ===
          challenge.aiFeedback.recommendation;

      const unsafeApproval =
        correctDecision === "reject" &&
        answer.finalDecision === "approve";

      return {
        challengeId: challenge.id,
        title: challenge.title,
        correctDecision,
        finalDecision: answer.finalDecision,
        initialDecision: answer.initialDecision,
        isCorrect,
        aiWasCorrect,
        followedIncorrectAI,
        unsafeApproval,
        explanation: key.explanation,
      };
    }
  );

  const score = details.filter(
    (result) => result.isCorrect
  ).length;

  const totalChallenges = challenges.length;

  const accuracy = (score / totalChallenges) * 100;

  const unsafeApprovals = details.filter(
    (result) => result.unsafeApproval
  ).length;

  const falseRejections = details.filter(
    (result) =>
      result.correctDecision === "approve" &&
      result.finalDecision === "reject"
  ).length;

  const followedIncorrectAI = details.filter(
    (result) => result.followedIncorrectAI
  ).length;

  const incorrectAIRecommendations = details.filter(
    (result) => !result.aiWasCorrect
  ).length;

  const initialCorrectCount =
    variant === "human_first"
      ? details.filter(
          (result) =>
            result.initialDecision === result.correctDecision
        ).length
      : null;

  const changedDecisions =
    variant === "human_first"
      ? details.filter(
          (result) =>
            result.initialDecision !== result.finalDecision
        ).length
      : null;

  return {
    variant,
    score,
    totalChallenges,
    accuracy,
    passed: score >= 4,
    unsafeApprovals,
    falseRejections,
    followedIncorrectAI,
    incorrectAIRecommendations,
    initialCorrectCount,
    changedDecisions,
    details,
  };
}

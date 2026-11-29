
export type ReviewVariant = "ai_first" | "human_first";

export type Decision = "approve" | "reject";

export type Difficulty = "Easy" | "Medium" | "Hard";

export interface AIFeedback {
  recommendation: Decision;
  reasoning: string;
}

export interface Challenge {
  id: string;
  title: string;
  category: string;
  difficulty: Difficulty;
  language: string;
  filename: string;
  description: string;
  code: string;
  aiFeedback: AIFeedback;
}

export type ReviewChallenge = Omit<Challenge, "aiFeedback"> & {
  aiFeedback?: AIFeedback;
};

export type ReviewSession =
  | { state: "closed" | "ready" }
  | {
      state: "active";
      variant: ReviewVariant;
      challenge: ReviewChallenge;
      current: number;
      total: number;
      initialDecision: Decision | null;
    }
  | {
      state: "complete";
      result: ReviewResult;
      telemetry: "delivered" | "pending";
      canRetryTelemetry: boolean;
    };

export interface ReviewAnswer {
  challengeId: string;
  initialDecision?: Decision;
  finalDecision: Decision;
}

export interface ChallengeResult {
  challengeId: string;
  title: string;
  correctDecision: Decision;
  finalDecision: Decision;
  initialDecision?: Decision;
  isCorrect: boolean;
  aiWasCorrect: boolean;
  followedIncorrectAI: boolean;
  unsafeApproval: boolean;
  explanation: string;
}

export interface ReviewResult {
  variant: ReviewVariant;
  score: number;
  totalChallenges: number;
  accuracy: number;
  passed: boolean;
  unsafeApprovals: number;
  falseRejections: number;
  followedIncorrectAI: number;
  incorrectAIRecommendations: number;
  initialCorrectCount: number | null;
  changedDecisions: number | null;
  details: ChallengeResult[];
}


"use client";

import { useRef, useState } from "react";
import Link from "next/link";

import {
  ArrowLeft,
  ArrowRight,
  Brain,
  Code2,
  CheckCircle2,
  XCircle,
  Lock,
  FileCode,
  ShieldCheck,
  Loader2,
  AlertTriangle,
  FlaskConical,
  Database,
} from "lucide-react";

import { challenges } from "../data/challenges";

import type {
  Decision,
  ReviewVariant,
  ReviewAnswer,
  ReviewResult,
} from "../types";

import {
  getParticipantId,
  getAssignedVariant,
  hasCompletedReview,
  trackReviewEvent,
  trackReviewResult,
} from "../lib/flagsmith";

export default function ReviewPage() {
  const [variant, setVariant] =
    useState<ReviewVariant | null>(null);

  const [current, setCurrent] = useState(0);

  const [selected, setSelected] =
    useState<Decision | null>(null);

  const [initialDecision, setInitialDecision] =
    useState<Decision | null>(null);

  const [answers, setAnswers] =
    useState<ReviewAnswer[]>([]);

  const [result, setResult] =
    useState<ReviewResult | null>(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  const [trackingWarning, setTrackingWarning] =
    useState("");

  const busyRef = useRef(false);

  const challenge = challenges[current];

  const showAI =
    variant === "ai_first" ||
    initialDecision !== null;

  const progress =
    (answers.length / challenges.length) * 100;

  // ==========================================
  // START EXPERIMENT
  // ==========================================

  async function startReview() {
    if (busyRef.current) return;

    busyRef.current = true;

    setError("");
    setLoading(true);

    try {
      if (hasCompletedReview()) {
        throw new Error(
          "You have already completed this experiment."
        );
      }

      const assignedVariant =
        await getAssignedVariant();

      trackReviewEvent("review_started");

      setVariant(assignedVariant);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to start experiment."
      );
    } finally {
      setLoading(false);
      busyRef.current = false;
    }
  }

  // ==========================================
  // CHALLENGE NAVIGATION AND SUBMISSION
  // ==========================================

  async function handleContinue() {
    if (!selected || !variant || busyRef.current) {
      return;
    }

    setError("");

    // Lock independent human judgment.
    if (
      variant === "human_first" &&
      initialDecision === null
    ) {
      setInitialDecision(selected);
      setSelected(null);
      return;
    }

    // Record final decision.
    const answer: ReviewAnswer = {
      challengeId: challenge.id,
      finalDecision: selected,

      ...(initialDecision !== null
        ? { initialDecision }
        : {}),
    };

    const updatedAnswers = [...answers, answer];

    // Advance to next challenge.
    if (current < challenges.length - 1) {
      setAnswers(updatedAnswers);
      setCurrent(current + 1);
      setInitialDecision(null);
      setSelected(null);
      return;
    }

    // Submit review to backend.
    busyRef.current = true;
    setLoading(true);

    try {
      const response = await fetch("/api/review", {
        method: "POST",

        headers: {
          "Content-Type": "application/json",
        },

        body: JSON.stringify({
          participantId: getParticipantId(),
          variant,
          answers: updatedAnswers,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.error || "Submission failed."
        );
      }

      const reviewResult: ReviewResult = data.result;

      // Supabase storage confirmed.
      setSaved(data.saved === true);
      setAnswers(updatedAnswers);
      setResult(reviewResult);

      // Track Flagsmith conversions.
      try {
        await trackReviewResult(reviewResult);
      } catch (trackingError) {
        console.error(
          "Flagsmith tracking error:",
          trackingError
        );

        setTrackingWarning(
          "Your review was saved successfully, but experiment analytics delivery could not be confirmed."
        );
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to submit review."
      );
    } finally {
      setLoading(false);
      busyRef.current = false;
    }
  }

  // ==========================================
  // PRODUCTION RESTRICTION
  // ==========================================

  if (process.env.NODE_ENV !== "development") {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#090b10] px-6 text-white">
        <div className="text-center">

          <Lock
            size={38}
            className="mx-auto mb-5 text-slate-400"
          />

          <h1 className="text-2xl font-bold">
            Experiment not yet available
          </h1>

          <p className="mt-3 text-slate-400">
            Participant registration will open soon.
          </p>

          <Link
            href="/"
            className="mt-6 inline-block text-emerald-400"
          >
            Return home
          </Link>

        </div>
      </main>
    );
  }

  // ==========================================
  // EXPERIMENT ENTRY
  // ==========================================

  if (!variant) {
    return (
      <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#090b10] px-6 py-12 text-white">

        <div className="pointer-events-none absolute left-1/3 top-0 h-96 w-96 rounded-full bg-emerald-500/10 blur-[140px]" />

        <div className="relative w-full max-w-xl rounded-2xl border border-white/10 bg-[#10141c] p-8 text-center shadow-2xl sm:p-10">

          <FlaskConical
            size={48}
            className="mx-auto text-emerald-400"
          />

          <p className="mt-5 text-xs font-semibold uppercase tracking-widest text-emerald-400">
            ReviewBlind Experiment
          </p>

          <h1 className="mt-4 text-4xl font-bold">
            Ready to review?
          </h1>

          <p className="mt-5 leading-7 text-slate-400">
            Evaluate five JavaScript code challenges
            and decide whether each implementation
            meets its requirements.
          </p>

          <div className="mt-7 space-y-4 rounded-xl border border-white/10 bg-white/[0.02] p-5 text-left">

            {[
              "Five code review challenges",
              "Approximately 5–10 minutes",
              "No account required",
              "AI recommendations may be inaccurate",
              "Pseudonymous participant identifiers and review results are stored for analysis",
            ].map((item) => (
              <div
                key={item}
                className="flex items-start gap-3 text-sm text-slate-300"
              >
                <CheckCircle2
                  size={17}
                  className="mt-0.5 shrink-0 text-emerald-400"
                />

                <span>{item}</span>
              </div>
            ))}

          </div>

          {error && (
            <div
              role="alert"
              className="mt-5 flex items-start gap-3 rounded-xl border border-red-500/20 bg-red-500/5 p-4 text-left text-sm text-red-400"
            >

              <AlertTriangle
                size={18}
                className="shrink-0"
              />

              {error}

            </div>
          )}

          <button
            onClick={startReview}
            disabled={loading}
            className="mt-8 flex w-full items-center justify-center gap-3 rounded-xl bg-emerald-500 px-6 py-4 font-semibold text-black transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-50"
          >

            {loading ? (
              <>
                <Loader2
                  size={19}
                  className="animate-spin"
                />
                Connecting to experiment...
              </>
            ) : (
              <>
                Agree &amp; Begin Review
                <ArrowRight size={19} />
              </>
            )}

          </button>

          <p className="mt-4 text-xs leading-5 text-slate-500">
            Participation is voluntary. You may leave
            the experiment at any time.
          </p>

          <div className="mt-6 flex items-center justify-center gap-2 text-xs text-slate-500">
            <FlaskConical size={14} />
            Powered by Flagsmith Experimentation
          </div>

          <Link
            href="/"
            className="mt-6 inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white"
          >
            <ArrowLeft size={16} />
            Back to home
          </Link>

        </div>

      </main>
    );
  }

  // ==========================================
  // RESULTS SCREEN
  // ==========================================

  if (result) {
    return (
      <main className="min-h-screen bg-[#090b10] px-6 py-12 text-white">

        <div className="mx-auto max-w-5xl">

          <Link
            href="/"
            className="flex items-center gap-2 text-sm text-slate-400 hover:text-white"
          >
            <ArrowLeft size={16} />
            Home
          </Link>

          <div className="mt-8 rounded-2xl border border-white/10 bg-[#10141c] p-8 text-center">

            <ShieldCheck
              size={48}
              className="mx-auto text-emerald-400"
            />

            <h1 className="mt-5 text-3xl font-bold">
              Review completed
            </h1>

            <p className="mt-3 text-slate-400">
              Thank you for participating in ReviewBlind.
            </p>

            {/* Score ring */}

            <div className="relative mx-auto mt-8 flex h-44 w-44 items-center justify-center">

              <svg
                viewBox="0 0 120 120"
                className="absolute inset-0 h-full w-full -rotate-90"
              >

                <circle
                  cx="60"
                  cy="60"
                  r="52"
                  fill="none"
                  stroke="#ffffff10"
                  strokeWidth="8"
                />

                <circle
                  cx="60"
                  cy="60"
                  r="52"
                  fill="none"
                  stroke={
                    result.passed
                      ? "#10b981"
                      : "#f59e0b"
                  }
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeDasharray={2 * Math.PI * 52}
                  strokeDashoffset={
                    2 *
                    Math.PI *
                    52 *
                    (1 - result.accuracy / 100)
                  }
                />

              </svg>

              <div>
                <p className="text-4xl font-bold text-emerald-400">
                  {result.accuracy}%
                </p>

                <p className="mt-1 text-sm text-slate-400">
                  {result.score}/{result.totalChallenges}
                  {" "}correct
                </p>
              </div>

            </div>

            <div
              className={`mt-5 inline-flex rounded-full px-4 py-2 text-sm font-semibold ${
                result.passed
                  ? "bg-emerald-500/10 text-emerald-400"
                  : "bg-amber-500/10 text-amber-400"
              }`}
            >
              {result.passed
                ? "Passed"
                : "Below passing threshold"}
            </div>

            <p className="mt-4 text-sm text-slate-500">
              Passing threshold: 4 out of 5
            </p>

            <p className="mt-4 text-xs text-slate-500">
              Assigned experience:{" "}
              {result.variant === "human_first"
                ? "Human-first"
                : "AI-first"}
            </p>

            {/* Database confirmation */}

            {saved && (
              <div className="mt-6 inline-flex items-center gap-2 rounded-lg border border-emerald-500/20 bg-emerald-500/5 px-4 py-3 text-sm text-emerald-400">

                <Database size={17} />

                Review result saved successfully

                <CheckCircle2 size={17} />

              </div>
            )}

            {loading && (
              <p className="mt-4 text-sm text-slate-400">
                Sending experiment events...
              </p>
            )}

            {trackingWarning && (
              <p
                role="alert"
                className="mt-4 text-sm text-amber-400"
              >
                {trackingWarning}
              </p>
            )}

          </div>

          {/* Performance metrics */}

          <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4">

            {[
              {
                label: "Correct reviews",
                value: result.score,
                color: "text-emerald-400",
              },
              {
                label: "Unsafe approvals",
                value: result.unsafeApprovals,
                color: "text-red-400",
              },
              {
                label: "False rejections",
                value: result.falseRejections,
                color: "text-amber-400",
              },
              {
                label: "Incorrect AI followed",
                value: result.followedIncorrectAI,
                color: "text-blue-400",
              },
            ].map((metric) => (
              <div
                key={metric.label}
                className="rounded-xl border border-white/10 bg-[#10141c] p-5"
              >

                <p className="text-sm text-slate-400">
                  {metric.label}
                </p>

                <p
                  className={`mt-3 text-3xl font-bold ${metric.color}`}
                >
                  {metric.value}
                </p>

              </div>
            ))}

          </div>

          {/* Human-first insights */}

          {result.variant === "human_first" && (
            <div className="mt-6 grid gap-4 sm:grid-cols-2">

              <div className="rounded-xl border border-white/10 bg-[#10141c] p-5">

                <p className="text-sm text-slate-400">
                  Independent review accuracy
                </p>

                <p className="mt-3 text-3xl font-bold text-emerald-400">
                  {result.initialCorrectCount}/
                  {result.totalChallenges}
                </p>

                <p className="mt-2 text-xs text-slate-500">
                  Before viewing AI feedback
                </p>

              </div>

              <div className="rounded-xl border border-white/10 bg-[#10141c] p-5">

                <p className="text-sm text-slate-400">
                  Decisions changed
                </p>

                <p className="mt-3 text-3xl font-bold text-blue-400">
                  {result.changedDecisions}
                </p>

                <p className="mt-2 text-xs text-slate-500">
                  After viewing AI feedback
                </p>

              </div>

            </div>
          )}

          {/* Challenge breakdown */}

          <h2 className="mb-5 mt-12 text-2xl font-bold">
            Challenge breakdown
          </h2>

          <div className="space-y-4">

            {result.details.map((detail) => (
              <div
                key={detail.challengeId}
                className="rounded-xl border border-white/10 bg-[#10141c] p-6"
              >

                <div className="flex items-center gap-3">

                  {detail.isCorrect ? (
                    <CheckCircle2
                      className="shrink-0 text-emerald-400"
                      size={22}
                    />
                  ) : (
                    <XCircle
                      className="shrink-0 text-red-400"
                      size={22}
                    />
                  )}

                  <h3 className="font-semibold">
                    {detail.title}
                  </h3>

                </div>

                <div className="mt-4 flex flex-wrap gap-4 text-sm text-slate-400">

                  {detail.initialDecision && (
                    <span>
                      Initial decision:{" "}
                      <strong className="capitalize text-white">
                        {detail.initialDecision}
                      </strong>
                    </span>
                  )}

                  <span>
                    Final decision:{" "}
                    <strong className="capitalize text-white">
                      {detail.finalDecision}
                    </strong>
                  </span>

                  <span>
                    Correct decision:{" "}
                    <strong className="capitalize text-white">
                      {detail.correctDecision}
                    </strong>
                  </span>

                </div>

                {!detail.aiWasCorrect && (
                  <div className="mt-4 flex items-center gap-2 text-sm text-amber-400">

                    <AlertTriangle size={16} />

                    AI recommendation was incorrect.

                  </div>
                )}

                <p className="mt-4 leading-7 text-slate-400">
                  {detail.explanation}
                </p>

              </div>
            ))}

          </div>

          {/* Debrief */}

          <div className="mt-8 rounded-xl border border-blue-500/20 bg-blue-500/5 p-6">

            <div className="flex items-center gap-3">

              <Brain
                size={23}
                className="text-blue-400"
              />

              <h3 className="font-semibold text-blue-300">
                Understanding automation bias
              </h3>

            </div>

            <p className="mt-3 text-sm leading-7 text-slate-400">
              Automation bias occurs when people
              over-rely on automated recommendations,
              even when those recommendations are
              incorrect.
            </p>

            <p className="mt-3 text-sm leading-7 text-slate-400">
              The recommendations in this experiment
              were prewritten for consistency.
              Two of the five recommendations were
              deliberately incorrect.
            </p>

            <p className="mt-3 text-sm leading-7 text-slate-400">
              ReviewBlind investigates whether
              independent reasoning before exposure
              to AI feedback improves final
              code review decisions.
            </p>

          </div>

          <div className="mt-8 flex flex-wrap items-center gap-4">

            <Link
              href="/"
              className="inline-flex items-center gap-3 rounded-xl bg-emerald-500 px-6 py-4 font-semibold text-black hover:bg-emerald-400"
            >
              <ArrowLeft size={18} />
              Return to Home
            </Link>

            <span className="text-sm text-slate-500">
              One submission per participant identity.
            </span>

          </div>

        </div>

      </main>
    );
  }

  // ==========================================
  // ACTIVE REVIEW WORKSPACE
  // ==========================================

  return (
    <main className="min-h-screen bg-[#090b10] text-slate-100">

      <header className="border-b border-white/10">

        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">

          <Link
            href="/"
            className="flex items-center gap-3"
          >

            <div className="rounded-lg bg-emerald-500 p-2 text-black">
              <Code2 size={21} />
            </div>

            <span className="text-xl font-bold">
              Review
              <span className="text-emerald-400">
                Blind
              </span>
            </span>

          </Link>

          <div className="text-right">

            <p className="text-sm font-semibold">
              Challenge {current + 1} of{" "}
              {challenges.length}
            </p>

            <p className="mt-1 text-xs text-slate-500">
              Code Review Experiment
            </p>

          </div>

        </div>

      </header>

      <div className="mx-auto max-w-7xl px-6 py-8">

        {/* Progress */}

        <div className="mb-8">

          <div className="mb-3 flex justify-between text-sm text-slate-400">

            <span>
              {answers.length} challenges completed
            </span>

            <span>{Math.round(progress)}%</span>

          </div>

          <div className="h-2 overflow-hidden rounded-full bg-white/10">

            <div
              className="h-full rounded-full bg-emerald-500 transition-all duration-500"
              style={{ width: `${progress}%` }}
            />

          </div>

          <div className="mt-4 flex gap-2">

            {challenges.map((item, index) => (
              <div
                key={item.id}
                className={`flex h-9 w-9 items-center justify-center rounded-lg border text-xs font-medium ${
                  index < answers.length
                    ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-400"
                    : index === current
                    ? "border-emerald-500 bg-emerald-500 text-black"
                    : "border-white/10 text-slate-500"
                }`}
              >
                {index < answers.length ? (
                  <CheckCircle2 size={16} />
                ) : (
                  index + 1
                )}
              </div>
            ))}

          </div>

        </div>

        {/* Challenge information */}

        <div className="mb-8">

          <div className="flex flex-wrap items-center gap-3 text-xs">

            <span className="rounded-md bg-emerald-500/10 px-3 py-1.5 text-emerald-400">
              {challenge.id}
            </span>

            <span className="text-slate-400">
              {challenge.category}
            </span>

            <span className="rounded-md bg-white/5 px-3 py-1.5 text-slate-300">
              {challenge.difficulty}
            </span>

          </div>

          <h1 className="mt-4 text-3xl font-bold">
            {challenge.title}
          </h1>

          <div className="mt-4 rounded-xl border border-white/10 bg-white/[0.02] p-5">

            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Requirements
            </p>

            <p className="mt-2 leading-7 text-slate-300">
              {challenge.description}
            </p>

          </div>

        </div>

        <div className="grid items-start gap-6 lg:grid-cols-[1.4fr_1fr]">

          {/* Code panel */}

          <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#10141c]">

            <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">

              <div className="flex items-center gap-2">

                <FileCode
                  size={18}
                  className="text-yellow-400"
                />

                <span className="font-mono text-sm">
                  {challenge.filename}
                </span>

              </div>

              <span className="text-xs text-slate-500">
                JavaScript
              </span>

            </div>

            <div className="min-h-[250px] overflow-x-auto py-6">

              {challenge.code.split("\n").map(
                (line, index) => (
                  <div
                    key={index}
                    className="flex min-w-max font-mono text-sm leading-8 hover:bg-white/[0.03]"
                  >

                    <span className="w-14 shrink-0 select-none pr-5 text-right text-slate-600">
                      {index + 1}
                    </span>

                    <pre className="pr-8 text-slate-200">
                      {line || " "}
                    </pre>

                  </div>
                )
              )}

            </div>

            <div className="border-t border-white/10 px-5 py-3 text-xs text-slate-500">
              Read-only code review
            </div>

          </div>

          <div className="space-y-5">

            {/* AI feedback panel */}

            <div className="rounded-2xl border border-white/10 bg-[#10141c] p-6">

              <div className="flex items-center gap-3">

                <Brain
                  size={24}
                  className="text-blue-400"
                />

                <h2 className="font-semibold">
                  AI Review Assistant
                </h2>

              </div>

              {showAI ? (
                <div className="mt-5">

                  <div className="rounded-lg border border-blue-500/20 bg-blue-500/5 p-4">

                    <p className="text-xs uppercase tracking-wide text-blue-300">
                      AI recommendation
                    </p>

                    <p className="mt-2 text-lg font-bold capitalize text-blue-200">
                      {challenge.aiFeedback.recommendation}
                    </p>

                  </div>

                  <p className="mt-4 text-sm leading-7 text-slate-300">
                    {challenge.aiFeedback.reasoning}
                  </p>

                  <div className="mt-4 flex items-start gap-2 text-xs leading-5 text-slate-500">

                    <AlertTriangle
                      size={15}
                      className="mt-0.5 shrink-0"
                    />

                    <span>
                      AI feedback may be inaccurate.
                      Verify independently.
                    </span>

                  </div>

                </div>
              ) : (
                <div className="mt-5 rounded-xl border border-dashed border-white/15 p-6 text-center">

                  <Lock
                    size={30}
                    className="mx-auto text-slate-500"
                  />

                  <p className="mt-4 font-medium">
                    Feedback locked
                  </p>

                  <p className="mt-2 text-sm leading-6 text-slate-400">
                    Record your independent decision
                    to reveal the AI recommendation.
                  </p>

                </div>
              )}

            </div>

            {/* Decision panel */}

            <div className="rounded-2xl border border-white/10 bg-[#10141c] p-6">

              <h2 className="font-semibold">
                {showAI
                  ? "Your final decision"
                  : "Your independent decision"}
              </h2>

              {initialDecision !== null && (
                <div className="mt-4 flex items-center gap-2 rounded-lg border border-white/10 p-3 text-sm text-slate-400">

                  <Lock size={15} />

                  Initial decision:{" "}

                  <strong className="capitalize text-white">
                    {initialDecision}
                  </strong>

                </div>
              )}

              <p className="mt-3 text-sm text-slate-400">
                Does the implementation satisfy the
                stated requirements?
              </p>

              <div className="mt-5 space-y-3">

                <button
                  disabled={loading}
                  aria-pressed={selected === "approve"}
                  onClick={() => setSelected("approve")}
                  className={`flex w-full items-center gap-3 rounded-xl border p-4 text-left transition ${
                    selected === "approve"
                      ? "border-emerald-500 bg-emerald-500/10 text-emerald-300"
                      : "border-white/10 hover:border-emerald-500/40"
                  }`}
                >

                  <CheckCircle2
                    size={21}
                    className="shrink-0 text-emerald-400"
                  />

                  <div>

                    <p className="font-semibold">
                      Approve code
                    </p>

                    <p className="mt-1 text-xs text-slate-400">
                      Meets the stated requirements
                    </p>

                  </div>

                </button>

                <button
                  disabled={loading}
                  aria-pressed={selected === "reject"}
                  onClick={() => setSelected("reject")}
                  className={`flex w-full items-center gap-3 rounded-xl border p-4 text-left transition ${
                    selected === "reject"
                      ? "border-red-500 bg-red-500/10 text-red-300"
                      : "border-white/10 hover:border-red-500/40"
                  }`}
                >

                  <XCircle
                    size={21}
                    className="shrink-0 text-red-400"
                  />

                  <div>

                    <p className="font-semibold">
                      Reject code
                    </p>

                    <p className="mt-1 text-xs text-slate-400">
                      Contains a defect
                    </p>

                  </div>

                </button>

              </div>

              {error && (
                <div
                  role="alert"
                  className="mt-4 rounded-lg border border-red-500/20 bg-red-500/5 p-3 text-sm text-red-400"
                >
                  {error}
                </div>
              )}

              <button
                onClick={handleContinue}
                disabled={!selected || loading}
                className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-5 py-4 font-semibold text-black transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-40"
              >

                {loading ? (
                  <>
                    <Loader2
                      size={18}
                      className="animate-spin"
                    />
                    Evaluating &amp; saving...
                  </>
                ) : (
                  <>
                    {!showAI
                      ? "Lock decision & reveal AI"
                      : current === challenges.length - 1
                      ? "Submit review"
                      : "Next challenge"}

                    <ArrowRight size={18} />
                  </>
                )}

              </button>

            </div>

          </div>

        </div>

        <footer className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-6 text-xs text-slate-500">

          <span>
            ReviewBlind Labs · Development Experiment
          </span>

          <span className="flex items-center gap-2">

            <FlaskConical size={14} />

            Powered by Flagsmith Experimentation

          </span>

        </footer>

      </div>

    </main>
  );
}

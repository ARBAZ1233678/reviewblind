import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import {
  ArrowLeft, ArrowUpRight, BarChart3, Brain, Code2, Database,
  FlaskConical, Users, Target, ShieldAlert, AlertTriangle, GitBranch,
  Activity, CheckCircle2, Loader2,
} from "lucide-react";
import { getSupabaseAdmin } from "../lib/supabase";

type Variant = "ai_first" | "human_first";
interface AnalyticsRow {
  variant: Variant;
  completed_reviews: number;
  passed_reviews: number;
  average_accuracy: number;
  unsafe_approvals: number;
  false_rejections: number;
  incorrect_ai_followed: number;
  average_initial_accuracy: number | null;
  total_changed_decisions: number;
}

function emptyGroup(variant: Variant): AnalyticsRow {
  return {
    variant, completed_reviews: 0, passed_reviews: 0, average_accuracy: 0,
    unsafe_approvals: 0, false_rejections: 0, incorrect_ai_followed: 0,
    average_initial_accuracy: null, total_changed_decisions: 0,
  };
}
function rate(numerator: number, denominator: number): number {
  return denominator > 0 ? (numerator / denominator) * 100 : 0;
}
function percent(value: number | null): string {
  return value === null ? "—" : `${value.toFixed(1)}%`;
}
function signed(value: number): string {
  return `${value > 0 ? "+" : ""}${value.toFixed(1)}`;
}
function passRate(row: AnalyticsRow): number {
  return rate(row.passed_reviews, row.completed_reviews);
}

async function getAnalytics(environment: string): Promise<AnalyticsRow[]> {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase.rpc("get_review_analytics", {
    p_environment: environment,
  });
  if (error) {
    console.error("Analytics database error:", error.message);
    throw new Error("Unable to load analytics.");
  }
  return (data ?? []).map((row: AnalyticsRow) => ({
    variant: row.variant,
    completed_reviews: Number(row.completed_reviews),
    passed_reviews: Number(row.passed_reviews),
    average_accuracy: Number(row.average_accuracy),
    unsafe_approvals: Number(row.unsafe_approvals),
    false_rejections: Number(row.false_rejections),
    incorrect_ai_followed: Number(row.incorrect_ai_followed),
    average_initial_accuracy: row.average_initial_accuracy === null
      ? null : Number(row.average_initial_accuracy),
    total_changed_decisions: Number(row.total_changed_decisions),
  }));
}

function Comparison({ title, description, control, treatment }: {
  title: string;
  description: string;
  control: number | null;
  treatment: number | null;
}) {
  return (
    <div className="rounded-xl border border-white/10 bg-[#10141c] p-6">
      <h3 className="font-semibold text-white">{title}</h3>
      <p className="mt-2 text-xs leading-5 text-slate-500">{description}</p>
      <div className="mt-6 space-y-5">
        {[
          { label: "AI-first", value: control, color: "bg-slate-500" },
          { label: "Human-first", value: treatment, color: "bg-emerald-500" },
        ].map((item) => (
          <div key={item.label}>
            <div className="mb-2 flex justify-between text-sm">
              <span className="text-slate-400">{item.label}</span>
              <span className="font-semibold text-white">{percent(item.value)}</span>
            </div>
            <div className="h-3 overflow-hidden rounded-full bg-white/10"
              role="img" aria-label={`${item.label}: ${percent(item.value)}`}>
              <div className={`h-full rounded-full ${item.color}`}
                style={{ width: `${Math.min(100, Math.max(0, item.value ?? 0))}%` }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function LoadingDashboard() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#090b10] text-white">
      <div className="text-center">
        <Loader2 size={40} className="mx-auto animate-spin text-emerald-400" />
        <p className="mt-5 text-slate-400">Loading experiment analytics...</p>
      </div>
    </main>
  );
}

async function AnalyticsDashboard() {
  await connection();
  // Earlier Development-only dashboard. Do not remove this guard for deployment.
  if (process.env.NODE_ENV !== "development") {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#090b10] px-6 text-white">
        <div className="text-center">
          <FlaskConical size={40} className="mx-auto text-emerald-400" />
          <h1 className="mt-5 text-2xl font-bold">Analytics not publicly available</h1>
          <p className="mt-3 text-slate-400">Experiment findings will be published after data collection.</p>
          <Link href="/" className="mt-6 inline-block text-emerald-400">Return home</Link>
        </div>
      </main>
    );
  }
  let rows: AnalyticsRow[];
  try {
    rows = await getAnalytics("development");
  } catch {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#090b10] px-6 text-white">
        <div className="max-w-lg rounded-2xl border border-red-500/20 bg-[#10141c] p-8 text-center">
          <AlertTriangle size={40} className="mx-auto text-red-400" />
          <h1 className="mt-5 text-2xl font-bold">Unable to load analytics</h1>
          <p className="mt-4 text-slate-400">Verify the Supabase connection and get_review_analytics database function.</p>
          <Link href="/" className="mt-6 inline-block text-emerald-400">Return home</Link>
        </div>
      </main>
    );
  }
  const control = rows.find((row) => row.variant === "ai_first") ?? emptyGroup("ai_first");
  const treatment = rows.find((row) => row.variant === "human_first") ?? emptyGroup("human_first");
  const groups = [control, treatment];
  const total = control.completed_reviews + treatment.completed_reviews;
  const passed = control.passed_reviews + treatment.passed_reviews;
  const averageAccuracy = total > 0 ? (
    control.average_accuracy * control.completed_reviews +
    treatment.average_accuracy * treatment.completed_reviews
  ) / total : null;
  const unsafeApprovals = control.unsafe_approvals + treatment.unsafe_approvals;
  const falseRejections = control.false_rejections + treatment.false_rejections;
  const incorrectAI = control.incorrect_ai_followed + treatment.incorrect_ai_followed;
  const bothGroupsAvailable = control.completed_reviews > 0 && treatment.completed_reviews > 0;
  const passDifference = bothGroupsAvailable ? passRate(treatment) - passRate(control) : null;
  const accuracyDifference = bothGroupsAvailable ? treatment.average_accuracy - control.average_accuracy : null;
  const independentDifference = treatment.completed_reviews > 0 && treatment.average_initial_accuracy !== null
    ? treatment.average_accuracy - treatment.average_initial_accuracy : null;
  const metrics = [
    { title: "Completed reviews", value: total.toString(), description: "Unique stored submissions", icon: Users, color: "text-emerald-400" },
    { title: "Review pass rate", value: percent(total > 0 ? rate(passed, total) : null), description: `${passed} successful reviews`, icon: Target, color: "text-blue-400" },
    { title: "Average accuracy", value: percent(averageAccuracy), description: "Final review decisions", icon: Activity, color: "text-purple-400" },
    { title: "Incorrect AI agreement", value: percent(total > 0 ? rate(incorrectAI, total * 2) : null), description: "Across incorrect recommendations", icon: Brain, color: "text-amber-400" },
  ];

  return (
    <main className="min-h-screen bg-[#090b10] text-slate-100">
      <header className="border-b border-white/10">
        <nav className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-5">
          <Link href="/" className="flex items-center gap-3">
            <div className="rounded-lg bg-emerald-500 p-2 text-black"><Code2 size={23} /></div>
            <span className="text-xl font-bold">Review<span className="text-emerald-400">Blind</span></span>
          </Link>
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-2 rounded-full border border-amber-500/20 bg-amber-500/5 px-3 py-2 text-xs text-amber-400"><FlaskConical size={14} />Development</span>
            <Link href="/" className="flex items-center gap-2 text-sm text-slate-400 hover:text-white"><ArrowLeft size={16} />Home</Link>
          </div>
        </nav>
      </header>
      <div className="mx-auto max-w-7xl px-6 py-10">
        <div className="flex flex-wrap items-end justify-between gap-5">
          <div>
            <div className="flex items-center gap-2 text-sm font-medium text-emerald-400"><BarChart3 size={19} />EXPERIMENT INTELLIGENCE</div>
            <h1 className="mt-4 text-4xl font-bold tracking-tight">Experiment overview</h1>
            <p className="mt-3 text-slate-400">Human judgment, AI assistance and code review performance.</p>
          </div>
          <div className="flex items-center gap-2 rounded-lg border border-emerald-500/20 bg-emerald-500/5 px-4 py-3 text-sm text-emerald-400"><Database size={17} />Supabase connected<CheckCircle2 size={16} /></div>
        </div>
        <div className="mt-9 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {metrics.map((metric) => {
            const Icon = metric.icon;
            return (
              <div key={metric.title} className="rounded-2xl border border-white/10 bg-[#10141c] p-6">
                <div className="flex items-center justify-between"><Icon size={25} className={metric.color} /><ArrowUpRight size={17} className="text-slate-600" /></div>
                <p className="mt-6 text-sm text-slate-400">{metric.title}</p>
                <p className={`mt-3 text-4xl font-bold ${metric.color}`}>{metric.value}</p>
                <p className="mt-3 text-xs text-slate-500">{metric.description}</p>
              </div>
            );
          })}
        </div>
        <div className="mt-6 flex items-start gap-3 rounded-xl border border-amber-500/20 bg-amber-500/5 p-5">
          <AlertTriangle size={21} className="mt-1 shrink-0 text-amber-400" />
          <div><h3 className="font-semibold text-amber-400">Development data only</h3>
            <p className="mt-2 text-sm leading-6 text-slate-400">These statistics are based on completed test submissions, not independent research participants. Observed differences do not establish a statistically reliable winner.</p>
          </div>
        </div>
        <section className="mt-10 rounded-2xl border border-white/10 bg-[#10141c] p-6">
          <div className="flex items-center gap-3"><Users size={23} className="text-emerald-400" /><h2 className="text-xl font-semibold">Completed review distribution</h2></div>
          <p className="mt-2 text-sm text-slate-500">Distribution of completed submissions, not all Flagsmith exposures.</p>
          <div className="mt-7 flex h-10 overflow-hidden rounded-lg bg-white/10">
            {total > 0 && <>
              <div className="flex items-center justify-center overflow-hidden bg-slate-600 text-sm font-semibold" style={{ width: `${rate(control.completed_reviews, total)}%` }}>{control.completed_reviews > 0 ? control.completed_reviews : ""}</div>
              <div className="flex items-center justify-center overflow-hidden bg-emerald-500 text-sm font-semibold text-black" style={{ width: `${rate(treatment.completed_reviews, total)}%` }}>{treatment.completed_reviews > 0 ? treatment.completed_reviews : ""}</div>
            </>}
          </div>
          <div className="mt-5 grid grid-cols-2 gap-4">
            {groups.map((group) => <div key={group.variant}>
              <div className="flex items-center gap-2"><div className={`h-3 w-3 rounded-full ${group.variant === "ai_first" ? "bg-slate-500" : "bg-emerald-500"}`} /><span className="text-sm text-slate-400">{group.variant === "ai_first" ? "AI-first" : "Human-first"}</span></div>
              <p className="mt-2 text-2xl font-bold">{group.completed_reviews}</p>
              <p className="mt-1 text-xs text-slate-500">{percent(total > 0 ? rate(group.completed_reviews, total) : null)} of completed reviews</p>
            </div>)}
          </div>
        </section>
        <section className="mt-10">
          <h2 className="text-2xl font-bold">Variant performance</h2>
          <p className="mt-2 text-sm text-slate-400">Control versus independent human judgment.</p>
          <div className="mt-6 grid gap-5 md:grid-cols-2">
            <Comparison title="Review pass rate" description="Percentage of completed reviews scoring at least 4/5." control={control.completed_reviews > 0 ? passRate(control) : null} treatment={treatment.completed_reviews > 0 ? passRate(treatment) : null} />
            <Comparison title="Average review accuracy" description="Average proportion of correct final decisions." control={control.completed_reviews > 0 ? control.average_accuracy : null} treatment={treatment.completed_reviews > 0 ? treatment.average_accuracy : null} />
            <Comparison title="Unsafe approval rate" description="Defective implementations approved out of three defective challenges per review. Lower is better." control={control.completed_reviews > 0 ? rate(control.unsafe_approvals, control.completed_reviews * 3) : null} treatment={treatment.completed_reviews > 0 ? rate(treatment.unsafe_approvals, treatment.completed_reviews * 3) : null} />
            <Comparison title="Incorrect AI agreement" description="Incorrect recommendations followed out of two incorrect AI recommendations per review. Lower is better." control={control.completed_reviews > 0 ? rate(control.incorrect_ai_followed, control.completed_reviews * 2) : null} treatment={treatment.completed_reviews > 0 ? rate(treatment.incorrect_ai_followed, treatment.completed_reviews * 2) : null} />
          </div>
        </section>
        <section className="mt-10">
          <h2 className="text-2xl font-bold">Observed differences</h2>
          <p className="mt-2 text-sm text-slate-500">Human-first minus AI-first. Descriptive estimates only.</p>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {[{ label: "Pass rate difference", value: passDifference }, { label: "Accuracy difference", value: accuracyDifference }].map((item) => <div key={item.label} className="rounded-xl border border-white/10 bg-[#10141c] p-6">
              <p className="text-sm text-slate-400">{item.label}</p>
              <p className={`mt-4 text-4xl font-bold ${item.value === null || item.value === 0 ? "text-slate-300" : item.value > 0 ? "text-emerald-400" : "text-red-400"}`}>{item.value === null ? "—" : `${signed(item.value)} pp`}</p>
              <p className="mt-3 text-xs text-slate-500">{item.value === null ? "Both groups need completed reviews." : "Difference in percentage points."}</p>
            </div>)}
          </div>
        </section>
        <section className="mt-10">
          <div className="flex items-center gap-3"><Brain size={27} className="text-blue-400" /><h2 className="text-2xl font-bold">Automation bias insights</h2></div>
          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            {[
              { name: "Unsafe approvals", value: unsafeApprovals, icon: ShieldAlert, color: "text-red-400" },
              { name: "False rejections", value: falseRejections, icon: AlertTriangle, color: "text-amber-400" },
              { name: "Incorrect AI followed", value: incorrectAI, icon: Brain, color: "text-blue-400" },
            ].map((item) => {
              const Icon = item.icon;
              return <div key={item.name} className="rounded-xl border border-white/10 bg-[#10141c] p-6"><Icon size={25} className={item.color} /><p className="mt-5 text-sm text-slate-400">{item.name}</p><p className={`mt-3 text-3xl font-bold ${item.color}`}>{total > 0 ? item.value : "—"}</p></div>;
            })}
          </div>
        </section>
        <section className="mt-10 rounded-2xl border border-white/10 bg-[#10141c] p-6">
          <div className="flex items-center gap-3"><GitBranch size={24} className="text-purple-400" /><h2 className="text-xl font-semibold">Independent judgment analysis</h2></div>
          <p className="mt-3 text-sm text-slate-400">Human-first participants only. Compare their initial decisions with their final decisions after seeing AI feedback.</p>
          <div className="mt-7 grid grid-cols-2 gap-5 lg:grid-cols-4">
            {[
              { label: "Before AI", value: percent(treatment.average_initial_accuracy) },
              { label: "After AI", value: percent(treatment.completed_reviews > 0 ? treatment.average_accuracy : null) },
              { label: "Accuracy change", value: independentDifference === null ? "—" : `${signed(independentDifference)} pp` },
              { label: "Decisions changed", value: treatment.completed_reviews > 0 ? String(treatment.total_changed_decisions) : "—" },
            ].map((item) => <div key={item.label} className="rounded-xl bg-white/[0.03] p-5"><p className="text-xs text-slate-400">{item.label}</p><p className="mt-3 text-2xl font-bold text-purple-400">{item.value}</p></div>)}
          </div>
        </section>
        <section className="mt-10">
          <h2 className="text-2xl font-bold">Detailed experiment breakdown</h2>
          <div className="mt-6 overflow-x-auto rounded-2xl border border-white/10 bg-[#10141c]">
            <table className="w-full min-w-[600px] text-left text-sm">
              <thead className="border-b border-white/10 text-slate-400"><tr><th className="p-5 font-medium">Metric</th><th className="p-5 font-medium">AI-first</th><th className="p-5 font-medium text-emerald-400">Human-first</th></tr></thead>
              <tbody className="divide-y divide-white/5">
                {[
                  { label: "Completed reviews", a: control.completed_reviews, b: treatment.completed_reviews },
                  { label: "Passed reviews", a: control.passed_reviews, b: treatment.passed_reviews },
                  { label: "Pass rate", a: percent(control.completed_reviews ? passRate(control) : null), b: percent(treatment.completed_reviews ? passRate(treatment) : null) },
                  { label: "Average accuracy", a: percent(control.completed_reviews ? control.average_accuracy : null), b: percent(treatment.completed_reviews ? treatment.average_accuracy : null) },
                  { label: "Unsafe approvals", a: control.unsafe_approvals, b: treatment.unsafe_approvals },
                  { label: "False rejections", a: control.false_rejections, b: treatment.false_rejections },
                  { label: "Incorrect AI followed", a: control.incorrect_ai_followed, b: treatment.incorrect_ai_followed },
                ].map((item) => <tr key={item.label}><td className="p-5 text-slate-400">{item.label}</td><td className="p-5 font-medium">{item.a}</td><td className="p-5 font-medium">{item.b}</td></tr>)}
              </tbody>
            </table>
          </div>
        </section>
        <section className="mt-10 rounded-2xl border border-blue-500/20 bg-blue-500/5 p-6">
          <h2 className="text-lg font-semibold text-blue-300">Understanding these results</h2>
          <p className="mt-3 text-sm leading-7 text-slate-400">ReviewBlind compares two code review workflows using Flagsmith identity-based experiment assignment. Both groups receive the same five challenges and controlled AI recommendations.</p>
          <p className="mt-3 text-sm leading-7 text-slate-400">This dashboard measures completed reviews stored in Supabase. Flagsmith additionally measures exposed identities, including participants who never finish. Consequently, the pass rates shown on the two dashboards can differ.</p>
          <p className="mt-3 text-sm leading-7 text-slate-400">Statistical inference and winning variation decisions should be evaluated using the Flagsmith experiment dashboard, together with completion rates and sample size.</p>
          <a href="https://app.flagsmith.com/" target="_blank" rel="noopener noreferrer" className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-blue-300 hover:text-white">Open Flagsmith experiment dashboard<ArrowUpRight size={16} /></a>
        </section>
        <footer className="mt-12 flex flex-wrap justify-between gap-4 border-t border-white/10 py-6 text-xs text-slate-500"><span>ReviewBlind Labs · Toggle Wars 2026</span><span>Actual Supabase data · Refresh to update</span></footer>
      </div>
    </main>
  );
}

export default function AnalyticsPage() {
  return <Suspense fallback={<LoadingDashboard />}><AnalyticsDashboard /></Suspense>;
}

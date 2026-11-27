
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Brain,
  Code2,
  FlaskConical,
  GitFork,
  GitBranch,
  ShieldCheck,
  Terminal,
  Layers,
} from "lucide-react";

const features = [
  {
    icon: Code2,
    title: "Real-world code challenges",
    description:
      "Evaluate realistic code snippets, identify defects and make engineering decisions.",
  },
  {
    icon: Brain,
    title: "Understand automation bias",
    description:
      "Explore how the order of AI feedback influences independent human judgment.",
  },
  {
    icon: FlaskConical,
    title: "Powered by Flagsmith",
    description:
      "Compare two review experiences using controlled feature flag experimentation.",
  },
];

export default function Home() {
  return (
    <main className="min-h-screen bg-[#090b10] text-slate-100 selection:bg-emerald-500/30">

      {/* Navigation */}
      <header className="sticky top-0 z-50 border-b border-white/10 bg-[#090b10]/90 backdrop-blur-xl">
        <nav className="mx-auto flex h-20 max-w-7xl items-center justify-between px-6">

          <Link href="/" className="flex items-center gap-3">
            <div className="rounded-xl bg-emerald-500 p-2.5 text-black">
              <Code2 size={24} />
            </div>

            <span className="text-xl font-bold tracking-tight">
              Review<span className="text-emerald-400">Blind</span>
            </span>
          </Link>

          <div className="hidden items-center gap-8 text-sm text-slate-400 md:flex">
            <a href="#experiment" className="hover:text-white">
              Experiment
            </a>

            <a href="#how-it-works" className="hover:text-white">
              How it works
            </a>

            <a
              href="https://github.com/ARBAZ1233678/reviewblind"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 hover:text-white"
            >
              <GitFork size={17} />
              GitHub
            </a>
          </div>

          <Link
            href="/review"
            className="rounded-lg bg-white px-4 py-2.5 text-sm font-semibold text-black transition hover:bg-emerald-300"
          >
            Get Started
          </Link>

        </nav>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden">

        <div className="pointer-events-none absolute left-1/4 top-0 h-96 w-96 rounded-full bg-emerald-500/10 blur-[130px]" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-6 py-24 lg:grid-cols-2 lg:py-32">

          <div>
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-4 py-2 text-xs font-medium text-emerald-400">
              <FlaskConical size={15} />
              Toggle Wars 2026 · Track 01
            </div>

            <h1 className="text-5xl font-bold leading-[1.12] tracking-tight sm:text-6xl lg:text-7xl">
              Think first.
              <br />
              Review smarter.
              <br />
              <span className="bg-gradient-to-r from-emerald-300 to-teal-500 bg-clip-text text-transparent">
                Trust wisely.
              </span>
            </h1>

            <p className="mt-7 max-w-xl text-lg leading-8 text-slate-400">
              Does AI make developers better reviewers, or does
              it influence their judgment? ReviewBlind puts that
              question to the test through controlled
              experimentation.
            </p>

            <div className="mt-9 flex flex-wrap gap-4">
              <Link
                href="/review"
                className="flex items-center gap-3 rounded-xl bg-emerald-500 px-6 py-4 font-semibold text-black transition hover:bg-emerald-400"
              >
                Start Code Review
                <ArrowRight size={19} />
              </Link>

              <a
                href="#experiment"
                className="flex items-center gap-2 rounded-xl border border-white/15 px-6 py-4 text-sm font-medium transition hover:bg-white/5"
              >
                Explore Experiment
                <ArrowUpRight size={16} />
              </a>
            </div>

            <div className="mt-8 flex flex-wrap gap-5 text-xs text-slate-500">
              <span className="flex items-center gap-2">
                <ShieldCheck size={16} />
                No account required
              </span>

              <span className="flex items-center gap-2">
                <GitBranch size={16} />
                Controlled A/B testing
              </span>
            </div>
          </div>

          {/* Illustrative code editor */}
          <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#10141c] shadow-2xl">

            <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">

              <div className="flex gap-2">
                <span className="h-3 w-3 rounded-full bg-red-400" />
                <span className="h-3 w-3 rounded-full bg-amber-400" />
                <span className="h-3 w-3 rounded-full bg-emerald-400" />
              </div>

              <span className="font-mono text-xs text-slate-400">
                preview.js
              </span>

              <Terminal size={16} className="text-slate-500" />
            </div>

            <div className="overflow-x-auto p-6 font-mono text-sm leading-8">
              <div>
                <span className="mr-5 text-slate-600">01</span>
                <span className="text-purple-400">function </span>
                <span className="text-blue-300">getDiscount</span>
                <span>(price) {"{"}</span>
              </div>

              <div>
                <span className="mr-5 text-slate-600">02</span>
                <span className="text-slate-400">
                  {"  // Apply a discount"}
                </span>
              </div>

              <div>
                <span className="mr-5 text-slate-600">03</span>
                <span className="text-purple-400">
                  {"  return "}
                </span>
                <span>price * </span>
                <span className="text-orange-300">0.20</span>;
              </div>

              <div>
                <span className="mr-5 text-slate-600">04</span>
                {"}"}
              </div>
            </div>

            <div className="mx-5 mb-5 rounded-xl border border-blue-500/20 bg-blue-500/5 p-5">
              <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-blue-300">
                <Brain size={18} />
                AI Review Assistant
              </div>

              <p className="text-sm leading-6 text-slate-400">
                The function appears to calculate a discount.
                Check the intended return value before approving
                the implementation.
              </p>

              <div className="mt-4 text-xs text-slate-500">
                Illustrative preview · Not an experiment challenge
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-white/10 p-5">
              <span className="text-sm text-slate-400">
                Your judgment matters.
              </span>

              <span className="rounded-md border border-emerald-500/20 px-3 py-1.5 text-xs text-emerald-400">
                Human in the loop
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Project specifications */}
      <section className="border-y border-white/10 bg-white/[0.02]">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-8 px-6 py-10 md:grid-cols-4">
          {[
            ["05", "Code Challenges"],
            ["02", "Review Experiences"],
            ["50:50", "Traffic Allocation"],
            ["01", "Primary Success Metric"],
          ].map(([value, label]) => (
            <div key={label} className="text-center">
              <p className="text-3xl font-bold text-emerald-400">
                {value}
              </p>

              <p className="mt-2 text-sm text-slate-400">
                {label}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section
        id="how-it-works"
        className="mx-auto max-w-7xl scroll-mt-24 px-6 py-24"
      >
        <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-emerald-400">
          The experience
        </p>

        <h2 className="text-4xl font-bold tracking-tight">
          More than a code review.
        </h2>

        <p className="mt-4 text-slate-400">
          An experiment at the intersection of human judgment,
          AI assistance and software engineering.
        </p>

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {features.map((feature) => {
            const Icon = feature.icon;

            return (
              <div
                key={feature.title}
                className="rounded-2xl border border-white/10 bg-white/[0.025] p-7 transition hover:border-emerald-500/30"
              >
                <div className="mb-6 inline-flex rounded-xl bg-emerald-500/10 p-3 text-emerald-400">
                  <Icon size={25} />
                </div>

                <h3 className="text-xl font-semibold">
                  {feature.title}
                </h3>

                <p className="mt-3 leading-7 text-slate-400">
                  {feature.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Experiment */}
      <section
        id="experiment"
        className="scroll-mt-24 border-y border-white/10 bg-[#0d1117]"
      >
        <div className="mx-auto max-w-7xl px-6 py-24">

          <div className="flex items-center gap-2 text-sm text-emerald-400">
            <Layers size={18} />
            Experiment methodology
          </div>

          <h2 className="mt-4 text-4xl font-bold">
            Two experiences. One hypothesis.
          </h2>

          <p className="mt-4 max-w-2xl leading-7 text-slate-400">
            Participants are assigned to one of two review
            experiences. Both groups evaluate identical challenges
            and receive identical AI feedback, with only the order
            of interaction changing.
          </p>

          <div className="mt-10 grid gap-6 md:grid-cols-2">
            {[
              {
                name: "AI-first",
                label: "Control",
                steps: [
                  "View AI feedback",
                  "Inspect the code",
                  "Submit final decision",
                ],
              },
              {
                name: "Human-first",
                label: "Treatment",
                steps: [
                  "Inspect the code",
                  "Record independent judgment",
                  "View AI feedback",
                  "Submit final decision",
                ],
              },
            ].map((variant) => (
              <div
                key={variant.name}
                className="rounded-2xl border border-white/10 bg-[#10141c] p-7"
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-400">
                    {variant.label}
                  </span>

                  <span className="text-xl font-bold text-emerald-400">
                    50%
                  </span>
                </div>

                <h3 className="mt-3 text-2xl font-bold">
                  {variant.name}
                </h3>

                <div className="mt-6 space-y-3">
                  {variant.steps.map((step, index) => (
                    <div
                      key={step}
                      className="flex items-center gap-4 rounded-lg bg-white/5 p-3"
                    >
                      <span className="font-mono text-xs text-emerald-400">
                        0{index + 1}
                      </span>

                      <span className="text-sm text-slate-300">
                        {step}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-8 rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-6">
            <p className="text-sm font-semibold text-emerald-400">
              Research hypothesis
            </p>

            <p className="mt-2 leading-7 text-slate-300">
              Independent reasoning before exposure to AI feedback
              may improve final code review accuracy and reduce
              susceptibility to incorrect AI recommendations.
            </p>
          </div>

        </div>
      </section>

      {/* Final CTA */}
      <section className="mx-auto max-w-7xl px-6 py-24 text-center">
        <h2 className="text-4xl font-bold">
          How much do you trust AI?
        </h2>

        <p className="mt-4 text-slate-400">
          Put your engineering judgment to the test.
        </p>

        <Link
          href="/review"
          className="mt-8 inline-flex items-center gap-3 rounded-xl bg-emerald-500 px-7 py-4 font-semibold text-black hover:bg-emerald-400"
        >
          Begin Review
          <ArrowRight size={19} />
        </Link>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-8 text-sm text-slate-500">
          <span>© 2026 ReviewBlind Labs</span>

          <span>Built for Toggle Wars · Powered by Flagsmith</span>

          <a
            href="https://github.com/ARBAZ1233678/reviewblind"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-white"
          >
            <GitFork size={20} />
          </a>
        </div>
      </footer>

    </main>
  );
}

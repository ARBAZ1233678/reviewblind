import Link from "next/link";
import { Code2, ArrowLeft } from "lucide-react";

export default function ReviewPage() {
  return (
    <main className="flex min-h-screen items-center
      justify-center bg-[#090b10] px-6 text-white">

      <div className="w-full max-w-xl rounded-2xl
        border border-white/10 bg-[#10141c] p-10
        text-center">

        <Code2
          size={48}
          className="mx-auto mb-6 text-emerald-400"
        />

        <h1 className="text-3xl font-bold">
          Review Workspace
        </h1>

        <p className="mt-4 leading-7 text-slate-400">
          The experiment workspace is currently
          under development.
        </p>

        <Link
          href="/"
          className="mt-8 inline-flex items-center gap-2
            rounded-lg border border-white/10 px-5 py-3"
        >
          <ArrowLeft size={17} />
          Back to Home
        </Link>

      </div>

    </main>
  );
}
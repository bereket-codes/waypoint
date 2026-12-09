import Link from "next/link";
import { Compass } from "lucide-react";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-canvas px-6 text-center">
      <span className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-accent-soft text-accent">
        <Compass className="h-6 w-6" />
      </span>
      <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#A2A8B4]">
        404 · Off the map
      </p>
      <h1 className="mt-2 text-2xl font-semibold tracking-tight text-ink">This page isn&apos;t here</h1>
      <p className="mt-2 max-w-sm text-[13px] leading-relaxed text-muted">
        The page you were looking for may have moved. Head back to your workspace to keep tracking
        the search.
      </p>
      <Link
        href="/"
        className="mt-6 inline-flex h-10 items-center justify-center rounded-xl bg-accent px-4 text-sm font-medium text-white transition hover:bg-accent-hover"
      >
        Back to overview
      </Link>
    </div>
  );
}

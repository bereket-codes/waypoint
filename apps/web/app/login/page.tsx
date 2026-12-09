"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Compass, Loader2 } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [pending, setPending] = React.useState(false);

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    router.push("/dashboard");
  }

  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-5 py-5 sm:px-8">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-[11px] bg-gradient-to-br from-[#6E66F2] to-[#4F46D6] text-white shadow-[0_4px_10px_-4px_rgba(99,91,235,0.65)]">
            <Compass className="h-[19px] w-[19px]" strokeWidth={2.1} aria-hidden />
          </span>
          <span className="text-[15px] font-semibold tracking-[-0.01em] text-ink">Waypoint</span>
        </Link>
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-muted transition hover:text-ink"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to home
        </Link>
      </header>

      <main className="flex flex-1 items-center justify-center px-5 pb-16">
        <div className="w-full max-w-[400px]">
          <div className="rounded-2xl border border-line bg-surface p-6 shadow-card sm:p-7">
            <h1 className="text-[22px] font-semibold tracking-[-0.02em] text-ink">
              Sign in to Waypoint
            </h1>
            <p className="mt-1.5 text-[13px] leading-relaxed text-muted">
              Pick up where the search left off.
            </p>

            <form onSubmit={onSubmit} className="mt-6 space-y-4">
              <div>
                <label htmlFor="email" className="field-label">
                  Email
                </label>
                <input
                  id="email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="you@example.com"
                  className="field-input"
                />
              </div>
              <div>
                <label htmlFor="password" className="field-label">
                  Password
                </label>
                <input
                  id="password"
                  type="password"
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="••••••••"
                  className="field-input"
                />
              </div>

              <button
                type="submit"
                disabled={pending}
                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-accent text-[13.5px] font-medium text-white shadow-[0_8px_20px_-10px_rgba(99,91,235,0.9)] transition hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-70"
              >
                {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                Sign in
              </button>
            </form>

            <div className="mt-5 rounded-xl border border-line bg-[#FBFBFD] px-3.5 py-3">
              <p className="text-[11.5px] leading-relaxed text-muted">
                <span className="font-medium text-[#414655]">Demo access.</span> This is a sample
                workspace, so any email and password work. No account is created.
              </p>
            </div>
          </div>

          <p className="mt-4 text-center text-[12.5px] text-muted">
            Just looking around?{" "}
            <Link href="/dashboard" className="font-medium text-accent hover:text-accent-hover">
              Open the demo directly
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}

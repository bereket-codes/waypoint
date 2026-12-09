import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  BellRing,
  CalendarDays,
  Check,
  Compass,
  LayoutList,
  Search,
  Sparkles,
} from "lucide-react";

const FEATURES = [
  {
    icon: LayoutList,
    title: "One clear pipeline",
    body: "Move every role from saved to applied, interviewing and offer. No spreadsheet, no lost thread.",
  },
  {
    icon: CalendarDays,
    title: "Interviews in one place",
    body: "Keep every call, panel and take-home on a single timeline with the notes you need next.",
  },
  {
    icon: BellRing,
    title: "Follow-ups that surface",
    body: "Waypoint shows the follow-ups that are due today or already late, before they slip.",
  },
  {
    icon: BarChart3,
    title: "The shape of your search",
    body: "Weekly activity, response rate and pipeline mix, so you can see what is working.",
  },
  {
    icon: Search,
    title: "Find anything fast",
    body: "Search across companies, roles and notes. Filter by status, source or date in a click.",
  },
  {
    icon: Sparkles,
    title: "A demo that feels real",
    body: "Eighteen sample applications, interviews and follow-ups are ready the moment you open it.",
  },
];

const STEPS = [
  {
    title: "Add a role",
    body: "Save the company, the title and the link. It takes about twenty seconds.",
  },
  {
    title: "Move it forward",
    body: "Update the status as you hear back. Interviews and follow-ups attach to the same record.",
  },
  {
    title: "Review the week",
    body: "Open the overview each Monday. It tells you what needs attention and what is moving.",
  },
];

const ROWS = [
  { company: "Airbnb", role: "Product Designer", status: "Interviewing", tone: "accent" },
  { company: "Stripe", role: "Frontend Engineer", status: "Applied", tone: "neutral" },
  { company: "Linear", role: "Product Engineer", status: "Offer", tone: "success" },
  { company: "Notion", role: "Design Engineer", status: "Screening", tone: "warning" },
];

const TONE: Record<string, string> = {
  accent: "bg-accent-soft text-accent",
  neutral: "bg-[#F2F3F7] text-[#5E6472]",
  success: "bg-success-soft text-success",
  warning: "bg-warning-soft text-[#A9761B]",
};

function ProductPreview() {
  return (
    <div className="relative">
      <div className="absolute -inset-6 -z-10 rounded-[36px] bg-gradient-to-tr from-accent/10 via-transparent to-transparent blur-2xl" />
      <div className="overflow-hidden rounded-2xl border border-line bg-surface shadow-pop">
        <div className="flex items-center gap-2 border-b border-line bg-[#FBFBFD] px-4 py-3">
          <span className="h-2.5 w-2.5 rounded-full bg-[#F1D4D4]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#F6E7C8]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#D8EEDF]" />
          <span className="mx-auto rounded-md bg-white px-3 py-1 text-[10.5px] text-[#9AA0AC] shadow-card">
            waypoint / overview
          </span>
        </div>

        <div className="space-y-4 p-4 sm:p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[11px] text-muted">Saturday, December 9</p>
              <p className="text-[15px] font-semibold text-ink">Welcome back, Alex</p>
            </div>
            <span className="rounded-lg bg-accent px-2.5 py-1.5 text-[10.5px] font-medium text-white">
              Add application
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            {[
              { label: "Applications", value: "18" },
              { label: "Interviews", value: "4" },
              { label: "Follow-ups", value: "2" },
            ].map((stat) => (
              <div key={stat.label} className="rounded-xl border border-line bg-white p-2.5">
                <p className="text-[9.5px] uppercase tracking-[0.08em] text-[#A2A8B4]">
                  {stat.label}
                </p>
                <p className="mt-1 text-[18px] font-semibold leading-none text-ink tabular">
                  {stat.value}
                </p>
              </div>
            ))}
          </div>

          <div className="rounded-xl border border-line">
            <div className="flex items-center justify-between border-b border-line px-3 py-2">
              <p className="text-[10.5px] font-semibold text-ink">Recent applications</p>
              <p className="text-[9.5px] text-accent">View all</p>
            </div>
            <ul>
              {ROWS.map((row) => (
                <li
                  key={row.company}
                  className="flex items-center gap-2.5 border-b border-line px-3 py-2 last:border-0"
                >
                  <span className="flex h-6 w-6 items-center justify-center rounded-md bg-[#F2F3F7] text-[8.5px] font-semibold text-[#5C6373]">
                    {row.company.slice(0, 2)}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[10.5px] font-medium text-ink">
                      {row.company}
                    </span>
                    <span className="block truncate text-[9.5px] text-muted">{row.role}</span>
                  </span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[9px] font-medium ${TONE[row.tone]}`}
                  >
                    {row.status}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <div className="absolute -bottom-4 -left-4 hidden items-center gap-2 rounded-xl border border-line bg-surface px-3 py-2 shadow-lifted sm:flex">
        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-success-soft text-success">
          <Check className="h-3.5 w-3.5" strokeWidth={2.6} />
        </span>
        <span className="text-[10.5px] font-medium text-ink">Follow-up sent to Stripe</span>
      </div>
    </div>
  );
}

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-canvas">
      <header className="sticky top-0 z-40 border-b border-line bg-canvas/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center gap-4 px-5 sm:px-8">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-[11px] bg-gradient-to-br from-[#6E66F2] to-[#4F46D6] text-white shadow-[0_4px_10px_-4px_rgba(99,91,235,0.65)]">
              <Compass className="h-[19px] w-[19px]" strokeWidth={2.1} aria-hidden />
            </span>
            <span>
              <span className="block text-[15px] font-semibold leading-tight tracking-[-0.01em] text-ink">
                Waypoint
              </span>
              <span className="block text-[10.5px] leading-tight text-muted">
                Job search workspace
              </span>
            </span>
          </Link>

          <nav className="ml-6 hidden items-center gap-6 text-[13px] font-medium text-[#5E6472] md:flex">
            <a href="#features" className="transition hover:text-ink">
              Features
            </a>
            <a href="#how" className="transition hover:text-ink">
              How it works
            </a>
            <a href="#demo" className="transition hover:text-ink">
              Live demo
            </a>
          </nav>

          <div className="ml-auto flex items-center gap-2">
            <Link
              href="/login"
              className="hidden rounded-xl px-3.5 py-2 text-[13px] font-medium text-[#414655] transition hover:bg-white hover:text-ink sm:inline-flex"
            >
              Sign in
            </Link>
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-1.5 rounded-xl bg-accent px-3.5 py-2.5 text-[13px] font-medium text-white shadow-[0_6px_16px_-8px_rgba(99,91,235,0.8)] transition hover:bg-accent-hover"
            >
              Open demo
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </header>

      <section className="mx-auto grid w-full max-w-6xl items-center gap-14 px-5 pb-16 pt-14 sm:px-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-10 lg:pb-24 lg:pt-20">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1.5 text-[11.5px] font-medium text-[#5E6472] shadow-card">
            <span className="h-1.5 w-1.5 rounded-full bg-success" />
            Live demo · no sign-up needed
          </span>
          <h1 className="mt-5 text-[36px] font-semibold leading-[1.06] tracking-[-0.03em] text-ink sm:text-[50px]">
            Your next opportunity,
            <br />
            <span className="bg-gradient-to-r from-accent to-[#8E7BF7] bg-clip-text text-transparent">
              better organized.
            </span>
          </h1>
          <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-muted sm:text-[16px]">
            Waypoint keeps every application, interview and follow-up in one calm workspace. See
            the whole search at a glance, and know exactly what to do next.
          </p>

          <div className="mt-7 flex flex-col gap-2.5 sm:flex-row">
            <Link
              href="/dashboard"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-accent px-5 py-3 text-[14px] font-medium text-white shadow-[0_10px_24px_-12px_rgba(99,91,235,0.9)] transition hover:bg-accent-hover"
            >
              Open the live demo
              <ArrowRight className="h-4 w-4" />
            </Link>
            <a
              href="#how"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-line bg-surface px-5 py-3 text-[14px] font-medium text-ink shadow-card transition hover:border-[#DADCE5]"
            >
              See how it works
            </a>
          </div>

          <p className="mt-4 text-[12px] text-[#9AA0AC]">
            Sample data is already inside. Nothing to set up.
          </p>

          <dl className="mt-10 grid max-w-md grid-cols-3 gap-4 border-t border-line pt-6">
            {[
              { value: "18", label: "Sample applications" },
              { value: "4", label: "Interviews booked" },
              { value: "0", label: "Accounts needed" },
            ].map((item) => (
              <div key={item.label}>
                <dt className="text-[20px] font-semibold leading-none text-ink tabular">
                  {item.value}
                </dt>
                <dd className="mt-1.5 text-[11.5px] leading-snug text-muted">{item.label}</dd>
              </div>
            ))}
          </dl>
        </div>

        <ProductPreview />
      </section>

      <section id="features" className="border-y border-line bg-white/60 py-16 sm:py-20">
        <div className="mx-auto w-full max-w-6xl px-5 sm:px-8">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-accent">
            Features
          </p>
          <h2 className="mt-2 max-w-2xl text-[26px] font-semibold leading-tight tracking-[-0.02em] text-ink sm:text-[32px]">
            Everything a job search needs. Nothing it does not.
          </h2>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((feature) => (
              <div
                key={feature.title}
                className="rounded-2xl border border-line bg-surface p-5 shadow-card transition hover:-translate-y-0.5 hover:shadow-lifted"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent-soft text-accent">
                  <feature.icon className="h-[18px] w-[18px]" strokeWidth={1.9} />
                </span>
                <h3 className="mt-3.5 text-[14px] font-semibold text-ink">{feature.title}</h3>
                <p className="mt-1.5 text-[12.5px] leading-relaxed text-muted">{feature.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="how" className="py-16 sm:py-20">
        <div className="mx-auto w-full max-w-6xl px-5 sm:px-8">
          <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-start">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-accent">
                How it works
              </p>
              <h2 className="mt-2 text-[26px] font-semibold leading-tight tracking-[-0.02em] text-ink sm:text-[32px]">
                Three habits. One steady search.
              </h2>
              <p className="mt-3 max-w-md text-[13.5px] leading-relaxed text-muted">
                Waypoint is not another database. It is the small routine that keeps a long search
                from turning into a pile of tabs.
              </p>
            </div>

            <ol className="space-y-3">
              {STEPS.map((step, index) => (
                <li
                  key={step.title}
                  className="flex gap-4 rounded-2xl border border-line bg-surface p-5 shadow-card"
                >
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-accent-soft text-[12px] font-semibold text-accent">
                    {index + 1}
                  </span>
                  <div>
                    <h3 className="text-[14px] font-semibold text-ink">{step.title}</h3>
                    <p className="mt-1 text-[12.5px] leading-relaxed text-muted">{step.body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <section id="demo" className="px-5 pb-16 sm:px-8 sm:pb-20">
        <div className="mx-auto w-full max-w-6xl overflow-hidden rounded-3xl bg-[#171923] px-6 py-12 text-center sm:px-12 sm:py-14">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-3 py-1 text-[11px] font-medium text-white/70">
            <Sparkles className="h-3.5 w-3.5" />
            Demo workspace
          </span>
          <h2 className="mx-auto mt-4 max-w-2xl text-[26px] font-semibold leading-tight tracking-[-0.02em] text-white sm:text-[34px]">
            Take it for a spin. The data is already there.
          </h2>
          <p className="mx-auto mt-3 max-w-lg text-[13.5px] leading-relaxed text-white/60">
            Open the workspace, change a status, add a role. You can reset the sample data at any
            time from Settings.
          </p>
          <div className="mt-7 flex flex-col items-center justify-center gap-2.5 sm:flex-row">
            <Link
              href="/dashboard"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-[14px] font-medium text-ink transition hover:bg-white/90 sm:w-auto"
            >
              Open the demo
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/login"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-white/20 px-5 py-3 text-[14px] font-medium text-white transition hover:bg-white/10 sm:w-auto"
            >
              Sign in
            </Link>
          </div>
        </div>
      </section>

      <footer className="border-t border-line">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-5 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <div className="flex items-center gap-2.5">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-[#6E66F2] to-[#4F46D6] text-white">
              <Compass className="h-4 w-4" strokeWidth={2.1} aria-hidden />
            </span>
            <span className="text-[12.5px] text-muted">
              Waypoint · Built with Next.js, Express and PostgreSQL
            </span>
          </div>
          <div className="flex items-center gap-5 text-[12.5px] font-medium text-[#5E6472]">
            <Link href="/dashboard" className="transition hover:text-ink">
              Demo
            </Link>
            <a
              href="https://waypoint-api-t4o0.onrender.com/api/health"
              className="transition hover:text-ink"
              target="_blank"
              rel="noreferrer"
            >
              API status
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}

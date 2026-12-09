"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BellRing,
  Briefcase,
  CalendarDays,
  Compass,
  ChevronRight,
  LayoutDashboard,
  Settings2,
  Sparkles,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { USER } from "@/lib/constants";
import { useApiResource } from "@/hooks/useData";
import type { DashboardStats } from "@/types";
import { Dropdown, DropdownItem, DropdownLabel } from "@/components/ui/dropdown";

const NAV = [
  { href: "/", label: "Overview", icon: LayoutDashboard },
  { href: "/applications", label: "Applications", icon: Briefcase },
  { href: "/interviews", label: "Interviews", icon: CalendarDays },
  { href: "/follow-ups", label: "Follow-ups", icon: BellRing },
  { href: "/settings", label: "Settings", icon: Settings2 },
];

function useActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const { data: stats } = useApiResource<DashboardStats>("/dashboard/stats");
  const [demo, setDemo] = React.useState<{ sample: number; total: number } | null>(null);

  React.useEffect(() => {
    let cancelled = false;
    fetch("/api/demo/status", { cache: "no-store" })
      .then((response) => response.json())
      .then((payload) => {
        if (!cancelled && payload?.success) setDemo(payload.data);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [pathname]);

  const badges: Record<string, number | undefined> = {
    "/applications": stats?.totalApplications,
    "/interviews": stats?.upcomingInterviews,
    "/follow-ups": (stats?.overdueFollowUps ?? 0) + (stats?.dueToday ?? 0) || undefined,
  };

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-2.5 px-5 pb-5 pt-6">
        <Link
          href="/"
          onClick={onNavigate}
          className="flex items-center gap-2.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40"
        >
          <span className="relative flex h-9 w-9 items-center justify-center rounded-[11px] bg-gradient-to-br from-[#6E66F2] to-[#4F46D6] text-white shadow-[0_4px_10px_-4px_rgba(99,91,235,0.65)]">
            <Compass className="h-[19px] w-[19px]" strokeWidth={2.1} aria-hidden />
          </span>
          <span>
            <span className="block text-[16px] font-semibold leading-tight tracking-[-0.01em] text-ink">
              Waypoint
            </span>
            <span className="block text-[10.5px] leading-tight text-muted">Job search workspace</span>
          </span>
        </Link>
      </div>

      <nav className="flex-1 overflow-y-auto px-3" aria-label="Main navigation">
        <p className="px-3 pb-2 pt-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#A2A8B4]">
          Workspace
        </p>
        <ul className="space-y-0.5">
          {NAV.map((item) => {
            const active = useActive(pathname, item.href);
            const count = badges[item.href];
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={onNavigate}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "group relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-[13.5px] font-medium transition-colors duration-150",
                    active
                      ? "bg-accent-soft text-accent"
                      : "text-[#5E6472] hover:bg-canvas hover:text-ink",
                  )}
                >
                  {active ? (
                    <span className="absolute left-0 top-1/2 h-4 w-[3px] -translate-y-1/2 rounded-r-full bg-accent" />
                  ) : null}
                  <item.icon
                    className={cn(
                      "h-[17px] w-[17px] shrink-0",
                      active ? "text-accent" : "text-[#8C929E] group-hover:text-[#5E6472]",
                    )}
                    strokeWidth={1.9}
                  />
                  <span className="flex-1">{item.label}</span>
                  {count ? (
                    <span
                      className={cn(
                        "rounded-md px-1.5 py-0.5 text-[10.5px] font-semibold tabular",
                        active ? "bg-white/70 text-accent" : "bg-canvas text-[#8C929E]",
                      )}
                    >
                      {count}
                    </span>
                  ) : null}
                </Link>
              </li>
            );
          })}
        </ul>

        <div className="mt-6 rounded-xl border border-line bg-[#FBFBFD] p-3.5">
          <div className="flex items-center gap-2 text-[11.5px] font-medium text-ink">
            <Sparkles className="h-3.5 w-3.5 text-accent" />
            This week
          </div>
          <p className="mt-1.5 text-[11.5px] leading-relaxed text-muted">
            {stats
              ? `${stats.thisWeek} new ${stats.thisWeek === 1 ? "application" : "applications"} added`
              : "Loading your weekly rhythm…"}
          </p>
          <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-[#EBEBF2]">
            <div
              className="h-full rounded-full bg-accent transition-all duration-700"
              style={{ width: `${Math.min(100, ((stats?.thisWeek ?? 0) / 10) * 100)}%` }}
            />
          </div>
          <p className="mt-1.5 text-[10.5px] text-[#A2A8B4]">Goal: 10 applications / week</p>
        </div>
      </nav>

      <div className="border-t border-line px-3 py-3">
        {demo ? (
          <div className="mb-2 flex items-center gap-1.5 px-2 text-[10.5px] text-[#9AA0AC]">
            <span className="h-1.5 w-1.5 rounded-full bg-success" />
            {demo.sample > 0 ? `${demo.sample} sample records` : "Live workspace"}
            {demo.total - demo.sample > 0 ? ` · ${demo.total - demo.sample} yours` : ""}
          </div>
        ) : null}
        <Dropdown
          align="start"
          className="w-full"
          panelClassName="w-[226px]"
          trigger={({ toggle }) => (
            <button
              type="button"
              onClick={toggle}
              aria-label="Open account menu"
              className="flex w-full items-center gap-2.5 rounded-xl px-2 py-2 text-left transition hover:bg-canvas"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#EEEDFD] text-[11.5px] font-semibold text-accent">
                {USER.initials}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[13px] font-medium text-ink">{USER.name}</span>
                <span className="block truncate text-[11px] text-muted">{USER.email}</span>
              </span>
              <ChevronRight className="h-4 w-4 shrink-0 text-[#B4B9C4]" />
            </button>
          )}
        >
          {({ close }) => (
            <>
              <DropdownLabel>Account</DropdownLabel>
              <DropdownItem href="/settings" onClick={close}>
                <Settings2 className="h-4 w-4" />
                Settings
              </DropdownItem>
              <DropdownItem href="/settings#demo-data" onClick={close}>
                <Sparkles className="h-4 w-4" />
                Demo data
              </DropdownItem>
            </>
          )}
        </Dropdown>
      </div>
    </div>
  );
}

export function DesktopSidebar() {
  return (
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-[260px] border-r border-line bg-surface lg:block">
      <SidebarContent />
    </aside>
  );
}

export function MobileSidebar({ open, onClose }: { open: boolean; onClose: () => void }) {
  React.useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKeyDown);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previous;
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 lg:hidden">
      <div
        className="absolute inset-0 animate-fade-in bg-[#171923]/35 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden
      />
      <div className="relative h-full w-[280px] animate-slide-up border-r border-line bg-surface shadow-pop">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close navigation"
          className="icon-btn absolute right-3 top-3 z-10"
        >
          <X className="h-4 w-4" />
        </button>
        <SidebarContent onNavigate={onClose} />
      </div>
    </div>
  );
}

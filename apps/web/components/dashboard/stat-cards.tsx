"use client";

import {
  ArrowUpRight,
  BellRing,
  Briefcase,
  CalendarCheck2,
  TrendingDown,
  TrendingUp,
  Trophy,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { CardSkeleton } from "@/components/ui/skeleton";
import type { DashboardStats } from "@/types";

function Indicator({
  tone = "neutral",
  children,
}: {
  tone?: "neutral" | "success" | "warning" | "danger" | "accent";
  children: React.ReactNode;
}) {
  const tones = {
    neutral: "text-muted",
    success: "text-success",
    warning: "text-[#B47A18]",
    danger: "text-danger",
    accent: "text-accent",
  } as const;
  return <span className={cn("inline-flex items-center gap-1 font-medium", tones[tone])}>{children}</span>;
}

export function StatCards({ stats, loading }: { stats: DashboardStats | null; loading: boolean }) {
  if (loading && !stats) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <CardSkeleton key={index} />
        ))}
      </div>
    );
  }

  if (!stats) return null;

  const cards = [
    {
      label: "Total applications",
      value: stats.totalApplications,
      icon: Briefcase,
      tint: "bg-accent-soft text-accent",
      indicator: (
        <Indicator tone={stats.weekDelta >= 0 ? "success" : "neutral"}>
          {stats.weekDelta >= 0 ? (
            <TrendingUp className="h-3.5 w-3.5" />
          ) : (
            <TrendingDown className="h-3.5 w-3.5" />
          )}
          {stats.thisWeek > 0 ? `${stats.thisWeek} added this week` : "None added this week"}
        </Indicator>
      ),
    },
    {
      label: "Interviews",
      value: stats.interviewingApplications,
      icon: CalendarCheck2,
      tint: "bg-[#E8F1FE] text-[#2563C9]",
      indicator: (
        <Indicator tone={stats.upcomingInterviews > 0 ? "accent" : "neutral"}>
          <ArrowUpRight className="h-3.5 w-3.5" />
          {stats.upcomingInterviews} scheduled upcoming
        </Indicator>
      ),
    },
    {
      label: "Awaiting response",
      value: stats.awaitingResponse,
      icon: BellRing,
      tint: "bg-warning-soft text-[#B47A18]",
      indicator: (
        <Indicator tone={stats.overdueFollowUps > 0 ? "warning" : "neutral"}>
          {stats.overdueFollowUps > 0
            ? `${stats.overdueFollowUps} overdue ${stats.overdueFollowUps === 1 ? "follow-up" : "follow-ups"}`
            : "Follow-ups on track"}
        </Indicator>
      ),
    },
    {
      label: "Offers received",
      value: stats.offers,
      icon: Trophy,
      tint: "bg-success-soft text-success",
      indicator: (
        <Indicator tone={stats.offers > 0 ? "success" : "neutral"}>
          {stats.offerRate}% offer rate
        </Indicator>
      ),
    },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((card) => (
        <div
          key={card.label}
          className="surface-card group p-5 transition-all duration-200 hover:-translate-y-[1px] hover:shadow-lifted"
        >
          <div className="flex items-start justify-between gap-3">
            <p className="text-[12.5px] font-medium text-muted">{card.label}</p>
            <span
              className={cn(
                "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-transform duration-200 group-hover:scale-[1.04]",
                card.tint,
              )}
            >
              <card.icon className="h-[17px] w-[17px]" strokeWidth={1.9} />
            </span>
          </div>
          <p className="mt-2.5 text-[30px] font-semibold leading-none tracking-[-0.02em] tabular text-ink">
            {card.value}
          </p>
          <div className="mt-3 text-[11.5px]">{card.indicator}</div>
        </div>
      ))}
    </div>
  );
}

"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, CalendarDays, RotateCw } from "lucide-react";
import { StatCards } from "@/components/dashboard/stat-cards";
import { ActivityChart } from "@/components/dashboard/activity-chart";
import { StatusDonut } from "@/components/dashboard/status-donut";
import { RecentApplications } from "@/components/dashboard/recent-applications";
import { UpcomingFollowUps } from "@/components/dashboard/upcoming-follow-ups";
import { Button } from "@/components/ui/button";
import { useApplicationModal } from "@/components/providers/application-modal-provider";
import { useApiResource } from "@/hooks/useData";
import type {
  ActivityPoint,
  Application,
  DashboardStats,
  FollowUp,
  StatusCount,
} from "@/types";

export default function OverviewPage() {
  const stats = useApiResource<DashboardStats>("/dashboard/stats");
  const activity = useApiResource<ActivityPoint[]>("/dashboard/activity");
  const breakdown = useApiResource<StatusCount[]>("/dashboard/status-breakdown");
  const recent = useApiResource<Application[]>("/dashboard/recent-applications?limit=5");
  const followUps = useApiResource<FollowUp[]>("/follow-ups?scope=pending&limit=4");
  const { openApplicationForm } = useApplicationModal();
  const [today, setToday] = React.useState<string>("");

  React.useEffect(() => {
    setToday(
      new Date().toLocaleDateString("en-US", {
        weekday: "long",
        month: "long",
        day: "numeric",
      }),
    );
  }, []);

  const loading =
    stats.loading || activity.loading || breakdown.loading || recent.loading || followUps.loading;

  const error = stats.error ?? activity.error ?? breakdown.error ?? recent.error;

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="mb-1.5 flex items-center gap-1.5 text-[11.5px] font-medium text-muted">
            <CalendarDays className="h-3.5 w-3.5" />
            {today || "Your workspace"}
          </p>
          <h1 className="text-[24px] font-semibold leading-tight tracking-[-0.02em] text-ink sm:text-[28px]">
            Welcome back, Alex
          </h1>
          <p className="mt-1.5 text-[13.5px] leading-relaxed text-muted">
            {stats.data
              ? stats.data.overdueFollowUps > 0 || stats.data.dueToday > 0
                ? `${stats.data.overdueFollowUps + stats.data.dueToday} follow-ups need attention and ${
                    stats.data.upcomingInterviews
                  } interviews are ahead.`
                : `${stats.data.activeApplications} active applications. Your search is moving forward.`
              : "Your next opportunity, better organized."}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/applications"
            className="hidden items-center gap-1.5 rounded-xl border border-line bg-surface px-3.5 py-2.5 text-[13px] font-medium text-[#414655] shadow-card transition hover:border-[#DADCE5] hover:text-ink sm:inline-flex"
          >
            View applications
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
          <Button onClick={() => openApplicationForm()} className="hidden sm:inline-flex">
            Add application
          </Button>
        </div>
      </div>

      {error ? (
        <div className="flex items-center justify-between gap-4 rounded-xl border border-[#F6D9D9] bg-danger-soft px-4 py-3">
          <p className="text-[12.5px] text-[#BE4444]">{error}</p>
          <button
            type="button"
            onClick={() => {
              void stats.refresh();
              void activity.refresh();
              void breakdown.refresh();
              void recent.refresh();
              void followUps.refresh();
            }}
            className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-[12px] font-medium text-[#BE4444] hover:bg-white/60"
          >
            <RotateCw className="h-3.5 w-3.5" />
            Retry
          </button>
        </div>
      ) : null}

      <StatCards stats={stats.data} loading={loading} />

      <div className="grid gap-4 xl:grid-cols-3">
        <ActivityChart data={activity.data} loading={activity.loading} />
        <StatusDonut data={breakdown.data} loading={breakdown.loading} />
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <RecentApplications applications={recent.data} loading={recent.loading} />
        <UpcomingFollowUps followUps={followUps.data} loading={followUps.loading} />
      </div>
    </div>
  );
}

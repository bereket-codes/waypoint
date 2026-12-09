"use client";

import * as React from "react";
import Link from "next/link";
import {
  AlarmClock,
  ArrowUpRight,
  BellRing,
  CalendarPlus,
  Check,
  Pencil,
  Plus,
  RotateCw,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/ui/page-header";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Pill } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { FollowUpModal } from "@/components/follow-ups/follow-up-modal";
import { useApiResource } from "@/hooks/useData";
import { api, ApiError } from "@/lib/api";
import {
  cn,
  companyTint,
  dueState,
  formatLongDate,
  initials,
  notifyDataChanged,
  relativeDueLabel,
} from "@/lib/utils";
import type { FollowUp } from "@/types";

const TABS = [
  { key: "pending", label: "All pending" },
  { key: "overdue", label: "Overdue" },
  { key: "today", label: "Due today" },
  { key: "upcoming", label: "Upcoming" },
  { key: "completed", label: "Completed" },
] as const;

type TabKey = (typeof TABS)[number]["key"];

export default function FollowUpsPage() {
  const { data, loading, error, refresh } = useApiResource<FollowUp[]>("/follow-ups?scope=all");
  const [tab, setTab] = React.useState<TabKey>("pending");
  const [modalOpen, setModalOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<FollowUp | null>(null);
  const [deleting, setDeleting] = React.useState<FollowUp | null>(null);
  const [busyId, setBusyId] = React.useState<string | null>(null);

  const followUps = React.useMemo(() => {
    return [...(data ?? [])].sort(
      (a, b) => new Date(a.followUpDate).getTime() - new Date(b.followUpDate).getTime(),
    );
  }, [data]);

  const groups = React.useMemo(() => {
    const pending: FollowUp[] = [];
    const overdue: FollowUp[] = [];
    const today: FollowUp[] = [];
    const upcoming: FollowUp[] = [];
    const completed: FollowUp[] = [];

    for (const followUp of followUps) {
      if (followUp.completed) {
        completed.push(followUp);
        continue;
      }
      pending.push(followUp);
      const state = dueState(followUp);
      if (state === "overdue") overdue.push(followUp);
      else if (state === "today") today.push(followUp);
      else upcoming.push(followUp);
    }

    return { pending, overdue, today, upcoming, completed };
  }, [followUps]);

  const counts: Record<TabKey, number> = {
    pending: groups.pending.length,
    overdue: groups.overdue.length,
    today: groups.today.length,
    upcoming: groups.upcoming.length,
    completed: groups.completed.length,
  };

  const visible = groups[tab];

  const complete = async (followUp: FollowUp) => {
    setBusyId(followUp.id);
    try {
      await api.patch(`/follow-ups/${followUp.id}/complete`, { completed: true });
      toast.success("Follow-up completed", {
        description: followUp.application?.companyName,
      });
      notifyDataChanged();
    } catch (caught) {
      toast.error(caught instanceof ApiError ? caught.message : "Could not complete follow-up");
    } finally {
      setBusyId(null);
    }
  };

  const remove = async () => {
    if (!deleting) return;
    try {
      await api.delete(`/follow-ups/${deleting.id}`);
      toast.success("Follow-up removed");
      setDeleting(null);
      notifyDataChanged();
    } catch (caught) {
      toast.error(caught instanceof ApiError ? caught.message : "Could not remove follow-up");
    }
  };

  const summary = [
    {
      label: "Overdue",
      value: groups.overdue.length,
      tone: "text-[#C14343]",
      bg: "bg-danger-soft",
      icon: AlarmClock,
    },
    {
      label: "Due today",
      value: groups.today.length,
      tone: "text-[#B47A18]",
      bg: "bg-warning-soft",
      icon: BellRing,
    },
    {
      label: "Upcoming",
      value: groups.upcoming.length,
      tone: "text-accent",
      bg: "bg-accent-soft",
      icon: CalendarPlus,
    },
  ];

  return (
    <div>
      <PageHeader
        title="Follow-ups"
        description="Stay top of mind. Everything you owe someone, or want to circle back on."
        actions={
          <Button
            onClick={() => {
              setEditing(null);
              setModalOpen(true);
            }}
          >
            <Plus className="h-4 w-4" strokeWidth={2.2} />
            Schedule follow-up
          </Button>
        }
      />

      <div className="mb-4 grid gap-3 sm:grid-cols-3">
        {summary.map((item) => (
          <div key={item.label} className="surface-card flex items-center gap-3 p-4">
            <span
              className={cn(
                "flex h-9 w-9 items-center justify-center rounded-xl",
                item.bg,
                item.tone,
              )}
            >
              <item.icon className="h-4 w-4" />
            </span>
            <div>
              <p className="text-[19px] font-semibold leading-none tabular text-ink">{item.value}</p>
              <p className="mt-1 text-[11.5px] text-muted">{item.label}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="no-scrollbar mb-4 flex gap-1.5 overflow-x-auto rounded-xl border border-line bg-[#EFF0F5] p-1">
        {TABS.map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => setTab(item.key)}
            className={cn(
              "flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-[12.5px] font-medium transition-all",
              tab === item.key ? "bg-surface text-ink shadow-card" : "text-muted hover:text-ink",
            )}
          >
            {item.label}
            <span
              className={cn(
                "rounded px-1 text-[10.5px] font-semibold tabular",
                tab === item.key ? "bg-accent-soft text-accent" : "bg-white/60 text-[#9AA0AC]",
              )}
            >
              {counts[item.key]}
            </span>
          </button>
        ))}
      </div>

      {error ? (
        <div className="surface-card flex items-center justify-between gap-3 px-4 py-6">
          <p className="text-sm text-danger">{error}</p>
          <Button variant="secondary" size="sm" onClick={() => void refresh()}>
            <RotateCw className="h-3.5 w-3.5" />
            Retry
          </Button>
        </div>
      ) : loading && !data ? (
        <div className="surface-card divide-y divide-line">
          {Array.from({ length: 5 }).map((_, index) => (
            <div key={index} className="flex items-center gap-3 px-5 py-4">
              <Skeleton className="h-5 w-5 rounded-full" />
              <Skeleton className="h-9 w-9 rounded-lg" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-3 w-32" />
                <Skeleton className="h-2.5 w-48" />
              </div>
              <Skeleton className="h-5 w-20 rounded-full" />
            </div>
          ))}
        </div>
      ) : visible.length === 0 ? (
        <div className="surface-card">
          <EmptyState
            icon={BellRing}
            title={
              tab === "completed"
                ? "Nothing completed yet"
                : tab === "overdue"
                  ? "No overdue follow-ups"
                  : tab === "today"
                    ? "Nothing due today"
                    : tab === "pending"
                      ? "No follow-ups scheduled"
                      : "No upcoming follow-ups"
            }
            description={
              tab === "completed"
                ? "Completed follow-ups will be archived here as a record of the conversations you kept alive."
                : tab === "overdue"
                  ? "You're on top of it. Schedule a follow-up on any application to plan your next nudge."
                  : "Add a follow-up date to an application and Waypoint will keep track of it here."
            }
            action={
              <Button
                variant={tab === "completed" ? "secondary" : "primary"}
                onClick={() => {
                  setEditing(null);
                  setModalOpen(true);
                }}
              >
                <Plus className="h-4 w-4" />
                Schedule follow-up
              </Button>
            }
          />
        </div>
      ) : (
        <div className="surface-card overflow-hidden">
          <ul className="divide-y divide-line">
            {visible.map((followUp) => {
              const state = dueState(followUp);
              return (
                <li
                  key={followUp.id}
                  className={cn(
                    "group flex items-start gap-3 px-4 py-4 transition-colors hover:bg-[#FBFBFD] sm:px-5",
                    busyId === followUp.id ? "opacity-60" : "",
                  )}
                >
                  <button
                    type="button"
                    onClick={() => void complete(followUp)}
                    disabled={followUp.completed || busyId === followUp.id}
                    aria-label={`Mark follow-up for ${followUp.application?.companyName ?? "application"} complete`}
                    className={cn(
                      "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition",
                      followUp.completed
                        ? "border-success bg-success text-white"
                        : "border-[#D5D8E2] text-transparent hover:border-success hover:text-success",
                    )}
                  >
                    <Check className="h-3 w-3" strokeWidth={3} />
                  </button>

                  <span
                    className={cn(
                      "mt-0.5 hidden h-9 w-9 shrink-0 items-center justify-center rounded-lg text-[10.5px] font-semibold sm:flex",
                      companyTint(followUp.application?.companyName ?? "Waypoint"),
                    )}
                  >
                    {initials(followUp.application?.companyName ?? "W")}
                  </span>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                      {followUp.application ? (
                        <Link
                          href={`/applications/${followUp.application.id}`}
                          className={cn(
                            "text-[13px] font-medium hover:text-accent",
                            followUp.completed ? "text-muted" : "text-ink",
                          )}
                        >
                          {followUp.application.companyName}
                        </Link>
                      ) : (
                        <span className="text-[13px] font-medium text-ink">Application</span>
                      )}
                      <span className="text-[11.5px] text-[#B4B9C4]">·</span>
                      <span className="truncate text-[11.5px] text-muted">
                        {followUp.application?.jobTitle}
                      </span>
                    </div>
                    {followUp.notes ? (
                      <p
                        className={cn(
                          "mt-0.5 line-clamp-1 text-[11.5px]",
                          followUp.completed ? "text-[#A2A8B4] line-through" : "text-[#5E6472]",
                        )}
                      >
                        {followUp.notes}
                      </p>
                    ) : (
                      <p className="mt-0.5 text-[11.5px] text-[#A2A8B4]">No notes</p>
                    )}
                    <p className="mt-1 text-[10.5px] text-[#A2A8B4] sm:hidden">
                      {formatLongDate(followUp.followUpDate)}
                    </p>
                  </div>

                  <div className="hidden shrink-0 flex-col items-end gap-1.5 sm:flex">
                    <Pill
                      tone={
                        followUp.completed
                          ? "success"
                          : state === "overdue"
                            ? "danger"
                            : state === "today"
                              ? "warning"
                              : "neutral"
                      }
                    >
                      {followUp.completed ? "Completed" : relativeDueLabel(followUp.followUpDate)}
                    </Pill>
                    <span className="text-[10.5px] tabular text-[#A2A8B4]">
                      {formatLongDate(followUp.followUpDate)}
                    </span>
                  </div>

                  <div className="ml-1 flex shrink-0 items-center gap-0.5 sm:opacity-0 sm:transition-opacity sm:group-hover:opacity-100 sm:focus-within:opacity-100">
                    <Link
                      href={followUp.application ? `/applications/${followUp.application.id}` : "/applications"}
                      aria-label="Open application"
                      className="icon-btn h-8 w-8"
                    >
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                    <button
                      type="button"
                      aria-label="Edit follow-up"
                      className="icon-btn h-8 w-8"
                      onClick={() => {
                        setEditing(followUp);
                        setModalOpen(true);
                      }}
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      aria-label="Delete follow-up"
                      className="icon-btn h-8 w-8 hover:text-danger"
                      onClick={() => setDeleting(followUp)}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      <FollowUpModal open={modalOpen} onClose={() => setModalOpen(false)} followUp={editing} />
      <ConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={remove}
        title="Delete this follow-up?"
        description={
          deleting?.application
            ? `This removes the reminder for ${deleting.application.companyName}. The application stays in your pipeline.`
            : "This reminder will be removed."
        }
      />
    </div>
  );
}

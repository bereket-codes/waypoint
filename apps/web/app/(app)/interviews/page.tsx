"use client";

import * as React from "react";
import Link from "next/link";
import {
  CalendarClock,
  CalendarPlus,
  Check,
  Link2,
  MapPin,
  Pencil,
  Plus,
  RotateCw,
  Trash2,
  Undo2,
  Video,
} from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/ui/page-header";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Pill } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { InterviewModal } from "@/components/interviews/interview-modal";
import { useApiResource } from "@/hooks/useData";
import { api, ApiError } from "@/lib/api";
import { INTERVIEW_TYPE_LABELS } from "@/lib/constants";
import {
  cn,
  formatLongDate,
  formatTime,
  initials,
  notifyDataChanged,
  relativeDueLabel,
} from "@/lib/utils";
import type { Interview } from "@/types";

const TABS = [
  { key: "upcoming", label: "Upcoming" },
  { key: "completed", label: "Completed" },
] as const;

export default function InterviewsPage() {
  const { data, loading, error, refresh } = useApiResource<Interview[]>("/interviews?scope=all");
  const [tab, setTab] = React.useState<(typeof TABS)[number]["key"]>("upcoming");
  const [modalOpen, setModalOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<Interview | null>(null);
  const [deleting, setDeleting] = React.useState<Interview | null>(null);

  const interviews = data ?? [];
  const upcoming = interviews
    .filter((interview) => !interview.completed)
    .sort(
      (a, b) =>
        new Date(a.interviewDate).getTime() - new Date(b.interviewDate).getTime(),
    );
  const completed = interviews
    .filter((interview) => interview.completed)
    .sort(
      (a, b) =>
        new Date(b.interviewDate).getTime() - new Date(a.interviewDate).getTime(),
    );
  const visible = tab === "upcoming" ? upcoming : completed;

  const counts = { upcoming: upcoming.length, completed: completed.length };

  const toggleComplete = async (interview: Interview) => {
    try {
      await api.put(`/interviews/${interview.id}`, { completed: !interview.completed });
      toast.success(interview.completed ? "Interview reopened" : "Interview completed", {
        description: `${interview.application?.companyName ?? "Application"}`,
      });
      notifyDataChanged();
    } catch (caught) {
      toast.error(caught instanceof ApiError ? caught.message : "Could not update interview");
    }
  };

  const remove = async () => {
    if (!deleting) return;
    try {
      await api.delete(`/interviews/${deleting.id}`);
      toast.success("Interview removed");
      setDeleting(null);
      notifyDataChanged();
    } catch (caught) {
      toast.error(caught instanceof ApiError ? caught.message : "Could not remove interview");
    }
  };

  return (
    <div>
      <PageHeader
        title="Interviews"
        description="Every conversation in your pipeline — scheduled rounds and completed debriefs."
        actions={
          <Button
            onClick={() => {
              setEditing(null);
              setModalOpen(true);
            }}
          >
            <Plus className="h-4 w-4" strokeWidth={2.2} />
            Schedule interview
          </Button>
        }
      />

      <div className="mb-4 flex w-full max-w-xs rounded-xl border border-line bg-[#EFF0F5] p-1">
        {TABS.map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => setTab(item.key)}
            className={cn(
              "flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-[12.5px] font-medium transition-all",
              tab === item.key
                ? "bg-surface text-ink shadow-card"
                : "text-muted hover:text-ink",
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
        <div className="grid gap-3 lg:grid-cols-2">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="surface-card p-5">
              <div className="flex gap-3">
                <Skeleton className="h-12 w-12 rounded-xl" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-3 w-36" />
                  <Skeleton className="h-2.5 w-24" />
                  <Skeleton className="h-2.5 w-48" />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : visible.length === 0 ? (
        <div className="surface-card">
          <EmptyState
            icon={CalendarClock}
            title={tab === "upcoming" ? "No upcoming interviews" : "No completed interviews yet"}
            description={
              tab === "upcoming"
                ? "Schedule a round when an application moves to the interviewing stage. It will appear here with its details."
                : "Interviews you mark as complete will be archived here with their notes."
            }
            action={
              <Button
                variant={tab === "upcoming" ? "primary" : "secondary"}
                onClick={() => {
                  setEditing(null);
                  setModalOpen(true);
                }}
              >
                <CalendarPlus className="h-4 w-4" />
                Schedule interview
              </Button>
            }
          />
        </div>
      ) : (
        <div className="grid items-start gap-3 lg:grid-cols-2">
          {visible.map((interview) => {
            const date = new Date(interview.interviewDate);
            const overdue =
              !interview.completed && date.getTime() < new Date().setHours(0, 0, 0, 0);
            return (
              <article
                key={interview.id}
                className={cn(
                  "surface-card p-4 transition hover:shadow-lifted sm:p-5",
                  interview.completed ? "bg-[#FCFCFD]" : "",
                )}
              >
                <div className="flex items-start gap-3">
                  <div
                    className={cn(
                      "flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-xl border text-center",
                      interview.completed
                        ? "border-line bg-[#F7F8FA]"
                        : overdue
                          ? "border-[#F3D3D3] bg-danger-soft"
                          : "border-[#DFDDFB] bg-accent-soft",
                    )}
                  >
                    <span className="text-[9.5px] font-semibold uppercase tracking-wide text-muted">
                      {date.toLocaleString("en-US", { month: "short" })}
                    </span>
                    <span
                      className={cn(
                        "text-[15px] font-semibold leading-tight",
                        interview.completed
                          ? "text-muted"
                          : overdue
                            ? "text-[#C14343]"
                            : "text-accent",
                      )}
                    >
                      {date.getDate()}
                    </span>
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        {interview.application ? (
                          <Link
                            href={`/applications/${interview.application.id}`}
                            className="truncate text-[13.5px] font-semibold text-ink hover:text-accent"
                          >
                            {interview.application.companyName}
                          </Link>
                        ) : (
                          <p className="text-[13.5px] font-semibold text-ink">Interview</p>
                        )}
                        <p className="truncate text-[11.5px] text-muted">
                          {interview.application?.jobTitle ?? ""}
                        </p>
                      </div>
                      <Pill tone={interview.completed ? "success" : overdue ? "danger" : "accent"}>
                        {interview.completed
                          ? "Completed"
                          : overdue
                            ? "Needs update"
                            : relativeDueLabel(interview.interviewDate)}
                      </Pill>
                    </div>

                    <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11.5px] text-[#5E6472]">
                      <span className="inline-flex items-center gap-1">
                        <Video className="h-3.5 w-3.5 text-[#9AA0AC]" />
                        {INTERVIEW_TYPE_LABELS[interview.interviewType]}
                      </span>
                      <span className="text-[#9AA0AC]">{formatLongDate(interview.interviewDate)}</span>
                      {interview.interviewTime ? (
                        <span className="tabular text-[#9AA0AC]">
                          {formatTime(interview.interviewTime)}
                        </span>
                      ) : null}
                    </div>

                    {interview.location ? (
                      <p className="mt-1 inline-flex items-center gap-1 text-[11.5px] text-muted">
                        <MapPin className="h-3 w-3" />
                        {interview.location}
                      </p>
                    ) : null}
                    {interview.meetingLink ? (
                      <a
                        href={interview.meetingLink}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-1 flex items-center gap-1 text-[11.5px] font-medium text-accent hover:underline"
                      >
                        <Link2 className="h-3 w-3" />
                        Join meeting
                      </a>
                    ) : null}
                    {interview.notes ? (
                      <p className="mt-2 line-clamp-2 rounded-lg bg-canvas px-2.5 py-2 text-[11.5px] leading-relaxed text-[#5E6472]">
                        {interview.notes}
                      </p>
                    ) : null}

                    <div className="mt-3 flex items-center gap-1.5 border-t border-line pt-2.5">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-7 px-2 text-[11.5px]"
                        onClick={() => void toggleComplete(interview)}
                      >
                        {interview.completed ? (
                          <>
                            <Undo2 className="h-3.5 w-3.5" />
                            Reopen
                          </>
                        ) : (
                          <>
                            <Check className="h-3.5 w-3.5" />
                            Mark complete
                          </>
                        )}
                      </Button>
                      <span className="ml-auto flex items-center gap-0.5">
                        <button
                          type="button"
                          className="icon-btn h-7 w-7"
                          aria-label="Edit interview"
                          onClick={() => {
                            setEditing(interview);
                            setModalOpen(true);
                          }}
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          className="icon-btn h-7 w-7 hover:text-danger"
                          aria-label="Delete interview"
                          onClick={() => setDeleting(interview)}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </span>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <div className="mt-4 flex items-start gap-2 rounded-xl border border-line bg-surface px-4 py-3 text-[11.5px] text-muted">
        <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-accent-soft text-accent">
          <CalendarClock className="h-3 w-3" />
        </span>
        <p>
          Scheduling an interview automatically moves its application into the{" "}
          <span className="font-medium text-ink">Interviewing</span> stage — unless it is already
          further along.
        </p>
      </div>

      <InterviewModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        interview={editing}
      />
      <ConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={remove}
        title="Delete this interview?"
        description="The scheduled round and its notes will be removed. The application itself stays in your pipeline."
      />
    </div>
  );
}

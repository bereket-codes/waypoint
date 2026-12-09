"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  BellRing,
  CalendarClock,
  CalendarPlus,
  Check,
  Circle,
  ExternalLink,
  Link2,
  MapPin,
  Pencil,
  Plus,
  Trash2,
  Undo2,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { StatusBadge, SampleBadge, Pill } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/form";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { StatusMenu } from "@/components/applications/status-menu";
import { InterviewModal } from "@/components/interviews/interview-modal";
import { FollowUpModal } from "@/components/follow-ups/follow-up-modal";
import { useApplicationModal } from "@/components/providers/application-modal-provider";
import { useApiResource } from "@/hooks/useData";
import { api, ApiError } from "@/lib/api";
import {
  ARRANGEMENT_LABELS,
  EMPLOYMENT_LABELS,
  INTERVIEW_TYPE_LABELS,
} from "@/lib/constants";
import {
  cn,
  companyTint,
  domainOf,
  formatLongDate,
  formatShortDate,
  formatTime,
  initials,
  notifyDataChanged,
  relativeDueLabel,
} from "@/lib/utils";
import type { Application, FollowUp, Interview } from "@/types";

export default function ApplicationDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = React.use(params);
  return <ApplicationDetail id={id} />;
}

function ApplicationDetail({ id }: { id: string }) {
  const router = useRouter();
  const { openApplicationForm } = useApplicationModal();
  const { data: application, loading, error, refresh, setData } = useApiResource<Application>(
    `/applications/${id}`,
  );

  const [editingNotes, setEditingNotes] = React.useState(false);
  const [notesDraft, setNotesDraft] = React.useState("");
  const [savingNotes, setSavingNotes] = React.useState(false);
  const [confirmDelete, setConfirmDelete] = React.useState(false);
  const [deleting, setDeleting] = React.useState(false);
  const [interviewModalOpen, setInterviewModalOpen] = React.useState(false);
  const [editingInterview, setEditingInterview] = React.useState<Interview | null>(null);
  const [deletingInterview, setDeletingInterview] = React.useState<Interview | null>(null);
  const [followUpModalOpen, setFollowUpModalOpen] = React.useState(false);
  const [editingFollowUp, setEditingFollowUp] = React.useState<FollowUp | null>(null);
  const [deletingFollowUp, setDeletingFollowUp] = React.useState<FollowUp | null>(null);

  React.useEffect(() => {
    if (application && !editingNotes) setNotesDraft(application.notes ?? "");
  }, [application, editingNotes]);

  const nextFollowUp = React.useMemo(() => {
    if (!application?.followUps) return null;
    return (
      application.followUps
        .filter((followUp) => !followUp.completed)
        .sort(
          (a, b) =>
            new Date(a.followUpDate).getTime() - new Date(b.followUpDate).getTime(),
        )[0] ?? null
    );
  }, [application]);

  const saveNotes = async () => {
    if (!application) return;
    setSavingNotes(true);
    try {
      const updated = await api.put<Application>(`/applications/${application.id}`, {
        notes: notesDraft.trim() ? notesDraft : null,
      });
      setData(updated);
      setEditingNotes(false);
      toast.success("Notes saved");
      notifyDataChanged();
    } catch (caught) {
      toast.error(caught instanceof ApiError ? caught.message : "Could not save notes");
    } finally {
      setSavingNotes(false);
    }
  };

  const deleteApplication = async () => {
    if (!application) return;
    setDeleting(true);
    try {
      await api.delete(`/applications/${application.id}`);
      toast.success("Application deleted");
      notifyDataChanged();
      router.push("/applications");
    } catch (caught) {
      toast.error(caught instanceof ApiError ? caught.message : "Could not delete application");
      setDeleting(false);
    }
  };

  const toggleInterview = async (interview: Interview) => {
    try {
      await api.put(`/interviews/${interview.id}`, { completed: !interview.completed });
      toast.success(interview.completed ? "Interview reopened" : "Interview marked complete");
      await refresh();
      notifyDataChanged();
    } catch (caught) {
      toast.error(caught instanceof ApiError ? caught.message : "Could not update interview");
    }
  };

  const removeInterview = async () => {
    if (!deletingInterview) return;
    try {
      await api.delete(`/interviews/${deletingInterview.id}`);
      toast.success("Interview removed");
      setDeletingInterview(null);
      await refresh();
      notifyDataChanged();
    } catch (caught) {
      toast.error(caught instanceof ApiError ? caught.message : "Could not remove interview");
    }
  };

  const toggleFollowUp = async (followUp: FollowUp) => {
    try {
      await api.patch(`/follow-ups/${followUp.id}/complete`, { completed: !followUp.completed });
      toast.success(followUp.completed ? "Follow-up reopened" : "Follow-up completed");
      await refresh();
      notifyDataChanged();
    } catch (caught) {
      toast.error(caught instanceof ApiError ? caught.message : "Could not update follow-up");
    }
  };

  const removeFollowUp = async () => {
    if (!deletingFollowUp) return;
    try {
      await api.delete(`/follow-ups/${deletingFollowUp.id}`);
      toast.success("Follow-up removed");
      setDeletingFollowUp(null);
      await refresh();
      notifyDataChanged();
    } catch (caught) {
      toast.error(caught instanceof ApiError ? caught.message : "Could not remove follow-up");
    }
  };

  if (loading && !application) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-4 w-32" />
        <div className="surface-card p-6">
          <div className="flex gap-4">
            <Skeleton className="h-14 w-14 rounded-2xl" />
            <div className="flex-1 space-y-2.5">
              <Skeleton className="h-5 w-48" />
              <Skeleton className="h-3.5 w-64" />
              <Skeleton className="h-6 w-40 rounded-full" />
            </div>
          </div>
        </div>
        <div className="grid gap-4 lg:grid-cols-3">
          <Skeleton className="h-64 lg:col-span-2" />
          <Skeleton className="h-64" />
        </div>
      </div>
    );
  }

  if (!application) {
    return (
      <div className="surface-card">
        <EmptyState
          icon={Circle}
          title="Application not found"
          description={error ?? "This application may have been deleted."}
          action={
            <Button variant="secondary" onClick={() => router.push("/applications")}>
              Back to applications
            </Button>
          }
        />
      </div>
    );
  }

  const sortedInterviews = [...(application.interviews ?? [])].sort(
    (a, b) => new Date(a.interviewDate).getTime() - new Date(b.interviewDate).getTime(),
  );
  const sortedFollowUps = [...(application.followUps ?? [])].sort(
    (a, b) => new Date(a.followUpDate).getTime() - new Date(b.followUpDate).getTime(),
  );

  return (
    <div className="space-y-4">
      <Link
        href="/applications"
        className="inline-flex items-center gap-1.5 rounded-lg px-1 py-0.5 text-[12.5px] font-medium text-muted transition hover:text-ink"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        All applications
      </Link>

      <section className="surface-card p-5 sm:p-6">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex min-w-0 gap-4">
            <span
              className={cn(
                "flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl text-[17px] font-semibold",
                companyTint(application.companyName),
              )}
            >
              {initials(application.companyName)}
            </span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-[22px] font-semibold leading-tight tracking-[-0.02em] text-ink">
                  {application.companyName}
                </h1>
                {application.isSample ? <SampleBadge /> : null}
                {application.companyWebsite ? (
                  <a
                    href={application.companyWebsite}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 rounded-md px-1 py-0.5 text-[11.5px] font-medium text-accent hover:bg-accent-soft"
                  >
                    {domainOf(application.companyWebsite)}
                    <ExternalLink className="h-3 w-3" />
                  </a>
                ) : null}
              </div>
              <p className="mt-1 text-[14px] text-[#5E6472]">{application.jobTitle}</p>
              <div className="mt-3 flex flex-wrap items-center gap-1.5">
                <Pill tone="neutral">{EMPLOYMENT_LABELS[application.employmentType]}</Pill>
                <Pill tone="neutral">{ARRANGEMENT_LABELS[application.workArrangement]}</Pill>
                {application.location ? (
                  <Pill tone="neutral">
                    <MapPin className="h-3 w-3" />
                    {application.location}
                  </Pill>
                ) : null}
                {application.salaryRange ? <Pill tone="accent">{application.salaryRange}</Pill> : null}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:justify-end">
            <StatusMenu application={application} />
            <Button
              variant="secondary"
              size="sm"
              onClick={() => openApplicationForm(application)}
            >
              <Pencil className="h-3.5 w-3.5" />
              Edit
            </Button>
            <Button
              variant="secondary"
              size="icon"
              aria-label="Delete application"
              onClick={() => setConfirmDelete(true)}
              className="h-9 w-9 text-[#C14343] hover:border-[#F3D3D3] hover:bg-danger-soft"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>
      </section>

      <div className="grid items-start gap-4 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <section className="surface-card p-5 sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-sm font-semibold text-ink">Notes</h2>
                <p className="mt-0.5 text-[12px] text-muted">
                  Contacts, prep thoughts and anything worth remembering
                </p>
              </div>
              {!editingNotes ? (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    setNotesDraft(application.notes ?? "");
                    setEditingNotes(true);
                  }}
                >
                  <Pencil className="h-3.5 w-3.5" />
                  {application.notes ? "Edit" : "Add note"}
                </Button>
              ) : null}
            </div>

            {editingNotes ? (
              <div className="mt-4">
                <Textarea
                  value={notesDraft}
                  onChange={(event) => setNotesDraft(event.target.value)}
                  rows={5}
                  placeholder="Write anything you want to remember about this role…"
                  aria-label="Application notes"
                />
                <div className="mt-3 flex justify-end gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setEditingNotes(false);
                      setNotesDraft(application.notes ?? "");
                    }}
                    disabled={savingNotes}
                  >
                    Cancel
                  </Button>
                  <Button size="sm" onClick={() => void saveNotes()} loading={savingNotes}>
                    Save note
                  </Button>
                </div>
              </div>
            ) : application.notes ? (
              <p className="mt-4 whitespace-pre-line text-[13px] leading-relaxed text-[#4B5160]">
                {application.notes}
              </p>
            ) : (
              <div className="mt-4 rounded-xl border border-dashed border-line bg-[#FCFCFD] px-4 py-6 text-center">
                <p className="text-[12.5px] text-muted">
                  No notes yet. Capture the recruiter, the role scope or your prep plan.
                </p>
              </div>
            )}
          </section>

          <section className="surface-card overflow-hidden">
            <div className="flex items-center justify-between gap-3 px-5 py-4">
              <div>
                <h2 className="flex items-center gap-2 text-sm font-semibold text-ink">
                  Interviews
                  <span className="rounded-md bg-canvas px-1.5 py-0.5 text-[10.5px] font-semibold text-muted">
                    {sortedInterviews.length}
                  </span>
                </h2>
                <p className="mt-0.5 text-[12px] text-muted">Rounds scheduled for this role</p>
              </div>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  setEditingInterview(null);
                  setInterviewModalOpen(true);
                }}
              >
                <CalendarPlus className="h-3.5 w-3.5" />
                Add
              </Button>
            </div>
            <div className="border-t border-line">
              {sortedInterviews.length === 0 ? (
                <EmptyState
                  compact
                  icon={CalendarClock}
                  title="No interviews yet"
                  description="When a conversation is scheduled, add it here to keep the details together."
                />
              ) : (
                <ul className="divide-y divide-line">
                  {sortedInterviews.map((interview) => {
                    const date = new Date(interview.interviewDate);
                    const overdue =
                      !interview.completed && date.getTime() < new Date().setHours(0, 0, 0, 0);
                    return (
                      <li
                        key={interview.id}
                        className={cn(
                          "group flex items-start gap-3 px-5 py-4",
                          interview.completed ? "opacity-70" : "",
                        )}
                      >
                        <span
                          className={cn(
                            "flex h-11 w-11 shrink-0 flex-col items-center justify-center rounded-xl border text-center",
                            interview.completed
                              ? "border-line bg-[#FBFBFD]"
                              : overdue
                                ? "border-[#F3D3D3] bg-danger-soft"
                                : "border-[#DFDDFB] bg-accent-soft",
                          )}
                        >
                          <span className="text-[9px] font-semibold uppercase tracking-wide text-muted">
                            {date.toLocaleString("en-US", { month: "short" })}
                          </span>
                          <span
                            className={cn(
                              "text-[14px] font-semibold leading-tight",
                              interview.completed
                                ? "text-muted"
                                : overdue
                                  ? "text-[#C14343]"
                                  : "text-accent",
                            )}
                          >
                            {date.getDate()}
                          </span>
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <p className="text-[12.5px] font-medium text-ink">
                              {INTERVIEW_TYPE_LABELS[interview.interviewType]} interview
                              {interview.interviewTime
                                ? ` · ${formatTime(interview.interviewTime)}`
                                : ""}
                            </p>
                            {interview.completed ? (
                              <Pill tone="success">Completed</Pill>
                            ) : overdue ? (
                              <Pill tone="danger">Needs update</Pill>
                            ) : (
                              <Pill tone="accent">Upcoming</Pill>
                            )}
                          </div>
                          <p className="mt-0.5 text-[11.5px] text-muted">
                            {formatLongDate(interview.interviewDate)}
                            {interview.location ? ` · ${interview.location}` : ""}
                          </p>
                          {interview.meetingLink ? (
                            <a
                              href={interview.meetingLink}
                              target="_blank"
                              rel="noreferrer"
                              className="mt-1 inline-flex items-center gap-1 text-[11.5px] font-medium text-accent hover:underline"
                            >
                              <Link2 className="h-3 w-3" />
                              Join meeting
                            </a>
                          ) : null}
                          {interview.notes ? (
                            <p className="mt-1 line-clamp-2 text-[12px] leading-relaxed text-[#5E6472]">
                              {interview.notes}
                            </p>
                          ) : null}
                        </div>
                        <div className="flex shrink-0 items-center gap-0.5 opacity-100 transition sm:opacity-0 sm:group-hover:opacity-100 sm:focus-within:opacity-100">
                          <button
                            type="button"
                            onClick={() => void toggleInterview(interview)}
                            aria-label={
                              interview.completed ? "Reopen interview" : "Mark interview complete"
                            }
                            className="icon-btn h-8 w-8"
                          >
                            {interview.completed ? (
                              <Undo2 className="h-3.5 w-3.5" />
                            ) : (
                              <Check className="h-3.5 w-3.5" />
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingInterview(interview);
                              setInterviewModalOpen(true);
                            }}
                            aria-label="Edit interview"
                            className="icon-btn h-8 w-8"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeletingInterview(interview)}
                            aria-label="Delete interview"
                            className="icon-btn h-8 w-8 hover:text-danger"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </section>

          <section className="surface-card overflow-hidden">
            <div className="flex items-center justify-between gap-3 px-5 py-4">
              <div>
                <h2 className="flex items-center gap-2 text-sm font-semibold text-ink">
                  Follow-ups
                  <span className="rounded-md bg-canvas px-1.5 py-0.5 text-[10.5px] font-semibold text-muted">
                    {sortedFollowUps.length}
                  </span>
                </h2>
                <p className="mt-0.5 text-[12px] text-muted">Keep the conversation warm</p>
              </div>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  setEditingFollowUp(null);
                  setFollowUpModalOpen(true);
                }}
              >
                <Plus className="h-3.5 w-3.5" />
                Add
              </Button>
            </div>
            <div className="border-t border-line">
              {sortedFollowUps.length === 0 ? (
                <EmptyState
                  compact
                  icon={BellRing}
                  title="No follow-ups scheduled"
                  description="Add a reminder so promising conversations don't go cold."
                />
              ) : (
                <ul className="divide-y divide-line">
                  {sortedFollowUps.map((followUp) => {
                    const overdue =
                      !followUp.completed &&
                      new Date(followUp.followUpDate).getTime() < new Date().setHours(0, 0, 0, 0);
                    return (
                      <li key={followUp.id} className="group flex items-start gap-3 px-5 py-3.5">
                        <button
                          type="button"
                          onClick={() => void toggleFollowUp(followUp)}
                          aria-label={
                            followUp.completed ? "Mark follow-up incomplete" : "Complete follow-up"
                          }
                          className={cn(
                            "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition",
                            followUp.completed
                              ? "border-success bg-success text-white"
                              : "border-[#D5D8E2] text-transparent hover:border-success hover:text-success",
                          )}
                        >
                          <Check className="h-3 w-3" strokeWidth={3} />
                        </button>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <p
                              className={cn(
                                "text-[12.5px] font-medium",
                                followUp.completed ? "text-muted line-through" : "text-ink",
                              )}
                            >
                              {formatShortDate(followUp.followUpDate)}
                            </p>
                            {followUp.completed ? (
                              <Pill tone="success">Completed</Pill>
                            ) : overdue ? (
                              <Pill tone="danger">{relativeDueLabel(followUp.followUpDate)}</Pill>
                            ) : (
                              <Pill tone="neutral">{relativeDueLabel(followUp.followUpDate)}</Pill>
                            )}
                          </div>
                          {followUp.notes ? (
                            <p className="mt-0.5 text-[12px] text-[#5E6472]">{followUp.notes}</p>
                          ) : null}
                        </div>
                        <div className="flex shrink-0 items-center gap-0.5 sm:opacity-0 sm:group-hover:opacity-100 sm:focus-within:opacity-100">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingFollowUp(followUp);
                              setFollowUpModalOpen(true);
                            }}
                            aria-label="Edit follow-up"
                            className="icon-btn h-8 w-8"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeletingFollowUp(followUp)}
                            aria-label="Delete follow-up"
                            className="icon-btn h-8 w-8 hover:text-danger"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </section>
        </div>

        <div className="space-y-4">
          <section className="surface-card p-5">
            <h2 className="text-sm font-semibold text-ink">Application details</h2>
            <dl className="mt-3 divide-y divide-line text-[12.5px]">
              <DetailRow label="Status">
                <StatusBadge status={application.status} />
              </DetailRow>
              <DetailRow label="Applied">
                <span className="font-medium text-ink">{formatLongDate(application.applicationDate)}</span>
              </DetailRow>
              <DetailRow label="Employment">
                <span className="text-ink">{EMPLOYMENT_LABELS[application.employmentType]}</span>
              </DetailRow>
              <DetailRow label="Arrangement">
                <span className="text-ink">{ARRANGEMENT_LABELS[application.workArrangement]}</span>
              </DetailRow>
              <DetailRow label="Location">
                <span className="text-ink">{application.location ?? "—"}</span>
              </DetailRow>
              <DetailRow label="Salary">
                <span className="text-ink">{application.salaryRange ?? "—"}</span>
              </DetailRow>
              <DetailRow label="Job posting">
                {application.jobUrl ? (
                  <a
                    href={application.jobUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 font-medium text-accent hover:underline"
                  >
                    View posting
                    <ExternalLink className="h-3 w-3" />
                  </a>
                ) : (
                  <span className="text-muted">—</span>
                )}
              </DetailRow>
              <DetailRow label="Source">
                <span className="text-muted">
                  {application.isSample ? "Waypoint sample data" : "Added by you"}
                </span>
              </DetailRow>
            </dl>
            <p className="mt-3 border-t border-line pt-3 text-[11px] text-[#A2A8B4]">
              Last updated {formatShortDate(application.updatedAt)}
            </p>
          </section>

          <section className="surface-card p-5">
            <h2 className="text-sm font-semibold text-ink">Next follow-up</h2>
            {nextFollowUp ? (
              <div className="mt-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-[17px] font-semibold tracking-tight text-ink">
                      {formatLongDate(nextFollowUp.followUpDate)}
                    </p>
                    <p className="mt-0.5 text-[12px] text-muted">
                      {relativeDueLabel(nextFollowUp.followUpDate)}
                    </p>
                  </div>
                  {new Date(nextFollowUp.followUpDate) < new Date(new Date().setHours(0, 0, 0, 0)) ? (
                    <Pill tone="danger">Overdue</Pill>
                  ) : (
                    <Pill tone="neutral">Upcoming</Pill>
                  )}
                </div>
                {nextFollowUp.notes ? (
                  <p className="mt-2 text-[12px] leading-relaxed text-[#5E6472]">{nextFollowUp.notes}</p>
                ) : null}
                <div className="mt-3 flex gap-2">
                  <Button
                    size="sm"
                    variant="soft"
                    onClick={() => void toggleFollowUp(nextFollowUp)}
                    className="flex-1"
                  >
                    <Check className="h-3.5 w-3.5" />
                    Mark done
                  </Button>
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => {
                      setEditingFollowUp(nextFollowUp);
                      setFollowUpModalOpen(true);
                    }}
                  >
                    Reschedule
                  </Button>
                </div>
              </div>
            ) : (
              <div className="mt-3">
                <p className="text-[12.5px] leading-relaxed text-muted">
                  Nothing scheduled. A short check-in keeps momentum going.
                </p>
                <Button
                  size="sm"
                  variant="secondary"
                  className="mt-3 w-full"
                  onClick={() => {
                    setEditingFollowUp(null);
                    setFollowUpModalOpen(true);
                  }}
                >
                  <CalendarPlus className="h-3.5 w-3.5" />
                  Schedule follow-up
                </Button>
              </div>
            )}
          </section>

          <section className="surface-card p-5">
            <h2 className="text-sm font-semibold text-ink">Interview prep</h2>
            <p className="mt-1.5 text-[12px] leading-relaxed text-muted">
              {sortedInterviews.filter((interview) => !interview.completed).length > 0
                ? `${
                    sortedInterviews.filter((interview) => !interview.completed).length
                  } upcoming ${
                    sortedInterviews.filter((interview) => !interview.completed).length === 1
                      ? "interview"
                      : "interviews"
                  } for this role. Review the notes before each round.`
                : "No upcoming interviews. Keep the pipeline warm with a follow-up."}
            </p>
            <Button
              size="sm"
              className="mt-3 w-full"
              onClick={() => {
                setEditingInterview(null);
                setInterviewModalOpen(true);
              }}
            >
              <Plus className="h-3.5 w-3.5" />
              Add interview
            </Button>
          </section>
        </div>
      </div>

      <InterviewModal
        open={interviewModalOpen}
        onClose={() => setInterviewModalOpen(false)}
        interview={editingInterview}
        applicationId={application.id}
      />
      <FollowUpModal
        open={followUpModalOpen}
        onClose={() => setFollowUpModalOpen(false)}
        followUp={editingFollowUp}
        applicationId={application.id}
      />

      <ConfirmDialog
        open={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        onConfirm={deleteApplication}
        loading={deleting}
        title="Delete this application?"
        description={`This permanently removes ${application.companyName} — ${application.jobTitle}, including its interviews and follow-ups.`}
      />
      <ConfirmDialog
        open={Boolean(deletingInterview)}
        onClose={() => setDeletingInterview(null)}
        onConfirm={removeInterview}
        title="Delete this interview?"
        description="The interview and its notes will be removed from this application."
      />
      <ConfirmDialog
        open={Boolean(deletingFollowUp)}
        onClose={() => setDeletingFollowUp(null)}
        onConfirm={removeFollowUp}
        title="Delete this follow-up?"
        description="This reminder will be removed from the application."
      />
    </div>
  );
}

function DetailRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3 py-2.5">
      <dt className="shrink-0 text-[11.5px] text-muted">{label}</dt>
      <dd className="min-w-0 text-right">{children}</dd>
    </div>
  );
}

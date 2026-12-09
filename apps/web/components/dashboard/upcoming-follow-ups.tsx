"use client";

import Link from "next/link";
import { ArrowRight, BellRing } from "lucide-react";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { StatusBadge } from "@/components/ui/badge";
import { api, ApiError } from "@/lib/api";
import { notifyDataChanged } from "@/lib/utils";
import { toast } from "sonner";
import { cn, dueState, formatShortDate, relativeDueLabel } from "@/lib/utils";
import type { FollowUp } from "@/types";

export function UpcomingFollowUps({
  followUps,
  loading,
}: {
  followUps: FollowUp[] | null;
  loading: boolean;
}) {
  const handleComplete = async (followUp: FollowUp) => {
    try {
      await api.patch(`/follow-ups/${followUp.id}/complete`, { completed: true });
      toast.success("Follow-up completed", {
        description: followUp.application?.companyName ?? undefined,
      });
      notifyDataChanged();
    } catch (caught) {
      toast.error(caught instanceof ApiError ? caught.message : "Could not complete follow-up");
    }
  };

  return (
    <section className="surface-card flex flex-col overflow-hidden">
      <div className="flex items-center justify-between gap-3 px-5 py-4">
        <div>
          <h2 className="text-sm font-semibold text-ink">Upcoming follow-ups</h2>
          <p className="mt-0.5 text-[12px] text-muted">Keep the conversation moving</p>
        </div>
        <Link
          href="/follow-ups"
          className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[12px] font-medium text-accent transition hover:bg-accent-soft"
        >
          All
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <div className="flex-1 border-t border-line">
        {loading && !followUps ? (
          <div className="space-y-3 p-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <div key={index} className="flex items-center gap-3">
                <Skeleton className="h-8 w-8 rounded-lg" />
                <div className="flex-1 space-y-1.5">
                  <Skeleton className="h-2.5 w-24" />
                  <Skeleton className="h-2 w-16" />
                </div>
                <Skeleton className="h-5 w-14 rounded-full" />
              </div>
            ))}
          </div>
        ) : !followUps || followUps.length === 0 ? (
          <EmptyState
            compact
            icon={BellRing}
            title="No follow-ups scheduled"
            description="Add a follow-up date to an application and it will show up here."
          />
        ) : (
          <ul className="divide-y divide-line">
            {followUps.map((followUp) => {
              const state = dueState(followUp);
              return (
                <li key={followUp.id} className="group flex items-center gap-3 px-4 py-3">
                  <span
                    className={cn(
                      "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border",
                      state === "overdue"
                        ? "border-[#F3D3D3] bg-danger-soft text-[#C14343]"
                        : state === "today"
                          ? "border-[#F6E7C6] bg-warning-soft text-[#B47A18]"
                          : "border-line bg-canvas text-[#8C929E]",
                    )}
                  >
                    <BellRing className="h-3.5 w-3.5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <Link
                      href={
                        followUp.application
                          ? `/applications/${followUp.application.id}`
                          : "/follow-ups"
                      }
                      className="block truncate text-[12.5px] font-medium text-ink hover:text-accent"
                    >
                      {followUp.application?.companyName ?? "Application"}
                    </Link>
                    <p className="mt-0.5 truncate text-[11px] text-muted">
                      {followUp.application?.jobTitle ?? "Follow up"}
                    </p>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-1">
                    <span
                      className={cn(
                        "text-[11px] font-medium tabular",
                        state === "overdue"
                          ? "text-[#C14343]"
                          : state === "today"
                            ? "text-[#B47A18]"
                            : "text-muted",
                      )}
                    >
                      {relativeDueLabel(followUp.followUpDate)}
                    </span>
                    <button
                      type="button"
                      onClick={() => void handleComplete(followUp)}
                      className="text-[10.5px] font-medium text-[#9AA0AC] opacity-0 transition hover:text-success group-hover:opacity-100 focus-visible:opacity-100"
                    >
                      Mark done
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}

"use client";

import Link from "next/link";
import { ArrowRight, BriefcaseBusiness } from "lucide-react";
import { ApplicationActions } from "@/components/applications/application-actions";
import { StatusMenu } from "@/components/applications/status-menu";
import { EmptyState } from "@/components/ui/empty-state";
import { SampleBadge } from "@/components/ui/badge";
import { TableSkeleton } from "@/components/ui/skeleton";
import { useApplicationModal } from "@/components/providers/application-modal-provider";
import { Button } from "@/components/ui/button";
import {
  companyTint,
  formatShortDate,
  initials,
  relativeDueLabel,
  cn,
} from "@/lib/utils";
import type { Application } from "@/types";

export function RecentApplications({
  applications,
  loading,
}: {
  applications: Application[] | null;
  loading: boolean;
}) {
  const { openApplicationForm } = useApplicationModal();

  return (
    <section className="surface-card overflow-hidden xl:col-span-2">
      <div className="flex items-center justify-between gap-3 px-5 py-4">
        <div>
          <h2 className="text-sm font-semibold text-ink">Recent applications</h2>
          <p className="mt-0.5 text-[12px] text-muted">The latest roles added to your pipeline</p>
        </div>
        <Link
          href="/applications"
          className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[12px] font-medium text-accent transition hover:bg-accent-soft"
        >
          View all
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <div className="border-t border-line">
        {loading && !applications ? (
          <TableSkeleton rows={5} />
        ) : !applications || applications.length === 0 ? (
          <EmptyState
            compact
            icon={BriefcaseBusiness}
            title="No applications yet"
            description="Add your first application to start tracking your search."
            action={
              <Button size="sm" onClick={() => openApplicationForm()}>
                Add application
              </Button>
            }
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-left">
              <thead>
                <tr className="text-[10.5px] font-medium uppercase tracking-[0.06em] text-[#9AA0AC]">
                  <th scope="col" className="py-2.5 pl-5 pr-3 font-medium">Company</th>
                  <th scope="col" className="px-3 py-2.5 font-medium">Position</th>
                  <th scope="col" className="hidden px-3 py-2.5 font-medium md:table-cell">Applied</th>
                  <th scope="col" className="px-3 py-2.5 font-medium">Status</th>
                  <th scope="col" className="hidden px-3 py-2.5 font-medium lg:table-cell">Follow-up</th>
                  <th scope="col" className="py-2.5 pl-3 pr-4 text-right font-medium">
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {applications.map((application) => (
                  <tr
                    key={application.id}
                    className="group text-[13px] transition-colors hover:bg-[#FBFBFD]"
                  >
                    <td className="py-3 pl-5 pr-3">
                      <div className="flex items-center gap-2.5">
                        <span
                          className={cn(
                            "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[10.5px] font-semibold",
                            companyTint(application.companyName),
                          )}
                        >
                          {initials(application.companyName)}
                        </span>
                        <div className="min-w-0">
                          <Link
                            href={`/applications/${application.id}`}
                            className="flex items-center gap-1.5 truncate font-medium text-ink hover:text-accent"
                          >
                            {application.companyName}
                            {application.isSample ? <SampleBadge /> : null}
                          </Link>
                          <p className="mt-0.5 truncate text-[11px] text-muted">{application.location ?? "—"}</p>
                        </div>
                      </div>
                    </td>
                    <td className="max-w-[190px] px-3 py-3">
                      <Link
                        href={`/applications/${application.id}`}
                        className="line-clamp-1 text-[12.5px] text-[#414655] hover:text-ink"
                      >
                        {application.jobTitle}
                      </Link>
                    </td>
                    <td className="hidden whitespace-nowrap px-3 py-3 text-[12px] tabular text-muted md:table-cell">
                      {formatShortDate(application.applicationDate)}
                    </td>
                    <td className="whitespace-nowrap px-3 py-3">
                      <StatusMenu application={application} />
                    </td>
                    <td className="hidden whitespace-nowrap px-3 py-3 text-[12px] lg:table-cell">
                      {application.followUpDate ? (
                        <span
                          className={cn(
                            "tabular",
                            new Date(application.followUpDate) < new Date(new Date().setHours(0, 0, 0, 0))
                              ? "font-medium text-[#C14343]"
                              : "text-muted",
                          )}
                        >
                          {relativeDueLabel(application.followUpDate)}
                        </span>
                      ) : (
                        <span className="text-[#C2C7D1]">—</span>
                      )}
                    </td>
                    <td className="py-3 pl-3 pr-4 text-right">
                      <ApplicationActions application={application} className="inline-block" />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}

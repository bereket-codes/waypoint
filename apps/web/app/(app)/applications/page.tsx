"use client";

import * as React from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowRight,
  BriefcaseBusiness,
  Plus,
  RotateCw,
  Search,
  SearchX,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/form";
import { EmptyState } from "@/components/ui/empty-state";
import { SampleBadge } from "@/components/ui/badge";
import { TableSkeleton } from "@/components/ui/skeleton";
import { StatusMenu } from "@/components/applications/status-menu";
import { ApplicationActions } from "@/components/applications/application-actions";
import { useApplicationModal } from "@/components/providers/application-modal-provider";
import { useApiResource, useDebouncedValue } from "@/hooks/useData";
import { EMPLOYMENT_LABELS, STATUS_META, STATUS_ORDER } from "@/lib/constants";
import { searchParamsString } from "@/lib/api";
import {
  cn,
  companyTint,
  domainOf,
  formatShortDate,
  initials,
  relativeDueLabel,
} from "@/lib/utils";
import type {
  Application,
  ApplicationFilters,
  ApplicationListResult,
  ApplicationStatus,
  EmploymentType,
} from "@/types";

const defaultFilters: ApplicationFilters = {
  search: "",
  status: "ALL",
  employmentType: "ALL",
  sort: "date_desc",
};

function ApplicationsPageContent() {
  const searchParams = useSearchParams();
  const { openApplicationForm } = useApplicationModal();
  const [filters, setFilters] = React.useState<ApplicationFilters>({
    ...defaultFilters,
    search: searchParams.get("search") ?? "",
  });
  const debouncedSearch = useDebouncedValue(filters.search, 250);

  React.useEffect(() => {
    const fromUrl = searchParams.get("search");
    if (fromUrl !== null) {
      setFilters((current) =>
        current.search === fromUrl ? current : { ...current, search: fromUrl },
      );
    }
  }, [searchParams]);

  const query = searchParamsString({
    search: debouncedSearch.trim() || undefined,
    status: filters.status === "ALL" ? undefined : filters.status,
    employmentType: filters.employmentType === "ALL" ? undefined : filters.employmentType,
    sort: filters.sort,
  });

  const { data, loading, error, refresh } = useApiResource<ApplicationListResult>(
    `/applications${query}`,
  );

  const applications = data?.applications ?? [];
  const hasFilters =
    filters.search.trim().length > 0 ||
    filters.status !== "ALL" ||
    filters.employmentType !== "ALL" ||
    filters.sort !== "date_desc";

  const clearFilters = () => setFilters(defaultFilters);

  return (
    <div>
      <PageHeader
        title="Applications"
        description={
          data
            ? `${data.total} ${data.total === 1 ? "application" : "applications"} in your workspace · ${
                applications.length
              } shown`
            : "Every role you're tracking, in one quiet place."
        }
        actions={
          <Button onClick={() => openApplicationForm()}>
            <Plus className="h-4 w-4" strokeWidth={2.2} />
            Add application
          </Button>
        }
      />

      <div className="surface-card mb-4 p-3.5 sm:p-4">
        <div className="flex flex-col gap-2.5 xl:flex-row xl:items-center">
          <div className="relative min-w-0 flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9AA0AC]" />
            <Input
              value={filters.search}
              onChange={(event) =>
                setFilters((current) => ({ ...current, search: event.target.value }))
              }
              placeholder="Search by company or job title…"
              aria-label="Search applications"
              className="pl-9 pr-9"
            />
            {filters.search ? (
              <button
                type="button"
                onClick={() => setFilters((current) => ({ ...current, search: "" }))}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-[#9AA0AC] hover:text-ink"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            ) : null}
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:flex sm:flex-wrap sm:items-center">
            <Select
              value={filters.status}
              onChange={(event) =>
                setFilters((current) => ({
                  ...current,
                  status: event.target.value as ApplicationStatus | "ALL",
                }))
              }
              aria-label="Filter by status"
              className="min-w-[142px]"
            >
              <option value="ALL">All statuses</option>
              {STATUS_ORDER.map((status) => (
                <option key={status} value={status}>
                  {STATUS_META[status].label}
                </option>
              ))}
            </Select>

            <Select
              value={filters.employmentType}
              onChange={(event) =>
                setFilters((current) => ({
                  ...current,
                  employmentType: event.target.value as EmploymentType | "ALL",
                }))
              }
              aria-label="Filter by employment type"
              className="min-w-[142px]"
            >
              <option value="ALL">All types</option>
              {Object.entries(EMPLOYMENT_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </Select>

            <Select
              value={filters.sort}
              onChange={(event) =>
                setFilters((current) => ({
                  ...current,
                  sort: event.target.value as ApplicationFilters["sort"],
                }))
              }
              aria-label="Sort applications"
              className="col-span-2 min-w-[160px] sm:col-span-1"
            >
              <option value="date_desc">Newest first</option>
              <option value="date_asc">Oldest first</option>
              <option value="company_asc">Company A–Z</option>
              <option value="company_desc">Company Z–A</option>
            </Select>

            {hasFilters ? (
              <button
                type="button"
                onClick={clearFilters}
                className="col-span-2 inline-flex items-center justify-center gap-1.5 rounded-xl px-2.5 py-2 text-[12.5px] font-medium text-muted transition hover:bg-canvas hover:text-ink sm:col-span-1"
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
                Clear filters
              </button>
            ) : null}
          </div>
        </div>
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
        <div className="surface-card overflow-hidden">
          <TableSkeleton rows={7} />
        </div>
      ) : applications.length === 0 ? (
        <div className="surface-card">
          {hasFilters ? (
            <EmptyState
              icon={SearchX}
              title="No applications match those filters"
              description="Try a different search term or clear the filters to see everything again."
              action={
                <Button variant="secondary" onClick={clearFilters}>
                  Clear filters
                </Button>
              }
            />
          ) : (
            <EmptyState
              icon={BriefcaseBusiness}
              title="No applications yet"
              description="Add the roles you're interested in and Waypoint will keep the whole search organized."
              action={
                <Button onClick={() => openApplicationForm()}>
                  <Plus className="h-4 w-4" />
                  Add your first application
                </Button>
              }
            />
          )}
        </div>
      ) : (
        <>
          {/* Desktop table */}
          <div className="surface-card hidden overflow-hidden md:block">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[660px] text-left">
                <thead>
                  <tr className="border-b border-line bg-[#FBFBFD] text-[10.5px] font-medium uppercase tracking-[0.06em] text-[#9AA0AC]">
                    <th scope="col" className="pl-4 pr-3 py-3 font-medium sm:pl-5">Company</th>
                    <th scope="col" className="px-3 py-3 font-medium">Position</th>
                    <th scope="col" className="px-3 py-3 font-medium">Applied</th>
                    <th scope="col" className="px-3 py-3 font-medium">Status</th>
                    <th scope="col" className="hidden px-3 py-3 font-medium xl:table-cell">Follow-up</th>
                    <th scope="col" className="px-3 py-3 text-right font-medium">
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
                      <td className="pl-4 pr-3 py-3.5 sm:pl-5">
                        <div className="flex items-center gap-3">
                          <span
                            className={cn(
                              "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-[11px] font-semibold",
                              companyTint(application.companyName),
                            )}
                          >
                            {initials(application.companyName)}
                          </span>
                          <div className="min-w-0">
                            <Link
                              href={`/applications/${application.id}`}
                              className="flex items-center gap-1.5 truncate font-medium text-ink transition hover:text-accent"
                            >
                              {application.companyName}
                              {application.isSample ? <SampleBadge /> : null}
                            </Link>
                            <p className="mt-0.5 truncate text-[11px] text-muted">
                              {domainOf(application.companyWebsite) ?? application.location ?? "—"}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="max-w-[190px] px-3 py-3.5">
                        <Link
                          href={`/applications/${application.id}`}
                          className="block truncate text-[12.5px] font-medium text-[#31353F] hover:text-accent"
                        >
                          {application.jobTitle}
                        </Link>
                        <p className="mt-0.5 truncate text-[11px] text-muted">
                          {EMPLOYMENT_LABELS[application.employmentType]} ·{" "}
                          {application.workArrangement === "ONSITE"
                            ? "On-site"
                            : application.workArrangement === "REMOTE"
                              ? "Remote"
                              : "Hybrid"}
                        </p>
                      </td>
                      <td className="whitespace-nowrap px-3 py-3.5 text-[12px] tabular text-muted">
                        {formatShortDate(application.applicationDate)}
                      </td>
                      <td className="whitespace-nowrap px-3 py-3.5">
                        <StatusMenu application={application} />
                      </td>
                      <td className="hidden whitespace-nowrap px-3 py-3.5 text-[12px] xl:table-cell">
                        {application.followUpDate ? (
                          <span
                            className={cn(
                              "tabular",
                              new Date(application.followUpDate) <
                                new Date(new Date().setHours(0, 0, 0, 0))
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
                      <td className="px-3 py-3.5 text-right">
                        <ApplicationActions application={application} className="inline-block" />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile cards */}
          <div className="space-y-2.5 md:hidden">
            {applications.map((application) => (
              <div key={application.id} className="surface-card p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span
                      className={cn(
                        "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-[11px] font-semibold",
                        companyTint(application.companyName),
                      )}
                    >
                      {initials(application.companyName)}
                    </span>
                    <div className="min-w-0">
                      <Link
                        href={`/applications/${application.id}`}
                        className="flex items-center gap-1.5 truncate text-[13.5px] font-semibold text-ink"
                      >
                        {application.companyName}
                        {application.isSample ? <SampleBadge /> : null}
                      </Link>
                      <p className="truncate text-[11.5px] text-muted">{application.jobTitle}</p>
                    </div>
                  </div>
                  <ApplicationActions application={application} className="-mr-1 -mt-1" />
                </div>

                <div className="mt-3 flex items-center justify-between gap-2 border-t border-line pt-3">
                  <StatusMenu application={application} />
                  <span className="text-[11px] tabular text-muted">
                    Applied {formatShortDate(application.applicationDate)}
                  </span>
                </div>

                <div className="mt-2.5 flex items-center justify-between gap-2 text-[11px]">
                  <span className="text-muted">
                    {EMPLOYMENT_LABELS[application.employmentType]} ·{" "}
                    {application.location ?? "—"}
                  </span>
                  {application.followUpDate ? (
                    <span
                      className={cn(
                        "shrink-0 font-medium",
                        new Date(application.followUpDate) <
                          new Date(new Date().setHours(0, 0, 0, 0))
                          ? "text-[#C14343]"
                          : "text-[#8C929E]",
                      )}
                    >
                      Follow-up {relativeDueLabel(application.followUpDate)}
                    </span>
                  ) : null}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-3 flex items-center justify-between px-1 text-[11.5px] text-muted">
            <span>
              Showing {applications.length} of {data?.total ?? applications.length}
            </span>
            <Link
              href="/follow-ups"
              className="inline-flex items-center gap-1 font-medium text-accent hover:underline"
            >
              Manage follow-ups
              <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
        </>
      )}

    </div>
  );
}

export default function ApplicationsPage() {
  return (
    <React.Suspense fallback={<div className="surface-card p-6 text-sm text-muted">Loading…</div>}>
      <ApplicationsPageContent />
    </React.Suspense>
  );
}

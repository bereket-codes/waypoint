"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Bell,
  Briefcase,
  ChevronDown,
  HelpCircle,
  Menu,
  Plus,
  Search,
  Settings2,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dropdown, DropdownDivider, DropdownItem, DropdownLabel } from "@/components/ui/dropdown";
import { useApplicationModal } from "@/components/providers/application-modal-provider";
import { HowItWorksButton } from "@/components/shell/how-it-works";
import { useApiResource, useDebouncedValue } from "@/hooks/useData";
import { api } from "@/lib/api";
import { USER } from "@/lib/constants";
import { cn, dueState, initials, relativeDueLabel } from "@/lib/utils";
import type { Application, ApplicationListResult, DashboardStats, FollowUp } from "@/types";

const TITLES: Record<string, string> = {
  "/dashboard": "Overview",
  "/applications": "Applications",
  "/interviews": "Interviews",
  "/follow-ups": "Follow-ups",
  "/settings": "Settings",
};

function pageTitle(pathname: string) {
  if (pathname.startsWith("/applications/")) return "Application details";
  return TITLES[pathname] ?? "Waypoint";
}

function GlobalSearch() {
  const router = useRouter();
  const inputRef = React.useRef<HTMLInputElement>(null);
  const [query, setQuery] = React.useState("");
  const debounced = useDebouncedValue(query, 220);
  const [results, setResults] = React.useState<Application[]>([]);
  const [open, setOpen] = React.useState(false);
  const [searching, setSearching] = React.useState(false);

  React.useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        inputRef.current?.focus();
      }
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  React.useEffect(() => {
    const term = debounced.trim();
    if (term.length < 2) {
      setResults([]);
      setSearching(false);
      return;
    }
    let cancelled = false;
    setSearching(true);
    api
      .get<ApplicationListResult>(`/applications?search=${encodeURIComponent(term)}&sort=date_desc`)
      .then((data) => {
        if (!cancelled) setResults(data.applications.slice(0, 5));
      })
      .catch(() => {
        if (!cancelled) setResults([]);
      })
      .finally(() => {
        if (!cancelled) setSearching(false);
      });
    return () => {
      cancelled = true;
    };
  }, [debounced]);

  const goToApplication = (id: string) => {
    setOpen(false);
    setQuery("");
    router.push(`/applications/${id}`);
  };

  return (
    <div className="relative hidden w-full max-w-[220px] md:block xl:max-w-[300px]">
      <form
        onSubmit={(event) => {
          event.preventDefault();
          if (!query.trim()) return;
          setOpen(false);
          router.push(`/applications?search=${encodeURIComponent(query.trim())}`);
        }}
      >
        <Search
          className="pointer-events-none absolute left-3 top-1/2 h-[15px] w-[15px] -translate-y-1/2 text-[#9AA0AC]"
          aria-hidden
        />
        <input
          ref={inputRef}
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => window.setTimeout(() => setOpen(false), 140)}
          placeholder="Search applications…"
          aria-label="Search applications"
          className="h-9 w-full rounded-lg border border-line bg-surface pl-9 pr-14 text-[13px] text-ink shadow-card placeholder:text-[#A5ABB6] transition focus:border-accent-ring focus:outline-none focus:ring-4 focus:ring-accent/10"
        />
        <kbd className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 rounded border border-line bg-canvas px-1.5 py-0.5 text-[10px] font-medium text-[#9AA0AC]">
          ⌘K
        </kbd>
      </form>

      {open && debounced.trim().length >= 2 ? (
        <div className="absolute left-0 right-0 top-11 z-40 animate-dropdown-in overflow-hidden rounded-xl border border-line bg-surface shadow-pop">
          {searching && results.length === 0 ? (
            <p className="px-3 py-4 text-center text-xs text-muted">Searching…</p>
          ) : null}
          {!searching && results.length === 0 ? (
            <p className="px-3 py-4 text-center text-xs text-muted">
              No matches for “{debounced.trim()}”
            </p>
          ) : null}
          {results.map((application) => (
            <button
              key={application.id}
              type="button"
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => goToApplication(application.id)}
              className="flex w-full items-center gap-3 px-3 py-2.5 text-left transition hover:bg-canvas"
            >
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-[#F2F3F7] text-[10px] font-semibold text-[#5C6373]">
                {initials(application.companyName)}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[12.5px] font-medium text-ink">
                  {application.companyName}
                </span>
                <span className="block truncate text-[11px] text-muted">{application.jobTitle}</span>
              </span>
              <Briefcase className="h-3.5 w-3.5 text-[#C2C7D1]" />
            </button>
          ))}
          {results.length > 0 ? (
            <button
              type="button"
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => {
                setOpen(false);
                router.push(`/applications?search=${encodeURIComponent(debounced.trim())}`);
              }}
              className="w-full border-t border-line px-3 py-2 text-left text-[11.5px] font-medium text-accent hover:bg-canvas"
            >
              View all results
            </button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

function NotificationsMenu() {
  const { data: pending } = useApiResource<FollowUp[]>("/follow-ups?scope=pending&limit=20");
  const { data: stats } = useApiResource<DashboardStats>("/dashboard/stats");

  const urgent = React.useMemo(
    () =>
      (pending ?? []).filter((followUp) => {
        const state = dueState(followUp);
        return state === "overdue" || state === "today";
      }),
    [pending],
  );

  const count = (stats?.overdueFollowUps ?? 0) + (stats?.dueToday ?? 0);

  return (
    <Dropdown
      panelClassName="w-[320px] p-0"
      trigger={({ toggle, open }) => (
        <button
          type="button"
          onClick={toggle}
          aria-label={`Notifications${count ? `, ${count} need attention` : ""}`}
          aria-expanded={open}
          className="icon-btn relative border-line bg-surface shadow-card"
        >
          <Bell className="h-[17px] w-[17px]" strokeWidth={1.9} />
          {count > 0 ? (
            <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-danger px-1 text-[9.5px] font-semibold text-white ring-2 ring-surface">
              {count > 9 ? "9+" : count}
            </span>
          ) : null}
        </button>
      )}
    >
      {() => (
        <div>
          <div className="flex items-center justify-between border-b border-line px-4 py-3">
            <p className="text-[13px] font-semibold text-ink">Notifications</p>
            <span className="text-[11px] text-muted">{urgent.length} to handle</span>
          </div>
          {urgent.length === 0 ? (
            <div className="px-4 py-6 text-center">
              <p className="text-[12.5px] font-medium text-ink">You&apos;re all caught up</p>
              <p className="mt-1 text-[11.5px] text-muted">
                No overdue or due-today follow-ups.
              </p>
            </div>
          ) : (
            <ul className="max-h-[280px] overflow-y-auto py-1">
              {urgent.slice(0, 5).map((followUp) => (
                <li key={followUp.id}>
                  <Link
                    href="/follow-ups"
                    className="flex items-start gap-2.5 px-4 py-2.5 transition hover:bg-canvas"
                  >
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-warning" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[12px] font-medium text-ink">
                        {followUp.application?.companyName ?? "Application"}
                      </span>
                      <span className="block truncate text-[11px] text-muted">
                        {followUp.application?.jobTitle}
                      </span>
                    </span>
                    <span className="shrink-0 text-[10.5px] font-medium text-[#A9761B]">
                      {relativeDueLabel(followUp.followUpDate)}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
          <Link
            href="/follow-ups"
            className="block border-t border-line px-4 py-2.5 text-center text-[11.5px] font-medium text-accent transition hover:bg-canvas"
          >
            Open follow-ups
          </Link>
        </div>
      )}
    </Dropdown>
  );
}

function ProfileMenu() {
  return (
    <Dropdown
      panelClassName="w-[230px]"
      trigger={({ toggle, open }) => (
        <button
          type="button"
          onClick={toggle}
          aria-label="Open profile menu"
          aria-expanded={open}
          className="flex items-center gap-1.5 rounded-full pl-0.5 pr-1 transition hover:bg-canvas"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#EEEDFD] text-[11px] font-semibold text-accent ring-2 ring-surface">
            {USER.initials}
          </span>
          <ChevronDown className="hidden h-3.5 w-3.5 text-[#9AA0AC] sm:block" />
        </button>
      )}
    >
      {({ close }) => (
        <>
          <div className="px-2.5 py-2">
            <p className="text-[13px] font-medium text-ink">{USER.name}</p>
            <p className="mt-0.5 text-[11px] text-muted">{USER.email}</p>
          </div>
          <DropdownDivider />
          <DropdownLabel>Workspace</DropdownLabel>
          <DropdownItem href="/settings" onClick={close}>
            <Settings2 className="h-4 w-4" />
            Settings
          </DropdownItem>
          <DropdownItem href="/settings#demo-data" onClick={close}>
            <HelpCircle className="h-4 w-4" />
            Demo data
          </DropdownItem>
        </>
      )}
    </Dropdown>
  );
}

export function Topbar({ onOpenMenu }: { onOpenMenu: () => void }) {
  const pathname = usePathname();
  const { openApplicationForm } = useApplicationModal();
  const title = pageTitle(pathname);

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-canvas/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 w-full max-w-[1400px] items-center gap-3 px-4 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={onOpenMenu}
          aria-label="Open navigation"
          className="icon-btn -ml-1 border-line bg-surface shadow-card lg:hidden"
        >
          <Menu className="h-[18px] w-[18px]" />
        </button>

        <div className="min-w-0 flex-1 lg:flex-none">
          <div className="flex items-center gap-1.5 text-[11px] text-[#9AA0AC]">
            <span className="hidden sm:inline">Workspace</span>
            <span className="hidden sm:inline">/</span>
            <span className="truncate text-[12px] font-medium text-[#5E6472]">{title}</span>
          </div>
          <h2 className="truncate text-[15px] font-semibold leading-tight text-ink sm:hidden">
            {title}
          </h2>
        </div>

        <div className="ml-auto flex items-center gap-2">
          <GlobalSearch />
          <HowItWorksButton />
          <NotificationsMenu />
          <div className="hidden h-6 w-px bg-line sm:block" />
          <ProfileMenu />
          <Button
            onClick={() => openApplicationForm()}
            className="ml-0.5 h-9 px-3 sm:px-3.5"
            size="sm"
          >
            <Plus className="h-4 w-4" strokeWidth={2.2} />
            <span className="hidden sm:inline">Add application</span>
            <span className="sm:hidden">Add</span>
          </Button>
        </div>
      </div>
    </header>
  );
}

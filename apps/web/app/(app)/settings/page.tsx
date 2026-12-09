"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  Database,
  Layers,
  RotateCw,
  Save,
  Server,
  Sparkles,
  Trash2,
  TriangleAlert,
} from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/ui/page-header";
import { Button } from "@/components/ui/button";
import { Field, Input, Toggle } from "@/components/ui/form";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Pill } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { api, ApiError } from "@/lib/api";
import { notifyDataChanged, pluralize } from "@/lib/utils";
import type { DemoStatus } from "@/types";

const PROFILE_KEY = "waypoint.profile";
const PREFS_KEY = "waypoint.preferences";

type Profile = { name: string; email: string; headline: string };
type Preferences = {
  followUpReminders: boolean;
  interviewReminders: boolean;
  weeklyDigest: boolean;
};

const defaultProfile: Profile = {
  name: "Alex Morgan",
  email: "alex.morgan@waypoint.app",
  headline: "Product designer · Job search",
};

const defaultPreferences: Preferences = {
  followUpReminders: true,
  interviewReminders: true,
  weeklyDigest: false,
};

export default function SettingsPage() {
  const router = useRouter();
  const [profile, setProfile] = React.useState<Profile>(defaultProfile);
  const [preferences, setPreferences] = React.useState<Preferences>(defaultPreferences);
  const [errors, setErrors] = React.useState<Partial<Record<keyof Profile, string>>>({});
  const [demo, setDemo] = React.useState<DemoStatus | null>(null);
  const [health, setHealth] = React.useState<{
    status: string;
    timestamp: string;
    environment: string;
  } | null>(null);
  const [checking, setChecking] = React.useState(true);
  const [resetting, setResetting] = React.useState(false);
  const [confirmReset, setConfirmReset] = React.useState(false);
  const [confirmClear, setConfirmClear] = React.useState(false);
  const [clearing, setClearing] = React.useState(false);
  const [loaded, setLoaded] = React.useState(false);

  const loadStatus = React.useCallback(async () => {
    setChecking(true);
    const [demoResult, healthResult] = await Promise.allSettled([
      api.get<DemoStatus>("/demo/status"),
      api.get<{ status: string; timestamp: string; environment: string }>("/health"),
    ]);
    setDemo(demoResult.status === "fulfilled" ? demoResult.value : null);
    setHealth(healthResult.status === "fulfilled" ? healthResult.value : null);
    setChecking(false);
  }, []);

  React.useEffect(() => {
    try {
      const storedProfile = window.localStorage.getItem(PROFILE_KEY);
      if (storedProfile) setProfile({ ...defaultProfile, ...JSON.parse(storedProfile) });
      const storedPreferences = window.localStorage.getItem(PREFS_KEY);
      if (storedPreferences) {
        setPreferences({ ...defaultPreferences, ...JSON.parse(storedPreferences) });
      }
    } catch {
      /* ignore malformed local storage */
    }
    setLoaded(true);
    void loadStatus();
  }, [loadStatus]);

  const saveProfile = (event: React.FormEvent) => {
    event.preventDefault();
    const nextErrors: Partial<Record<keyof Profile, string>> = {};
    if (!profile.name.trim()) nextErrors.name = "Name is required";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profile.email.trim())) {
      nextErrors.email = "Enter a valid email address";
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    window.localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
    toast.success("Profile saved", { description: "Stored in this browser for the demo." });
  };

  const updatePreference = (key: keyof Preferences, value: boolean) => {
    const next = { ...preferences, [key]: value };
    setPreferences(next);
    if (loaded) {
      window.localStorage.setItem(PREFS_KEY, JSON.stringify(next));
      toast.success("Preferences updated");
    }
  };

  const resetDemo = async () => {
    setResetting(true);
    try {
      const result = await api.post<{ applications: number }>("/demo/reset");
      toast.success("Demo data restored", {
        description: `${result.applications} sample applications recreated.`,
      });
      setConfirmReset(false);
      notifyDataChanged();
      await loadStatus();
      router.refresh();
    } catch (caught) {
      toast.error(caught instanceof ApiError ? caught.message : "Could not reset demo data");
    } finally {
      setResetting(false);
    }
  };

  const clearAll = async () => {
    setClearing(true);
    try {
      const result = await api.delete<{ removed: number }>("/demo/clear");
      toast.success("Workspace cleared", {
        description: `${pluralize(result.removed, "application")} removed.`,
      });
      setConfirmClear(false);
      notifyDataChanged();
      await loadStatus();
      router.refresh();
    } catch (caught) {
      toast.error(caught instanceof ApiError ? caught.message : "Could not clear the workspace");
    } finally {
      setClearing(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="Settings"
        description="Manage your demo profile, reminders and workspace data."
      />

      <div className="grid items-start gap-4 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <section className="surface-card p-5 sm:p-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-sm font-semibold text-ink">Profile</h2>
                <p className="mt-0.5 text-[12px] text-muted">
                  How you appear in the Waypoint demo workspace
                </p>
              </div>
              <Pill tone="accent">Demo account</Pill>
            </div>

            <form onSubmit={saveProfile} className="mt-4 space-y-4" noValidate>
              <div className="flex items-center gap-4">
                <span className="flex h-14 w-14 items-center justify-center rounded-full bg-accent-soft text-[17px] font-semibold text-accent">
                  {profile.name
                    .split(" ")
                    .filter(Boolean)
                    .slice(0, 2)
                    .map((part) => part[0]?.toUpperCase())
                    .join("") || "WP"}
                </span>
                <div>
                  <p className="text-[13px] font-medium text-ink">{profile.name || "Your name"}</p>
                  <p className="text-[11.5px] text-muted">{profile.headline || "Job seeker"}</p>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Full name" htmlFor="profileName" required error={errors.name}>
                  <Input
                    id="profileName"
                    value={profile.name}
                    onChange={(event) => setProfile({ ...profile, name: event.target.value })}
                  />
                </Field>
                <Field label="Email" htmlFor="profileEmail" required error={errors.email}>
                  <Input
                    id="profileEmail"
                    type="email"
                    value={profile.email}
                    onChange={(event) => setProfile({ ...profile, email: event.target.value })}
                  />
                </Field>
              </div>
              <Field label="Headline" htmlFor="profileHeadline">
                <Input
                  id="profileHeadline"
                  value={profile.headline}
                  onChange={(event) => setProfile({ ...profile, headline: event.target.value })}
                />
              </Field>

              <div className="flex items-center justify-between gap-3 border-t border-line pt-4">
                <p className="text-[11px] text-[#A2A8B4]">
                  Profile details are stored locally in this browser.
                </p>
                <Button type="submit" size="sm">
                  <Save className="h-3.5 w-3.5" />
                  Save profile
                </Button>
              </div>
            </form>
          </section>

          <section className="surface-card p-5 sm:p-6">
            <h2 className="text-sm font-semibold text-ink">Reminders</h2>
            <p className="mt-0.5 text-[12px] text-muted">
              Choose what Waypoint should nudge you about. Saved to this browser.
            </p>
            <div className="mt-2 divide-y divide-line">
              <Toggle
                label="Follow-up reminders"
                description="Surface follow-ups that are due today or overdue."
                checked={preferences.followUpReminders}
                onChange={(value) => updatePreference("followUpReminders", value)}
              />
              <Toggle
                label="Interview reminders"
                description="Show upcoming interviews in the notification menu."
                checked={preferences.interviewReminders}
                onChange={(value) => updatePreference("interviewReminders", value)}
              />
              <Toggle
                label="Weekly summary"
                description="A digest of applications, interviews and offers each week."
                checked={preferences.weeklyDigest}
                onChange={(value) => updatePreference("weeklyDigest", value)}
              />
            </div>
          </section>

          <section id="demo-data" className="surface-card p-5 sm:p-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="flex items-center gap-2 text-sm font-semibold text-ink">
                  <Database className="h-4 w-4 text-[#9AA0AC]" />
                  Demo data
                </h2>
                <p className="mt-0.5 text-[12px] text-muted">
                  Sample records are labelled in the UI and can be reset at any time.
                </p>
              </div>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              {checking && !demo ? (
                <>
                  <Skeleton className="h-[74px]" />
                  <Skeleton className="h-[74px]" />
                  <Skeleton className="h-[74px]" />
                </>
              ) : (
                [
                  { label: "Total applications", value: demo?.total ?? 0 },
                  { label: "Sample records", value: demo?.sample ?? 0 },
                  { label: "Added by you", value: demo?.userCreated ?? 0 },
                ].map((item) => (
                  <div key={item.label} className="rounded-xl border border-line bg-[#FCFCFD] p-3.5">
                    <p className="text-[19px] font-semibold leading-none tabular text-ink">
                      {item.value}
                    </p>
                    <p className="mt-1.5 text-[11px] text-muted">{item.label}</p>
                  </div>
                ))
              )}
            </div>

            <div className="mt-4 space-y-2.5 rounded-xl border border-line bg-[#FCFCFD] p-3.5">
              <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-[12.5px] font-medium text-ink">Restore the sample workspace</p>
                  <p className="text-[11.5px] text-muted">
                    Replaces all current records with the curated demo dataset.
                  </p>
                </div>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setConfirmReset(true)}
                  disabled={resetting || clearing}
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  Reset demo data
                </Button>
              </div>
              <div className="h-px bg-line" />
              <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-[12.5px] font-medium text-ink">Start from an empty workspace</p>
                  <p className="text-[11.5px] text-muted">
                    Deletes every application, interview and follow-up.
                  </p>
                </div>
                <Button
                  variant="danger"
                  size="sm"
                  onClick={() => setConfirmClear(true)}
                  disabled={resetting || clearing}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Clear all data
                </Button>
              </div>
            </div>
          </section>
        </div>

        <div className="space-y-4">
          <section className="surface-card p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-ink">System status</h2>
              <button
                type="button"
                onClick={() => void loadStatus()}
                aria-label="Re-check services"
                className="icon-btn h-8 w-8"
              >
                <RotateCw className="h-3.5 w-3.5" />
              </button>
            </div>
            <div className="mt-3 space-y-3">
              <div className="flex items-center gap-2.5">
                <span
                  className={
                    health
                      ? "flex h-8 w-8 items-center justify-center rounded-lg bg-success-soft text-success"
                      : "flex h-8 w-8 items-center justify-center rounded-lg bg-danger-soft text-danger"
                  }
                >
                  <Server className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <p className="text-[12.5px] font-medium text-ink">Express API</p>
                  <p className="flex items-center gap-1 text-[11px] text-muted">
                    <span
                      className={
                        health
                          ? "h-1.5 w-1.5 rounded-full bg-success"
                          : "h-1.5 w-1.5 rounded-full bg-danger"
                      }
                    />
                    {checking ? "Checking…" : health ? `Connected · ${health.environment}` : "Unreachable"}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent-soft text-accent">
                  <Database className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-[12.5px] font-medium text-ink">PostgreSQL · Prisma</p>
                  <p className="flex items-center gap-1 text-[11px] text-muted">
                    <span
                      className={
                        demo
                          ? "h-1.5 w-1.5 rounded-full bg-success"
                          : "h-1.5 w-1.5 rounded-full bg-danger"
                      }
                    />
                    {demo ? `${demo.total} records reachable` : "No data connection"}
                  </p>
                </div>
              </div>
            </div>
            <p className="mt-4 border-t border-line pt-3 text-[10.5px] text-[#A2A8B4]">
              {health
                ? `Checked ${new Date(health.timestamp).toLocaleTimeString("en-US", {
                    hour: "numeric",
                    minute: "2-digit",
                  })}`
                : "Start the API to see live status"}
            </p>
          </section>

          <section className="surface-card p-5">
            <h2 className="text-sm font-semibold text-ink">About Waypoint</h2>
            <p className="mt-1.5 text-[12px] leading-relaxed text-muted">
              Your next opportunity, better organized. A focused workspace for the whole job search.
            </p>
            <dl className="mt-4 space-y-2.5 text-[11.5px]">
              <div className="flex items-center justify-between">
                <dt className="flex items-center gap-1.5 text-muted">
                  <Layers className="h-3.5 w-3.5" />
                  Frontend
                </dt>
                <dd className="font-medium text-ink">Next.js · Tailwind</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="flex items-center gap-1.5 text-muted">
                  <Server className="h-3.5 w-3.5" />
                  Backend
                </dt>
                <dd className="font-medium text-ink">Express · TypeScript</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="flex items-center gap-1.5 text-muted">
                  <Database className="h-3.5 w-3.5" />
                  Data
                </dt>
                <dd className="font-medium text-ink">PostgreSQL · Prisma</dd>
              </div>
            </dl>
            <div className="mt-4 flex items-center gap-1.5 rounded-lg bg-success-soft px-2.5 py-2 text-[11px] font-medium text-[#0E8A5A]">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Version 1.0 · Demo workspace
            </div>
          </section>
        </div>
      </div>

      <ConfirmDialog
        open={confirmReset}
        onClose={() => setConfirmReset(false)}
        onConfirm={resetDemo}
        loading={resetting}
        confirmLabel="Reset demo data"
        title="Reset the sample workspace?"
        description="This replaces every current application, interview and follow-up with the curated sample dataset. Anything you added will be lost."
      />
      <ConfirmDialog
        open={confirmClear}
        onClose={() => setConfirmClear(false)}
        onConfirm={clearAll}
        loading={clearing}
        confirmLabel="Delete everything"
        title="Clear the entire workspace?"
        description="Every application, interview and follow-up will be permanently deleted. You can restore the sample data afterwards from this page."
      />
    </div>
  );
}

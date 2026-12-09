"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowRight,
  BellRing,
  Briefcase,
  CalendarDays,
  HelpCircle,
  LayoutDashboard,
  Plus,
  Settings2,
  Sparkles,
} from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";

const STEPS = [
  {
    icon: Plus,
    title: "Add an application",
    body: "Use Add application in the top bar. Add the company, the role and the job link. A role starts as Saved or Applied.",
  },
  {
    icon: Briefcase,
    title: "Move it through the stages",
    body: "Open an application and change its status as you hear back: Applied, Interviewing, Assessment, Offer, Rejected or Withdrawn.",
  },
  {
    icon: CalendarDays,
    title: "Schedule interviews",
    body: "On an application, add each interview with its date, time and type. The Interviews page keeps the whole schedule.",
  },
  {
    icon: BellRing,
    title: "Keep follow-ups on time",
    body: "Set a follow-up date on an application. The Follow-ups page shows what is due today and what is already late.",
  },
  {
    icon: LayoutDashboard,
    title: "Check the overview",
    body: "The Overview page shows counts, weekly activity, your pipeline mix and the records that need attention.",
  },
  {
    icon: Settings2,
    title: "Reset the demo anytime",
    body: "Open Settings to add the sample data again or clear every record. Sample records are marked so you can tell them apart.",
  },
];

export function HowItWorksButton() {
  const [open, setOpen] = React.useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        title="How it works"
        aria-label="How Waypoint works"
        className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-line bg-surface px-2.5 text-[12.5px] font-medium text-[#5E6472] shadow-card transition hover:border-[#DADCE5] hover:text-ink"
      >
        <HelpCircle className="h-[16px] w-[16px]" strokeWidth={1.9} />
        <span className="hidden lg:inline">How it works</span>
      </button>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="How Waypoint works"
        description="A short tour of the workspace."
        size="md"
        footer={
          <>
            <Button variant="secondary" onClick={() => setOpen(false)}>
              Got it
            </Button>
            <Link
              href="/applications"
              onClick={() => setOpen(false)}
              className="inline-flex h-10 items-center gap-2 rounded-xl bg-accent px-4 text-sm font-medium text-white transition hover:bg-accent-hover"
            >
              Open applications
              <ArrowRight className="h-4 w-4" />
            </Link>
          </>
        }
      >
        <ol className="space-y-4">
          {STEPS.map((step, index) => (
            <li key={step.title} className="flex gap-3">
              <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-accent-soft text-accent">
                <step.icon className="h-4 w-4" strokeWidth={1.9} />
              </span>
              <div className="min-w-0">
                <p className="flex items-baseline gap-1.5 text-[13.5px] font-semibold text-ink">
                  <span className="text-[11px] font-medium text-[#A2A8B4]">{index + 1}.</span>
                  {step.title}
                </p>
                <p className="mt-0.5 text-[12.5px] leading-relaxed text-muted">{step.body}</p>
              </div>
            </li>
          ))}
        </ol>

        <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-line bg-[#FBFBFD] px-3.5 py-3">
          <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
          <p className="text-[12px] leading-relaxed text-muted">
            This is a demo workspace with sample data. Nothing here is private, so feel free to add,
            edit and delete records.
          </p>
        </div>
      </Modal>
    </>
  );
}

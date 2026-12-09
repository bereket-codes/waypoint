"use client";

import * as React from "react";
import { Check, ChevronDown } from "lucide-react";
import { toast } from "sonner";
import { Dropdown, DropdownItem, DropdownLabel } from "@/components/ui/dropdown";
import { StatusBadge } from "@/components/ui/badge";
import { api, ApiError } from "@/lib/api";
import { STATUS_META, STATUS_ORDER } from "@/lib/constants";
import { cn, notifyDataChanged } from "@/lib/utils";
import type { Application, ApplicationStatus } from "@/types";

export function StatusMenu({
  application,
  onChange,
  className,
}: {
  application: Pick<Application, "id" | "status">;
  onChange?: (status: ApplicationStatus) => void;
  className?: string;
}) {
  const [status, setStatus] = React.useState<ApplicationStatus>(application.status);
  const [saving, setSaving] = React.useState(false);

  React.useEffect(() => setStatus(application.status), [application.status]);

  const update = async (next: ApplicationStatus) => {
    if (next === status || saving) return;
    const previous = status;
    setStatus(next);
    setSaving(true);
    onChange?.(next);
    try {
      await api.patch(`/applications/${application.id}/status`, { status: next });
      toast.success(`Status updated to ${STATUS_META[next].label}`, {
        description: "Your pipeline has been updated.",
      });
      notifyDataChanged();
    } catch (caught) {
      setStatus(previous);
      onChange?.(previous);
      toast.error(caught instanceof ApiError ? caught.message : "Could not update status");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dropdown
      className={cn("inline-block", className)}
      panelClassName="w-[190px]"
      trigger={({ toggle, open }) => (
        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            toggle();
          }}
          aria-label="Change application status"
          aria-expanded={open}
          className="group inline-flex items-center gap-1 rounded-full transition hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40"
        >
          <StatusBadge status={status} />
          <ChevronDown className="h-3 w-3 text-[#A5ABB6] transition group-hover:text-muted" />
        </button>
      )}
    >
      {({ close }) => (
        <>
          <DropdownLabel>Move to</DropdownLabel>
          {STATUS_ORDER.map((option) => (
            <DropdownItem
              key={option}
              disabled={saving}
              onClick={() => {
                close();
                void update(option);
              }}
            >
              <span
                className="h-1.5 w-1.5 rounded-full"
                style={{ backgroundColor: STATUS_META[option].dot }}
              />
              <span className="flex-1">{STATUS_META[option].label}</span>
              {option === status ? <Check className="h-3.5 w-3.5 text-accent" /> : null}
            </DropdownItem>
          ))}
        </>
      )}
    </Dropdown>
  );
}

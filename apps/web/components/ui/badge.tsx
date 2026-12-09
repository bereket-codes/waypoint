import { STATUS_META } from "@/lib/constants";
import { cn } from "@/lib/utils";
import type { ApplicationStatus } from "@/types";

export function StatusBadge({
  status,
  className,
  withDot = true,
}: {
  status: ApplicationStatus;
  className?: string;
  withDot?: boolean;
}) {
  const meta = STATUS_META[status];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium leading-none",
        meta.chip,
        className,
      )}
    >
      {withDot ? (
        <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: meta.dot }} aria-hidden />
      ) : null}
      {meta.label}
    </span>
  );
}

export function Pill({
  children,
  tone = "neutral",
  className,
}: {
  children: React.ReactNode;
  tone?: "neutral" | "success" | "warning" | "danger" | "accent";
  className?: string;
}) {
  const tones = {
    neutral: "bg-[#F2F3F7] text-[#5C6373] ring-[#E5E7EE]",
    success: "bg-success-soft text-[#0E8A5A] ring-[#CBEBDC]",
    warning: "bg-warning-soft text-[#A9761B] ring-[#F6E7C6]",
    danger: "bg-danger-soft text-[#BE4444] ring-[#F6D9D9]",
    accent: "bg-accent-soft text-[#554CD6] ring-[#DFDDFB]",
  } as const;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium ring-1 ring-inset",
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

export function SampleBadge({ className }: { className?: string }) {
  return (
    <span
      title="Sample demo data"
      className={cn(
        "inline-flex items-center rounded-md bg-[#F2F3F7] px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wide text-[#8A90A0] ring-1 ring-inset ring-[#E5E7EE]",
        className,
      )}
    >
      Sample
    </span>
  );
}

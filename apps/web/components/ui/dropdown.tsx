"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { cn } from "@/lib/utils";

type DropdownProps = {
  trigger: (props: { open: boolean; toggle: () => void }) => React.ReactNode;
  children: (props: { close: () => void }) => React.ReactNode;
  align?: "start" | "end";
  className?: string;
  panelClassName?: string;
};

type Position = {
  top?: number;
  bottom?: number;
  left?: number;
  right?: number;
};

/**
 * Menus render in a portal so they are never clipped by table/card overflow.
 * The panel flips above the trigger when there isn't room below.
 */
export function Dropdown({
  trigger,
  children,
  align = "end",
  className,
  panelClassName,
}: DropdownProps) {
  const [open, setOpen] = React.useState(false);
  const [mounted, setMounted] = React.useState(false);
  const [position, setPosition] = React.useState<Position>({});
  const containerRef = React.useRef<HTMLDivElement>(null);
  const panelRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => setMounted(true), []);

  const place = React.useCallback(() => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const spaceBelow = window.innerHeight - rect.bottom;
    const openUp = spaceBelow < 240 && rect.top > spaceBelow;

    setPosition({
      ...(openUp
        ? { bottom: window.innerHeight - rect.top + 6 }
        : { top: rect.bottom + 6 }),
      ...(align === "end"
        ? { right: Math.max(8, window.innerWidth - rect.right) }
        : { left: Math.max(8, rect.left) }),
    });
  }, [align]);

  React.useEffect(() => {
    if (!open) return;
    place();

    const onPointerDown = (event: MouseEvent | TouchEvent) => {
      const target = event.target as Node;
      if (containerRef.current?.contains(target) || panelRef.current?.contains(target)) return;
      setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    const onViewportChange = () => setOpen(false);

    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("touchstart", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    window.addEventListener("resize", onViewportChange);
    window.addEventListener("scroll", onViewportChange, true);

    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("touchstart", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("resize", onViewportChange);
      window.removeEventListener("scroll", onViewportChange, true);
    };
  }, [open, place]);

  const close = React.useCallback(() => setOpen(false), []);

  return (
    <div ref={containerRef} className={cn("inline-block", className)}>
      {trigger({
        open,
        toggle: () => {
          if (!open) place();
          setOpen((value) => !value);
        },
      })}

      {open && mounted
        ? createPortal(
            <div
              ref={panelRef}
              role="menu"
              style={position}
              className={cn(
                "fixed z-[60] min-w-[190px] animate-dropdown-in overflow-hidden rounded-xl border border-line bg-surface p-1 shadow-pop",
                panelClassName,
              )}
            >
              {children({ close })}
            </div>,
            document.body,
          )
        : null}
    </div>
  );
}

const itemClasses =
  "flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-[13px] font-medium transition-colors disabled:opacity-50";

export function DropdownItem({
  children,
  onClick,
  href,
  tone = "default",
  className,
  disabled,
}: {
  children: React.ReactNode;
  onClick?: () => void;
  href?: string;
  tone?: "default" | "danger";
  className?: string;
  disabled?: boolean;
}) {
  const toneClasses =
    tone === "danger"
      ? "text-[#C14343] hover:bg-danger-soft"
      : "text-[#414655] hover:bg-canvas hover:text-ink";

  if (href) {
    return (
      <Link
        href={href}
        role="menuitem"
        onClick={onClick}
        className={cn(itemClasses, toneClasses, className)}
      >
        {children}
      </Link>
    );
  }

  return (
    <button
      type="button"
      role="menuitem"
      disabled={disabled}
      onClick={onClick}
      className={cn(itemClasses, toneClasses, className)}
    >
      {children}
    </button>
  );
}

export function DropdownDivider() {
  return <div className="my-1 h-px bg-line" />;
}

export function DropdownLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="px-2.5 pb-1 pt-1.5 text-[10px] font-semibold uppercase tracking-wider text-[#9AA0AC]">
      {children}
    </p>
  );
}

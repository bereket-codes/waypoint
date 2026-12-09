import type { Metadata } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import { Toaster } from "sonner";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Waypoint — Your next opportunity, better organized",
    template: "%s · Waypoint",
  },
  description:
    "Waypoint is a calm, focused workspace for tracking job applications, interviews and follow-ups.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${GeistSans.variable} ${GeistMono.variable}`}>
      <body className="min-h-screen bg-canvas font-sans text-ink">
        {children}
        <Toaster
          position="bottom-right"
          offset={20}
          toastOptions={{
            classNames: {
              toast:
                "!rounded-xl !border !border-line !bg-surface !text-ink !shadow-pop !font-sans !text-sm",
              description: "!text-muted",
              actionButton: "!bg-accent !text-white",
              cancelButton: "!bg-canvas !text-ink",
            },
          }}
        />
      </body>
    </html>
  );
}

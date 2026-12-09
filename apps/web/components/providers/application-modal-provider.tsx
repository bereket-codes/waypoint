"use client";

import * as React from "react";
import { ApplicationFormModal } from "@/components/applications/application-form-modal";
import type { Application } from "@/types";

type ApplicationModalContextValue = {
  openApplicationForm: (application?: Application | null) => void;
};

const ApplicationModalContext = React.createContext<ApplicationModalContextValue | null>(null);

export function ApplicationModalProvider({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<Application | null>(null);

  const openApplicationForm = React.useCallback((application?: Application | null) => {
    setEditing(application ?? null);
    setOpen(true);
  }, []);

  return (
    <ApplicationModalContext.Provider value={{ openApplicationForm }}>
      {children}
      <ApplicationFormModal
        open={open}
        onClose={() => setOpen(false)}
        application={editing}
      />
    </ApplicationModalContext.Provider>
  );
}

export function useApplicationModal() {
  const context = React.useContext(ApplicationModalContext);
  if (!context) {
    throw new Error("useApplicationModal must be used inside ApplicationModalProvider");
  }
  return context;
}

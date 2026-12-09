"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Eye, MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Dropdown, DropdownDivider, DropdownItem } from "@/components/ui/dropdown";
import { useApplicationModal } from "@/components/providers/application-modal-provider";
import { api, ApiError } from "@/lib/api";
import { notifyDataChanged } from "@/lib/utils";
import type { Application } from "@/types";

export function ApplicationActions({
  application,
  onDeleted,
  redirectAfterDelete = false,
  className,
}: {
  application: Application;
  onDeleted?: () => void;
  redirectAfterDelete?: boolean;
  className?: string;
}) {
  const router = useRouter();
  const { openApplicationForm } = useApplicationModal();
  const [confirming, setConfirming] = React.useState(false);
  const [deleting, setDeleting] = React.useState(false);

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await api.delete(`/applications/${application.id}`);
      toast.success("Application deleted", {
        description: `${application.companyName} — ${application.jobTitle}`,
      });
      notifyDataChanged();
      setConfirming(false);
      onDeleted?.();
      if (redirectAfterDelete) router.push("/applications");
    } catch (caught) {
      toast.error(caught instanceof ApiError ? caught.message : "Could not delete application");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className={className} onClick={(event) => event.stopPropagation()}>
      <Dropdown
        trigger={({ toggle, open }) => (
          <button
            type="button"
            onClick={toggle}
            aria-label={`Actions for ${application.companyName}`}
            aria-expanded={open}
            className="icon-btn h-8 w-8"
          >
            <MoreHorizontal className="h-4 w-4" />
          </button>
        )}
      >
        {({ close }) => (
          <>
            <DropdownItem
              onClick={() => {
                close();
                router.push(`/applications/${application.id}`);
              }}
            >
              <Eye className="h-4 w-4" />
              View details
            </DropdownItem>
            <DropdownItem
              onClick={() => {
                close();
                openApplicationForm(application);
              }}
            >
              <Pencil className="h-4 w-4" />
              Edit application
            </DropdownItem>
            <DropdownDivider />
            <DropdownItem
              tone="danger"
              onClick={() => {
                close();
                setConfirming(true);
              }}
            >
              <Trash2 className="h-4 w-4" />
              Delete
            </DropdownItem>
          </>
        )}
      </Dropdown>

      <ConfirmDialog
        open={confirming}
        onClose={() => setConfirming(false)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Delete this application?"
        description={`Deleting ${application.companyName} — ${application.jobTitle} also removes its interviews and follow-ups. This can't be undone.`}
      />
    </div>
  );
}

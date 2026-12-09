"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { Field, Input, Select, Textarea } from "@/components/ui/form";
import { api, ApiError } from "@/lib/api";
import { fromDateInput, notifyDataChanged, toDateInput } from "@/lib/utils";
import { followUpFormSchema, type FollowUpFormValues } from "@/lib/validation";
import type { Application, ApplicationListResult, FollowUp } from "@/types";

export function FollowUpModal({
  open,
  onClose,
  followUp,
  applicationId,
  onSaved,
}: {
  open: boolean;
  onClose: () => void;
  followUp?: FollowUp | null;
  applicationId?: string;
  onSaved?: () => void;
}) {
  const isEditing = Boolean(followUp);
  const [applications, setApplications] = React.useState<Application[]>([]);
  const [serverError, setServerError] = React.useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FollowUpFormValues>({
    resolver: zodResolver(followUpFormSchema),
    defaultValues: {
      applicationId: applicationId ?? "",
      followUpDate: toDateInput(new Date()),
      notes: "",
    },
  });

  React.useEffect(() => {
    if (!open) return;
    setServerError(null);
    api
      .get<ApplicationListResult>("/applications?sort=company_asc")
      .then((result) => setApplications(result.applications))
      .catch(() => setApplications([]));
  }, [open]);

  React.useEffect(() => {
    if (!open) return;
    reset({
      applicationId: followUp?.applicationId ?? applicationId ?? "",
      followUpDate: toDateInput(followUp?.followUpDate ?? new Date()),
      notes: followUp?.notes ?? "",
    });
  }, [open, followUp, applicationId, reset]);

  const onSubmit = handleSubmit(async (values) => {
    setServerError(null);
    const payload = {
      applicationId: values.applicationId,
      followUpDate: fromDateInput(values.followUpDate),
      notes: values.notes || null,
    };

    try {
      if (followUp) {
        await api.put<FollowUp>(`/follow-ups/${followUp.id}`, payload);
      } else {
        await api.post<FollowUp>("/follow-ups", payload);
      }
      toast.success(isEditing ? "Follow-up updated" : "Follow-up scheduled");
      notifyDataChanged();
      onSaved?.();
      onClose();
    } catch (caught) {
      const message = caught instanceof ApiError ? caught.message : "Could not save the follow-up";
      setServerError(message);
      toast.error(message);
    }
  });

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEditing ? "Edit follow-up" : "Schedule follow-up"}
      description={
        isEditing
          ? "Change the date or update the reminder notes."
          : "Set a reminder to circle back on a role you care about."
      }
      size="md"
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button type="submit" form="follow-up-form" loading={isSubmitting}>
            {isEditing ? "Save changes" : "Schedule follow-up"}
          </Button>
        </>
      }
    >
      <form id="follow-up-form" onSubmit={onSubmit} className="space-y-4" noValidate>
        {serverError ? (
          <div className="rounded-xl border border-[#F6D9D9] bg-danger-soft px-3.5 py-2.5 text-[13px] text-[#BE4444]">
            {serverError}
          </div>
        ) : null}

        <Field label="Application" htmlFor="followUpApplication" required error={errors.applicationId?.message}>
          <Select
            id="followUpApplication"
            {...register("applicationId")}
            disabled={Boolean(applicationId)}
          >
            <option value="">Select an application…</option>
            {applications.map((application) => (
              <option key={application.id} value={application.id}>
                {application.companyName} — {application.jobTitle}
              </option>
            ))}
          </Select>
        </Field>

        <Field label="Follow-up date" htmlFor="followUpDate" required error={errors.followUpDate?.message}>
          <Input id="followUpDate" type="date" {...register("followUpDate")} />
        </Field>

        <Field label="Notes" htmlFor="followUpNotes" error={errors.notes?.message}>
          <Textarea
            id="followUpNotes"
            rows={3}
            placeholder="What do you want to follow up about?"
            {...register("notes")}
          />
        </Field>
      </form>
    </Modal>
  );
}

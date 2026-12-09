"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { Field, Input, Select, Textarea } from "@/components/ui/form";
import { api, ApiError } from "@/lib/api";
import { INTERVIEW_TYPE_LABELS } from "@/lib/constants";
import { fromDateInput, notifyDataChanged, toDateInput } from "@/lib/utils";
import { interviewFormSchema, type InterviewFormValues } from "@/lib/validation";
import type { Application, ApplicationListResult, Interview } from "@/types";

export function InterviewModal({
  open,
  onClose,
  interview,
  applicationId,
  onSaved,
}: {
  open: boolean;
  onClose: () => void;
  interview?: Interview | null;
  applicationId?: string;
  onSaved?: () => void;
}) {
  const isEditing = Boolean(interview);
  const [applications, setApplications] = React.useState<Application[]>([]);
  const [serverError, setServerError] = React.useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<InterviewFormValues>({
    resolver: zodResolver(interviewFormSchema),
    defaultValues: {
      applicationId: applicationId ?? "",
      interviewDate: toDateInput(new Date()),
      interviewTime: "",
      interviewType: "VIDEO",
      meetingLink: "",
      location: "",
      notes: "",
      completed: false,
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
      applicationId: interview?.applicationId ?? applicationId ?? "",
      interviewDate: toDateInput(interview?.interviewDate ?? new Date()),
      interviewTime: interview?.interviewTime ?? "",
      interviewType: interview?.interviewType ?? "VIDEO",
      meetingLink: interview?.meetingLink ?? "",
      location: interview?.location ?? "",
      notes: interview?.notes ?? "",
      completed: interview?.completed ?? false,
    });
  }, [open, interview, applicationId, reset]);

  const onSubmit = handleSubmit(async (values) => {
    setServerError(null);
    const payload = {
      applicationId: values.applicationId,
      interviewDate: fromDateInput(values.interviewDate),
      interviewTime: values.interviewTime || null,
      interviewType: values.interviewType,
      meetingLink: values.meetingLink || null,
      location: values.location || null,
      notes: values.notes || null,
      completed: values.completed,
    };

    try {
      if (interview) {
        await api.put<Interview>(`/interviews/${interview.id}`, payload);
      } else {
        await api.post<Interview>("/interviews", payload);
      }
      toast.success(isEditing ? "Interview updated" : "Interview scheduled");
      notifyDataChanged();
      onSaved?.();
      onClose();
    } catch (caught) {
      const message = caught instanceof ApiError ? caught.message : "Could not save the interview";
      setServerError(message);
      toast.error(message);
    }
  });

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEditing ? "Edit interview" : "Schedule interview"}
      description={
        isEditing
          ? "Update the schedule, format or notes for this interview."
          : "Add an interview to an application that is moving forward."
      }
      size="lg"
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button type="submit" form="interview-form" loading={isSubmitting}>
            {isEditing ? "Save changes" : "Schedule interview"}
          </Button>
        </>
      }
    >
      <form id="interview-form" onSubmit={onSubmit} className="space-y-4" noValidate>
        {serverError ? (
          <div className="rounded-xl border border-[#F6D9D9] bg-danger-soft px-3.5 py-2.5 text-[13px] text-[#BE4444]">
            {serverError}
          </div>
        ) : null}

        <Field label="Application" htmlFor="applicationId" required error={errors.applicationId?.message}>
          <Select id="applicationId" {...register("applicationId")} disabled={Boolean(applicationId)}>
            <option value="">Select an application…</option>
            {applications.map((application) => (
              <option key={application.id} value={application.id}>
                {application.companyName} — {application.jobTitle}
              </option>
            ))}
          </Select>
        </Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Interview date" htmlFor="interviewDate" required error={errors.interviewDate?.message}>
            <Input id="interviewDate" type="date" {...register("interviewDate")} />
          </Field>
          <Field label="Time" htmlFor="interviewTime" error={errors.interviewTime?.message}>
            <Input id="interviewTime" type="time" {...register("interviewTime")} />
          </Field>
          <Field label="Interview type" htmlFor="interviewType">
            <Select id="interviewType" {...register("interviewType")}>
              {Object.entries(INTERVIEW_TYPE_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Location" htmlFor="location" error={errors.location?.message}>
            <Input id="location" placeholder="Office address or city" {...register("location")} />
          </Field>
        </div>

        <Field label="Meeting link" htmlFor="meetingLink" error={errors.meetingLink?.message}>
          <Input id="meetingLink" placeholder="https://meet.google.com/…" {...register("meetingLink")} />
        </Field>

        <Field label="Interview notes" htmlFor="notes" error={errors.notes?.message}>
          <Textarea
            id="notes"
            rows={3}
            placeholder="Who you're meeting, topics to prepare, questions to ask…"
            {...register("notes")}
          />
        </Field>

        <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-line bg-[#FCFCFD] px-3.5 py-3">
          <input
            type="checkbox"
            className="h-4 w-4 rounded border-[#D5D8E2] text-accent focus:ring-accent/30"
            {...register("completed")}
          />
          <span>
            <span className="block text-[13px] font-medium text-ink">Already completed</span>
            <span className="block text-[11.5px] text-muted">Move this interview to the completed list.</span>
          </span>
        </label>
      </form>
    </Modal>
  );
}

"use client";

import * as React from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { Field, Input, Select, Textarea } from "@/components/ui/form";
import { api, ApiError } from "@/lib/api";
import { EMPLOYMENT_LABELS, STATUS_META, STATUS_ORDER } from "@/lib/constants";
import { fromDateInput, notifyDataChanged, toDateInput } from "@/lib/utils";
import {
  applicationFormSchema,
  type ApplicationFormValues,
} from "@/lib/validation";
import type { Application } from "@/types";

const emptyValues: ApplicationFormValues = {
  companyName: "",
  jobTitle: "",
  companyWebsite: "",
  jobUrl: "",
  employmentType: "FULL_TIME",
  location: "",
  workArrangement: "HYBRID",
  salaryRange: "",
  applicationDate: toDateInput(new Date()),
  status: "APPLIED",
  followUpDate: "",
  notes: "",
};

export function ApplicationFormModal({
  open,
  onClose,
  application,
  onSaved,
}: {
  open: boolean;
  onClose: () => void;
  application?: Application | null;
  onSaved?: (application: Application) => void;
}) {
  const isEditing = Boolean(application);
  const [serverError, setServerError] = React.useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors, isSubmitting },
  } = useForm<ApplicationFormValues>({
    resolver: zodResolver(applicationFormSchema),
    defaultValues: emptyValues,
  });

  React.useEffect(() => {
    if (!open) return;
    setServerError(null);
    if (application) {
      reset({
        companyName: application.companyName,
        jobTitle: application.jobTitle,
        companyWebsite: application.companyWebsite ?? "",
        jobUrl: application.jobUrl ?? "",
        employmentType: application.employmentType,
        location: application.location ?? "",
        workArrangement: application.workArrangement,
        salaryRange: application.salaryRange ?? "",
        applicationDate: toDateInput(application.applicationDate),
        status: application.status,
        followUpDate: toDateInput(application.followUpDate),
        notes: application.notes ?? "",
      });
    } else {
      reset({ ...emptyValues, applicationDate: toDateInput(new Date()) });
    }
  }, [open, application, reset]);

  const onSubmit = handleSubmit(async (values) => {
    setServerError(null);
    const payload = {
      companyName: values.companyName,
      jobTitle: values.jobTitle,
      companyWebsite: values.companyWebsite || null,
      jobUrl: values.jobUrl || null,
      employmentType: values.employmentType,
      location: values.location || null,
      workArrangement: values.workArrangement,
      salaryRange: values.salaryRange || null,
      applicationDate: fromDateInput(values.applicationDate),
      status: values.status,
      followUpDate: values.followUpDate ? fromDateInput(values.followUpDate) : null,
      notes: values.notes || null,
    };

    try {
      const saved = application
        ? await api.put<Application>(`/applications/${application.id}`, payload)
        : await api.post<Application>("/applications", payload);

      toast.success(isEditing ? "Application updated" : "Application added", {
        description: `${saved.companyName} — ${saved.jobTitle}`,
      });
      notifyDataChanged();
      onSaved?.(saved);
      onClose();
    } catch (caught) {
      const message =
        caught instanceof ApiError ? caught.message : "Could not save the application";
      setServerError(message);
      toast.error(message);
    }
  });

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEditing ? "Edit application" : "Add application"}
      description={
        isEditing
          ? "Update the role details and tracking information."
          : "Track a new role in your pipeline. Only company and job title are required."
      }
      size="xl"
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button type="submit" form="application-form" loading={isSubmitting}>
            {isEditing ? "Save changes" : "Add application"}
          </Button>
        </>
      }
    >
      <form id="application-form" onSubmit={onSubmit} className="space-y-6" noValidate>
        {serverError ? (
          <div className="rounded-xl border border-[#F6D9D9] bg-danger-soft px-3.5 py-2.5 text-[13px] text-[#BE4444]">
            {serverError}
          </div>
        ) : null}

        <section>
          <h3 className="mb-3 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#9AA0AC]">
            Role
          </h3>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Company name" htmlFor="companyName" required error={errors.companyName?.message}>
              <Input
                id="companyName"
                placeholder="e.g. Linear"
                autoComplete="organization"
                {...register("companyName")}
              />
            </Field>
            <Field label="Job title" htmlFor="jobTitle" required error={errors.jobTitle?.message}>
              <Input
                id="jobTitle"
                placeholder="e.g. Senior Product Designer"
                {...register("jobTitle")}
              />
            </Field>
            <Field label="Company website" htmlFor="companyWebsite" error={errors.companyWebsite?.message}>
              <Input id="companyWebsite" placeholder="https://linear.app" {...register("companyWebsite")} />
            </Field>
            <Field label="Job posting URL" htmlFor="jobUrl" error={errors.jobUrl?.message}>
              <Input id="jobUrl" placeholder="https://linear.app/careers/…" {...register("jobUrl")} />
            </Field>
          </div>
        </section>

        <section>
          <h3 className="mb-3 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#9AA0AC]">
            Details
          </h3>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Employment type" htmlFor="employmentType">
              <Select id="employmentType" {...register("employmentType")}>
                {Object.entries(EMPLOYMENT_LABELS).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Work arrangement" htmlFor="workArrangement">
              <Select id="workArrangement" {...register("workArrangement")}>
                <option value="REMOTE">Remote</option>
                <option value="HYBRID">Hybrid</option>
                <option value="ONSITE">On-site</option>
              </Select>
            </Field>
            <Field label="Location" htmlFor="location" error={errors.location?.message}>
              <Input id="location" placeholder="e.g. San Francisco, CA" {...register("location")} />
            </Field>
            <Field label="Salary range" htmlFor="salaryRange" error={errors.salaryRange?.message}>
              <Input id="salaryRange" placeholder="e.g. $140k – $170k" {...register("salaryRange")} />
            </Field>
          </div>
        </section>

        <section>
          <h3 className="mb-3 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#9AA0AC]">
            Tracking
          </h3>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Application date" htmlFor="applicationDate" required error={errors.applicationDate?.message}>
              <Input id="applicationDate" type="date" {...register("applicationDate")} />
            </Field>
            <Field label="Status" htmlFor="status">
              <Controller
                control={control}
                name="status"
                render={({ field }) => (
                  <Select
                    id="status"
                    value={field.value}
                    onChange={(event) => field.onChange(event.target.value)}
                    onBlur={field.onBlur}
                    name={field.name}
                  >
                    {STATUS_ORDER.map((status) => (
                      <option key={status} value={status}>
                        {STATUS_META[status].label}
                      </option>
                    ))}
                  </Select>
                )}
              />
            </Field>
            <Field
              label="Follow-up date"
              htmlFor="followUpDate"
              hint="optional"
              error={errors.followUpDate?.message}
            >
              <Input id="followUpDate" type="date" {...register("followUpDate")} />
            </Field>
          </div>
          <div className="mt-4">
            <Field label="Personal notes" htmlFor="notes" error={errors.notes?.message}>
              <Textarea
                id="notes"
                rows={4}
                placeholder="Contacts, interview prep, questions to ask, anything worth remembering…"
                {...register("notes")}
              />
            </Field>
          </div>
        </section>
      </form>
    </Modal>
  );
}

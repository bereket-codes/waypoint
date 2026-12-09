import { z } from "zod";

export const APPLICATION_STATUSES = [
  "SAVED",
  "APPLIED",
  "INTERVIEWING",
  "ASSESSMENT",
  "OFFER",
  "REJECTED",
  "WITHDRAWN",
] as const;

export const EMPLOYMENT_TYPES = ["FULL_TIME", "PART_TIME", "INTERNSHIP", "CONTRACT"] as const;

export const WORK_ARRANGEMENTS = ["REMOTE", "HYBRID", "ONSITE"] as const;

export const INTERVIEW_TYPES = ["PHONE", "VIDEO", "IN_PERSON"] as const;

const url = z
  .string()
  .trim()
  .max(500, "URL is too long")
  .url("Enter a valid URL (including https://)");

const optionalUrl = z.preprocess(
  (value) => (value === "" || value === undefined || value === null ? null : value),
  url.nullable(),
);

const optionalText = (max: number) =>
  z.preprocess(
    (value) => (value === "" || value === undefined || value === null ? null : value),
    z.string().trim().max(max).nullable(),
  );

const optionalDate = z.preprocess(
  (value) => (value === "" || value === undefined || value === null ? null : value),
  z.coerce.date({ errorMap: () => ({ message: "Enter a valid date" }) }).nullable(),
);

export const applicationCreateSchema = z.object({
  companyName: z.string().trim().min(1, "Company name is required").max(120),
  jobTitle: z.string().trim().min(1, "Job title is required").max(160),
  companyWebsite: optionalUrl,
  jobUrl: optionalUrl,
  employmentType: z.enum(EMPLOYMENT_TYPES).default("FULL_TIME"),
  location: optionalText(160),
  workArrangement: z.enum(WORK_ARRANGEMENTS).default("ONSITE"),
  salaryRange: optionalText(120),
  applicationDate: z.coerce
    .date({ errorMap: () => ({ message: "Enter a valid application date" }) })
    .default(() => new Date()),
  status: z.enum(APPLICATION_STATUSES).default("SAVED"),
  followUpDate: optionalDate,
  notes: optionalText(5000),
});

export const applicationUpdateSchema = applicationCreateSchema.partial();

export const applicationQuerySchema = z.object({
  search: z.string().trim().max(120).optional(),
  status: z.enum(APPLICATION_STATUSES).optional(),
  employmentType: z.enum(EMPLOYMENT_TYPES).optional(),
  sort: z.enum(["date_desc", "date_asc", "company_asc", "company_desc"]).default("date_desc"),
});

export const statusUpdateSchema = z.object({
  status: z.enum(APPLICATION_STATUSES),
});

export const interviewCreateSchema = z.object({
  applicationId: z.string().trim().min(1, "Choose an application"),
  interviewDate: z.coerce.date({ errorMap: () => ({ message: "Enter a valid interview date" }) }),
  interviewTime: z.preprocess(
    (value) => (value === "" || value === undefined || value === null ? null : value),
    z
      .string()
      .regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Use 24-hour time, e.g. 14:30")
      .nullable(),
  ),
  interviewType: z.enum(INTERVIEW_TYPES).default("VIDEO"),
  meetingLink: optionalUrl,
  location: optionalText(200),
  notes: optionalText(3000),
  completed: z.boolean().default(false),
});

export const interviewUpdateSchema = interviewCreateSchema.partial();

export const followUpCreateSchema = z.object({
  applicationId: z.string().trim().min(1, "Choose an application"),
  followUpDate: z.coerce.date({ errorMap: () => ({ message: "Enter a valid follow-up date" }) }),
  notes: optionalText(3000),
  completed: z.boolean().default(false),
});

export const followUpUpdateSchema = followUpCreateSchema.partial();

export const followUpQuerySchema = z.object({
  scope: z.enum(["upcoming", "today", "overdue", "completed", "pending", "all"]).default("upcoming"),
  limit: z.coerce.number().int().min(1).max(100).optional(),
});

export const interviewQuerySchema = z.object({
  scope: z.enum(["upcoming", "completed", "all"]).default("all"),
});

export const idSchema = z.string().trim().min(1);

export type ApplicationCreateInput = z.infer<typeof applicationCreateSchema>;
export type ApplicationUpdateInput = z.infer<typeof applicationUpdateSchema>;
export type ApplicationQuery = z.infer<typeof applicationQuerySchema>;

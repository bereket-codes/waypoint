import { z } from "zod";

const optionalUrl = z
  .string()
  .trim()
  .refine((value) => value === "" || /^https?:\/\/.+\..+/.test(value), {
    message: "Enter a valid URL starting with http:// or https://",
  });

export const applicationFormSchema = z.object({
  companyName: z.string().trim().min(1, "Company name is required").max(120),
  jobTitle: z.string().trim().min(1, "Job title is required").max(160),
  companyWebsite: optionalUrl,
  jobUrl: optionalUrl,
  employmentType: z.enum(["FULL_TIME", "PART_TIME", "INTERNSHIP", "CONTRACT"]),
  location: z.string().trim().max(160),
  workArrangement: z.enum(["REMOTE", "HYBRID", "ONSITE"]),
  salaryRange: z.string().trim().max(120),
  applicationDate: z.string().min(1, "Choose an application date"),
  status: z.enum(["SAVED", "APPLIED", "INTERVIEWING", "ASSESSMENT", "OFFER", "REJECTED", "WITHDRAWN"]),
  followUpDate: z.string(),
  notes: z.string().max(5000, "Notes are limited to 5000 characters"),
});

export type ApplicationFormValues = z.infer<typeof applicationFormSchema>;

export const interviewFormSchema = z.object({
  applicationId: z.string().min(1, "Choose an application"),
  interviewDate: z.string().min(1, "Choose an interview date"),
  interviewTime: z.string(),
  interviewType: z.enum(["PHONE", "VIDEO", "IN_PERSON"]),
  meetingLink: optionalUrl,
  location: z.string().trim().max(200),
  notes: z.string().max(3000),
  completed: z.boolean(),
});

export type InterviewFormValues = z.infer<typeof interviewFormSchema>;

export const followUpFormSchema = z.object({
  applicationId: z.string().min(1, "Choose an application"),
  followUpDate: z.string().min(1, "Choose a follow-up date"),
  notes: z.string().max(3000),
});

export type FollowUpFormValues = z.infer<typeof followUpFormSchema>;

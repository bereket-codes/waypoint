import type {
  ApplicationStatus,
  EmploymentType,
  InterviewType,
  WorkArrangement,
} from "@/types";

export const STATUS_ORDER: ApplicationStatus[] = [
  "SAVED",
  "APPLIED",
  "INTERVIEWING",
  "ASSESSMENT",
  "OFFER",
  "REJECTED",
  "WITHDRAWN",
];

type StatusMeta = {
  label: string;
  dot: string;
  chip: string;
  chart: string;
};

export const STATUS_META: Record<ApplicationStatus, StatusMeta> = {
  SAVED: {
    label: "Saved",
    dot: "#8B93A7",
    chip: "bg-[#F2F3F7] text-[#5C6373] ring-1 ring-inset ring-[#E5E7EE]",
    chart: "#98A0B0",
  },
  APPLIED: {
    label: "Applied",
    dot: "#635BEB",
    chip: "bg-[#EEEDFD] text-[#554CD6] ring-1 ring-inset ring-[#DFDDFB]",
    chart: "#635BEB",
  },
  INTERVIEWING: {
    label: "Interviewing",
    dot: "#2F7DE1",
    chip: "bg-[#E8F1FE] text-[#2563C9] ring-1 ring-inset ring-[#D6E6FC]",
    chart: "#3B82E0",
  },
  ASSESSMENT: {
    label: "Assessment",
    dot: "#E6A23C",
    chip: "bg-[#FDF4E3] text-[#A9761B] ring-1 ring-inset ring-[#F6E7C6]",
    chart: "#E6A23C",
  },
  OFFER: {
    label: "Offer",
    dot: "#16A36A",
    chip: "bg-[#E7F6EF] text-[#0E8A5A] ring-1 ring-inset ring-[#CBEBDC]",
    chart: "#16A36A",
  },
  REJECTED: {
    label: "Rejected",
    dot: "#E05252",
    chip: "bg-[#FCECEC] text-[#BE4444] ring-1 ring-inset ring-[#F6D9D9]",
    chart: "#E05252",
  },
  WITHDRAWN: {
    label: "Withdrawn",
    dot: "#9AA0AC",
    chip: "bg-[#F2F3F7] text-[#6B7280] ring-1 ring-inset ring-[#E5E7EE]",
    chart: "#C2C7D1",
  },
};

export const EMPLOYMENT_LABELS: Record<EmploymentType, string> = {
  FULL_TIME: "Full-time",
  PART_TIME: "Part-time",
  INTERNSHIP: "Internship",
  CONTRACT: "Contract",
};

export const ARRANGEMENT_LABELS: Record<WorkArrangement, string> = {
  REMOTE: "Remote",
  HYBRID: "Hybrid",
  ONSITE: "On-site",
};

export const INTERVIEW_TYPE_LABELS: Record<InterviewType, string> = {
  PHONE: "Phone",
  VIDEO: "Video",
  IN_PERSON: "In-person",
};

export const NAV_ITEMS = [
  { href: "/dashboard", label: "Overview", icon: "overview" as const },
  { href: "/applications", label: "Applications", icon: "applications" as const },
  { href: "/interviews", label: "Interviews", icon: "interviews" as const },
  { href: "/follow-ups", label: "Follow-ups", icon: "followups" as const },
  { href: "/settings", label: "Settings", icon: "settings" as const },
];

export const USER = {
  name: "Alex Morgan",
  email: "alex.morgan@waypoint.app",
  role: "Product designer · Job search",
  initials: "AM",
};

export type ApplicationStatus =
  | "SAVED"
  | "APPLIED"
  | "INTERVIEWING"
  | "ASSESSMENT"
  | "OFFER"
  | "REJECTED"
  | "WITHDRAWN";

export type EmploymentType = "FULL_TIME" | "PART_TIME" | "INTERNSHIP" | "CONTRACT";
export type WorkArrangement = "REMOTE" | "HYBRID" | "ONSITE";
export type InterviewType = "PHONE" | "VIDEO" | "IN_PERSON";

export interface Application {
  id: string;
  companyName: string;
  jobTitle: string;
  companyWebsite: string | null;
  jobUrl: string | null;
  employmentType: EmploymentType;
  location: string | null;
  workArrangement: WorkArrangement;
  salaryRange: string | null;
  applicationDate: string;
  status: ApplicationStatus;
  followUpDate: string | null;
  notes: string | null;
  isSample: boolean;
  createdAt: string;
  updatedAt: string;
  interviews?: Interview[];
  followUps?: FollowUp[];
  _count?: { interviews: number; followUps: number };
}

export interface Interview {
  id: string;
  applicationId: string;
  interviewDate: string;
  interviewTime: string | null;
  interviewType: InterviewType;
  meetingLink: string | null;
  location: string | null;
  notes: string | null;
  completed: boolean;
  createdAt: string;
  updatedAt: string;
  application?: ApplicationSummary;
}

export interface FollowUp {
  id: string;
  applicationId: string;
  followUpDate: string;
  notes: string | null;
  completed: boolean;
  createdAt: string;
  updatedAt: string;
  application?: ApplicationSummary;
}

export type ApplicationSummary = Pick<
  Application,
  "id" | "companyName" | "jobTitle" | "status" | "followUpDate" | "workArrangement"
>;

export interface DashboardStats {
  totalApplications: number;
  thisWeek: number;
  lastWeek: number;
  weekDelta: number;
  interviewingApplications: number;
  upcomingInterviews: number;
  interviews: number;
  offers: number;
  offerRate: number;
  awaitingResponse: number;
  responseRate: number;
  overdueFollowUps: number;
  dueToday: number;
  withdrawn: number;
  saved: number;
  activeApplications: number;
}

export interface ActivityPoint {
  month: string;
  label: string;
  applications: number;
  interviews: number;
}

export interface StatusCount {
  status: ApplicationStatus;
  count: number;
}

export interface ApplicationListResult {
  applications: Application[];
  total: number;
  filtered: number;
}

export interface DemoStatus {
  total: number;
  sample: number;
  userCreated: number;
}

export interface ApplicationFilters {
  search: string;
  status: ApplicationStatus | "ALL";
  employmentType: EmploymentType | "ALL";
  sort: "date_desc" | "date_asc" | "company_asc" | "company_desc";
}

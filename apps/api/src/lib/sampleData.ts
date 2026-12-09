import type { ApplicationStatus, EmploymentType, InterviewType, WorkArrangement } from "@prisma/client";

export type SampleInterview = {
  interviewDate: Date;
  interviewTime: string | null;
  interviewType: InterviewType;
  meetingLink: string | null;
  location: string | null;
  notes: string | null;
  completed: boolean;
};

export type SampleFollowUp = {
  followUpDate: Date;
  notes: string | null;
  completed: boolean;
};

export type SampleApplication = {
  companyName: string;
  jobTitle: string;
  companyWebsite: string | null;
  jobUrl: string | null;
  employmentType: EmploymentType;
  location: string | null;
  workArrangement: WorkArrangement;
  salaryRange: string | null;
  applicationDate: Date;
  status: ApplicationStatus;
  notes: string | null;
  interviews: SampleInterview[];
  followUps: SampleFollowUp[];
};

/** A date offset from now in days, pinned to a given hour. */
const day = (offset: number, hour = 10): Date => {
  const date = new Date();
  date.setDate(date.getDate() + offset);
  date.setHours(hour, 0, 0, 0);
  return date;
};

const interview = (
  offset: number,
  hour: number,
  interviewType: InterviewType,
  options: { completed?: boolean; link?: string; location?: string; notes?: string } = {},
): SampleInterview => ({
  interviewDate: day(offset),
  interviewTime: `${String(hour).padStart(2, "0")}:00`,
  interviewType,
  meetingLink: options.link ?? null,
  location: options.location ?? null,
  notes: options.notes ?? null,
  completed: options.completed ?? false,
});

const followUp = (offset: number, notes: string | null = null, completed = false): SampleFollowUp => ({
  followUpDate: day(offset),
  notes,
  completed,
});

/**
 * Realistic demo records used by both `prisma db seed` and POST /api/demo/reset.
 * All of them are flagged `isSample: true` so the UI can tell them apart.
 */
export function buildSampleApplications(): SampleApplication[] {
  const base = {
    employmentType: "FULL_TIME" as EmploymentType,
    workArrangement: "HYBRID" as WorkArrangement,
    companyWebsite: null,
    jobUrl: null,
    location: null,
    salaryRange: null,
    notes: null,
  };

  return [
    {
      ...base,
      companyName: "Linear",
      jobTitle: "Senior Product Designer",
      companyWebsite: "https://linear.app",
      jobUrl: "https://linear.app/careers/design",
      location: "San Francisco, CA",
      workArrangement: "HYBRID",
      salaryRange: "$150k – $180k",
      applicationDate: day(-2),
      status: "APPLIED",
      notes:
        "Referred by Maya from the design systems meetup. Portfolio highlights the onboarding redesign — mention the 38% activation lift.",
      followUps: [followUp(4, "Send the case study PDF to the hiring manager.")],
      interviews: [],
    },
    {
      ...base,
      companyName: "Stripe",
      jobTitle: "Frontend Engineer",
      companyWebsite: "https://stripe.com",
      jobUrl: "https://stripe.com/jobs/listing/frontend-engineer",
      location: "Remote (US)",
      workArrangement: "REMOTE",
      salaryRange: "$165k – $195k",
      applicationDate: day(-9),
      status: "INTERVIEWING",
      notes:
        "Recruiter: Dana Whitfield. The team owns the merchant dashboard. Brush up on payment intent lifecycle before the technical round.",
      interviews: [
        interview(-5, 11, "PHONE", {
          completed: true,
          notes: "30 min intro with Dana. Team scope, remote culture and comp band confirmed.",
        }),
        interview(2, 14, "VIDEO", {
          link: "https://meet.google.com/stripe-fe-loop",
          notes: "Technical: React + data fetching. Prepare a short explanation of optimistic updates.",
        }),
      ],
      followUps: [followUp(3, "Thank Dana for the intro and confirm the technical round.")],
    },
    {
      ...base,
      companyName: "Notion",
      jobTitle: "Product Engineer",
      companyWebsite: "https://notion.so",
      jobUrl: "https://notion.so/careers",
      location: "New York, NY",
      workArrangement: "HYBRID",
      salaryRange: "$155k – $185k",
      applicationDate: day(-6),
      status: "ASSESSMENT",
      notes:
        "Take-home: build a collaborative block editor subset. Timeboxed to 6 hours. Deadline is Friday.",
      interviews: [],
      followUps: [
        followUp(-1, "Ask the recruiter about the take-home deadline extension.", false),
        followUp(-10, "Initial application follow-up.", true),
      ],
    },
    {
      ...base,
      companyName: "Figma",
      jobTitle: "Design Systems Engineer",
      companyWebsite: "https://figma.com",
      jobUrl: "https://figma.com/careers/design-systems-engineer",
      location: "San Francisco, CA",
      workArrangement: "ONSITE",
      salaryRange: "$170k – $200k",
      applicationDate: day(-14),
      status: "INTERVIEWING",
      notes: "Loop scheduled. Prepare a walkthrough of the token pipeline I built at Northwind.",
      interviews: [
        interview(5, 10, "IN_PERSON", {
          location: "Figma HQ — 760 Market St, Floor 10",
          notes: "Onsite loop: 3 sessions + portfolio review. Ask about design tokens roadmap.",
        }),
      ],
      followUps: [followUp(1, "Confirm onsite logistics and travel reimbursement.")],
    },
    {
      ...base,
      companyName: "Vercel",
      jobTitle: "Software Engineer, DX",
      companyWebsite: "https://vercel.com",
      jobUrl: "https://vercel.com/careers",
      location: "Remote (Global)",
      workArrangement: "REMOTE",
      salaryRange: "$180k – $210k",
      applicationDate: day(-21),
      status: "OFFER",
      notes:
        "Offer received: $195k base + equity. Decision deadline is in 9 days. Negotiating a start date in early next month.",
      interviews: [
        interview(-12, 15, "VIDEO", { completed: true, notes: "Final panel — went well, strong feedback." }),
        interview(-19, 9, "PHONE", { completed: true, notes: "Recruiter screen." }),
      ],
      followUps: [followUp(2, "Reply to the offer with questions about the equity refresh.")],
    },
    {
      ...base,
      companyName: "Spotify",
      jobTitle: "Frontend Engineer",
      location: "Remote (EU)",
      workArrangement: "REMOTE",
      companyWebsite: "https://spotify.com",
      applicationDate: day(-30),
      status: "REJECTED",
      notes: "Rejected after the second round — they moved forward with a candidate with more audio experience.",
      interviews: [interview(-24, 13, "VIDEO", { completed: true, notes: "System design round." })],
      followUps: [],
    },
    {
      ...base,
      companyName: "Airbnb",
      jobTitle: "Product Designer",
      companyWebsite: "https://airbnb.com",
      location: "San Francisco, CA",
      workArrangement: "HYBRID",
      salaryRange: "$160k – $190k",
      applicationDate: day(-1),
      status: "SAVED",
      notes: "Saved from the weekly design newsletter. Need to tailor the portfolio before applying.",
      followUps: [followUp(2, "Tailor the portfolio and submit the application.")],
      interviews: [],
    },
    {
      ...base,
      companyName: "Raycast",
      jobTitle: "Full Stack Engineer",
      companyWebsite: "https://raycast.com",
      jobUrl: "https://raycast.com/jobs",
      location: "Remote",
      workArrangement: "REMOTE",
      salaryRange: "$140k – $170k",
      applicationDate: day(-4),
      status: "APPLIED",
      notes: "Small team, product-led. Mention the extension I published with 4k installs.",
      followUps: [followUp(0, "Follow up with the founder on LinkedIn if there is no reply by EOD.")],
      interviews: [],
    },
    {
      ...base,
      companyName: "Ramp",
      jobTitle: "Software Engineer",
      companyWebsite: "https://ramp.com",
      location: "New York, NY",
      workArrangement: "ONSITE",
      applicationDate: day(-40),
      status: "WITHDRAWN",
      notes: "Withdrew — the role required relocation and the timeline was too aggressive.",
      followUps: [],
      interviews: [],
    },
    {
      ...base,
      companyName: "Framer",
      jobTitle: "Design Engineer",
      companyWebsite: "https://framer.com",
      location: "Amsterdam, NL",
      workArrangement: "HYBRID",
      salaryRange: "€80k – €100k",
      applicationDate: day(-12),
      status: "APPLIED",
      notes: "Sent a Loom walkthrough of the marketing site rebuild as an extra signal.",
      followUps: [followUp(-5, "Second follow-up — the first one went unanswered.", false)],
      interviews: [],
    },
    {
      ...base,
      companyName: "Duolingo",
      jobTitle: "Senior Frontend Engineer",
      companyWebsite: "https://duolingo.com",
      location: "Pittsburgh, PA",
      workArrangement: "HYBRID",
      salaryRange: "$150k – $175k",
      applicationDate: day(-18),
      status: "INTERVIEWING",
      notes: "Two rounds done. The final conversation is about leading the design system migration.",
      interviews: [
        interview(8, 16, "VIDEO", {
          link: "https://zoom.us/j/duolingo-final",
          notes: "Final: meet the engineering manager and a staff engineer.",
        }),
        interview(-11, 11, "VIDEO", { completed: true, notes: "Pairing exercise on a streak widget." }),
      ],
      followUps: [followUp(6, "Send a thank-you note after the final round.")],
    },
    {
      ...base,
      companyName: "Shopify",
      jobTitle: "Staff Engineer",
      companyWebsite: "https://shopify.com",
      location: "Remote (Canada)",
      workArrangement: "REMOTE",
      applicationDate: day(-55),
      status: "REJECTED",
      notes: "No response for three weeks, then a generic rejection. Not a fit for the platform org.",
      interviews: [],
      followUps: [],
    },
    {
      ...base,
      companyName: "Plaid",
      jobTitle: "Product Designer",
      companyWebsite: "https://plaid.com",
      location: "Remote (US)",
      workArrangement: "REMOTE",
      salaryRange: "$145k – $170k",
      applicationDate: day(-25),
      status: "ASSESSMENT",
      notes: "Case study prompt: redesign the account linking flow for mobile. Due in 3 days.",
      interviews: [],
      followUps: [followUp(1, "Submit the case study and confirm next steps.")],
    },
    {
      ...base,
      companyName: "Retool",
      jobTitle: "Product Engineer",
      companyWebsite: "https://retool.com",
      location: "San Francisco, CA",
      workArrangement: "HYBRID",
      salaryRange: "$160k – $190k",
      applicationDate: day(-8),
      status: "INTERVIEWING",
      notes: "Loved the product demo. Prepare questions about the internal app builder roadmap.",
      interviews: [
        interview(3, 13, "PHONE", { notes: "Hiring manager conversation — 45 minutes." }),
      ],
      followUps: [],
    },
    {
      ...base,
      companyName: "Loom",
      jobTitle: "Senior Product Designer",
      companyWebsite: "https://loom.com",
      location: "Remote (US)",
      workArrangement: "REMOTE",
      salaryRange: "$140k – $165k",
      applicationDate: day(-5),
      status: "APPLIED",
      notes: "Applied through the careers page. Their async-first culture is a strong match.",
      followUps: [followUp(5, "Follow up with a short note about the async design process.")],
      interviews: [],
    },
    {
      ...base,
      companyName: "Mercury",
      jobTitle: "Design Engineer",
      companyWebsite: "https://mercury.com",
      location: "Remote (US)",
      workArrangement: "REMOTE",
      applicationDate: day(-95),
      status: "APPLIED",
      notes: "No reply. Worth a second look if they open a senior role.",
      followUps: [],
      interviews: [],
    },
    {
      ...base,
      companyName: "Superhuman",
      jobTitle: "Frontend Engineer",
      companyWebsite: "https://superhuman.com",
      location: "Remote",
      workArrangement: "REMOTE",
      applicationDate: day(-130),
      status: "APPLIED",
      notes: "Applied early in the search — portfolio has improved a lot since then.",
      followUps: [],
      interviews: [],
    },
    {
      ...base,
      companyName: "Chronosphere",
      jobTitle: "UX Engineer",
      companyWebsite: "https://chronosphere.io",
      location: "Remote (US)",
      workArrangement: "REMOTE",
      applicationDate: day(-150),
      status: "APPLIED",
      notes: "First application of the season; used it to calibrate the resume.",
      followUps: [],
      interviews: [],
    },
  ];
}

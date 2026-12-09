import { prisma } from "../lib/prisma";
import { addDays, lastNMonths, monthKey, monthLabel, startOfToday } from "../lib/dates";
import { APPLICATION_STATUSES } from "../validators/schemas";

export const dashboardService = {
  async stats() {
    const now = new Date();
    const today = startOfToday();

    const [
      totalApplications,
      thisWeek,
      lastWeek,
      interviewingApplications,
      upcomingInterviews,
      offers,
      rejected,
      saved,
      withdrawn,
      overdueFollowUps,
      dueToday,
      awaiting,
      assessment,
    ] = await Promise.all([
      prisma.application.count(),
      prisma.application.count({ where: { applicationDate: { gte: addDays(now, -7) } } }),
      prisma.application.count({
        where: { applicationDate: { gte: addDays(now, -14), lt: addDays(now, -7) } },
      }),
      prisma.application.count({ where: { status: "INTERVIEWING" } }),
      prisma.interview.count({ where: { completed: false, interviewDate: { gte: today } } }),
      prisma.application.count({ where: { status: "OFFER" } }),
      prisma.application.count({ where: { status: "REJECTED" } }),
      prisma.application.count({ where: { status: "SAVED" } }),
      prisma.application.count({ where: { status: "WITHDRAWN" } }),
      prisma.followUp.count({
        where: { completed: false, followUpDate: { lt: today } },
      }),
      prisma.followUp.count({
        where: {
          completed: false,
          followUpDate: { gte: today, lt: addDays(today, 1) },
        },
      }),
      prisma.application.count({ where: { status: { in: ["APPLIED", "ASSESSMENT"] } } }),
      prisma.application.count({ where: { status: "ASSESSMENT" } }),
    ]);

    const submitted = totalApplications - saved;
    const responded = interviewingApplications + assessment + offers + rejected;
    const responseRate = submitted > 0 ? Math.round((responded / submitted) * 100) : 0;
    const offerRate = submitted > 0 ? Math.round((offers / submitted) * 100) : 0;
    const weekDelta = thisWeek - lastWeek;

    return {
      totalApplications,
      thisWeek,
      lastWeek,
      weekDelta,
      interviewingApplications,
      upcomingInterviews,
      interviews: interviewingApplications,
      offers,
      offerRate,
      awaitingResponse: awaiting,
      responseRate,
      overdueFollowUps,
      dueToday,
      withdrawn,
      saved,
      activeApplications: totalApplications - rejected - withdrawn,
    };
  },

  async activity() {
    const months = lastNMonths(6);
    const start = months[0];

    const [applications, interviews] = await Promise.all([
      prisma.application.findMany({
        where: { applicationDate: { gte: start } },
        select: { applicationDate: true },
      }),
      prisma.interview.findMany({
        where: { interviewDate: { gte: start } },
        select: { interviewDate: true },
      }),
    ]);

    const buckets = new Map<string, { label: string; applications: number; interviews: number }>();
    for (const month of months) {
      buckets.set(monthKey(month), {
        label: monthLabel(month),
        applications: 0,
        interviews: 0,
      });
    }

    for (const record of applications) {
      const bucket = buckets.get(monthKey(record.applicationDate));
      if (bucket) bucket.applications += 1;
    }
    for (const record of interviews) {
      const bucket = buckets.get(monthKey(record.interviewDate));
      if (bucket) bucket.interviews += 1;
    }

    return Array.from(buckets.entries()).map(([month, value]) => ({ month, ...value }));
  },

  async statusBreakdown() {
    const grouped = await prisma.application.groupBy({
      by: ["status"],
      _count: { _all: true },
    });

    const counts = new Map(grouped.map((row) => [row.status, row._count._all]));
    return APPLICATION_STATUSES.map((status) => ({
      status,
      count: counts.get(status) ?? 0,
    }));
  },

  async recentApplications(limit = 5) {
    return prisma.application.findMany({
      orderBy: [{ createdAt: "desc" }],
      take: limit,
      include: { _count: { select: { interviews: true, followUps: true } } },
    });
  },
};

import type { z } from "zod";
import { prisma } from "../lib/prisma";
import { ApiError } from "../lib/http";
import { addDays, startOfToday } from "../lib/dates";
import { applicationService } from "./applicationService";
import type { followUpCreateSchema, followUpQuerySchema, followUpUpdateSchema } from "../validators/schemas";

type FollowUpCreate = z.infer<typeof followUpCreateSchema>;
type FollowUpUpdate = z.infer<typeof followUpUpdateSchema>;
type FollowUpQuery = z.infer<typeof followUpQuerySchema>;

const applicationSelect = {
  id: true,
  companyName: true,
  jobTitle: true,
  status: true,
  followUpDate: true,
} as const;

export const followUpService = {
  async list(query: FollowUpQuery) {
    const today = startOfToday();
    const tomorrow = addDays(today, 1);

    const where =
      query.scope === "completed"
        ? { completed: true }
        : query.scope === "today"
          ? { completed: false, followUpDate: { gte: today, lt: tomorrow } }
          : query.scope === "overdue"
            ? { completed: false, followUpDate: { lt: today } }
            : query.scope === "upcoming"
              ? { completed: false, followUpDate: { gte: tomorrow } }
              : query.scope === "pending"
                ? { completed: false }
                : {};

    return prisma.followUp.findMany({
      where,
      orderBy: [{ followUpDate: "asc" }, { createdAt: "asc" }],
      ...(query.limit ? { take: query.limit } : {}),
      include: { application: { select: applicationSelect } },
    });
  },

  async create(input: FollowUpCreate) {
    const application = await prisma.application.findUnique({
      where: { id: input.applicationId },
      select: { id: true },
    });
    if (!application) throw ApiError.notFound("Application not found");

    const followUp = await prisma.followUp.create({ data: input });
    await applicationService.syncNextFollowUp(input.applicationId);

    return prisma.followUp.findUniqueOrThrow({
      where: { id: followUp.id },
      include: { application: { select: applicationSelect } },
    });
  },

  async update(id: string, input: FollowUpUpdate) {
    const existing = await prisma.followUp.findUnique({ where: { id } });
    if (!existing) throw ApiError.notFound("Follow-up not found");

    const followUp = await prisma.followUp.update({
      where: { id },
      data: input,
      include: { application: { select: applicationSelect } },
    });
    await applicationService.syncNextFollowUp(followUp.applicationId);
    return followUp;
  },

  async setCompleted(id: string, completed: boolean, notes?: string | null) {
    const existing = await prisma.followUp.findUnique({ where: { id } });
    if (!existing) throw ApiError.notFound("Follow-up not found");

    const followUp = await prisma.followUp.update({
      where: { id },
      data: { completed, ...(notes !== undefined ? { notes } : {}) },
      include: { application: { select: applicationSelect } },
    });
    await applicationService.syncNextFollowUp(followUp.applicationId);
    return followUp;
  },

  async remove(id: string) {
    const existing = await prisma.followUp.findUnique({ where: { id } });
    if (!existing) throw ApiError.notFound("Follow-up not found");
    await prisma.followUp.delete({ where: { id } });
    await applicationService.syncNextFollowUp(existing.applicationId);
  },
};

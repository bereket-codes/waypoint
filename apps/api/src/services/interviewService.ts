import type { z } from "zod";
import { prisma } from "../lib/prisma";
import { ApiError } from "../lib/http";
import type { interviewQuerySchema, interviewCreateSchema, interviewUpdateSchema } from "../validators/schemas";

type InterviewCreate = z.infer<typeof interviewCreateSchema>;
type InterviewUpdate = z.infer<typeof interviewUpdateSchema>;

export const interviewService = {
  async list(scope: z.infer<typeof interviewQuerySchema>["scope"]) {
    const where =
      scope === "upcoming"
        ? { completed: false }
        : scope === "completed"
          ? { completed: true }
          : {};

    return prisma.interview.findMany({
      where,
      orderBy:
        scope === "completed"
          ? [{ interviewDate: "desc" }]
          : [{ interviewDate: "asc" }, { interviewTime: "asc" }],
      include: {
        application: {
          select: {
            id: true,
            companyName: true,
            jobTitle: true,
            status: true,
            workArrangement: true,
          },
        },
      },
    });
  },

  async create(input: InterviewCreate) {
    const application = await prisma.application.findUnique({
      where: { id: input.applicationId },
      select: { id: true, status: true },
    });
    if (!application) throw ApiError.notFound("Application not found");

    const interview = await prisma.interview.create({ data: input });

    // An interview is a strong signal: reflect it in the application pipeline.
    if (!["OFFER", "REJECTED", "WITHDRAWN", "INTERVIEWING"].includes(application.status)) {
      await prisma.application.update({
        where: { id: application.id },
        data: { status: "INTERVIEWING" },
      });
    }

    return prisma.interview.findUniqueOrThrow({
      where: { id: interview.id },
      include: { application: true },
    });
  },

  async update(id: string, input: InterviewUpdate) {
    const existing = await prisma.interview.findUnique({ where: { id } });
    if (!existing) throw ApiError.notFound("Interview not found");

    return prisma.interview.update({
      where: { id },
      data: input,
      include: { application: true },
    });
  },

  async remove(id: string) {
    const existing = await prisma.interview.findUnique({ where: { id } });
    if (!existing) throw ApiError.notFound("Interview not found");
    await prisma.interview.delete({ where: { id } });
  },
};

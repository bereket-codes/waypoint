import type { Prisma } from "@prisma/client";
import {
  APPLICATION_STATUSES,
  type ApplicationCreateInput,
  type ApplicationQuery,
  type ApplicationUpdateInput,
} from "../validators/schemas";
import { prisma } from "../lib/prisma";
import { ApiError } from "../lib/http";

const detailInclude = {
  interviews: { orderBy: [{ interviewDate: "asc" as const }] },
  followUps: { orderBy: [{ followUpDate: "asc" as const }] },
} satisfies Prisma.ApplicationInclude;

function orderByFor(sort: ApplicationQuery["sort"]): Prisma.ApplicationOrderByWithRelationInput[] {
  switch (sort) {
    case "date_asc":
      return [{ applicationDate: "asc" }, { createdAt: "asc" }];
    case "company_asc":
      return [{ companyName: "asc" }];
    case "company_desc":
      return [{ companyName: "desc" }];
    default:
      return [{ applicationDate: "desc" }, { createdAt: "desc" }];
  }
}

export const applicationService = {
  async list(query: ApplicationQuery) {
    const { search, status, employmentType, sort } = query;

    const where: Prisma.ApplicationWhereInput = {
      ...(status ? { status } : {}),
      ...(employmentType ? { employmentType } : {}),
      ...(search
        ? {
            OR: [
              { companyName: { contains: search, mode: "insensitive" } },
              { jobTitle: { contains: search, mode: "insensitive" } },
            ],
          }
        : {}),
    };

    const [applications, total] = await Promise.all([
      prisma.application.findMany({
        where,
        orderBy: orderByFor(sort),
        include: { _count: { select: { interviews: true, followUps: true } } },
      }),
      prisma.application.count(),
    ]);

    return { applications, total, filtered: applications.length };
  },

  async getById(id: string) {
    const application = await prisma.application.findUnique({
      where: { id },
      include: detailInclude,
    });
    if (!application) throw ApiError.notFound("Application not found");
    return application;
  },

  async create(input: ApplicationCreateInput) {
    const { followUpDate, ...rest } = input;
    const application = await prisma.application.create({
      data: {
        ...rest,
        followUpDate: followUpDate ?? null,
        ...(followUpDate
          ? { followUps: { create: [{ followUpDate }] } }
          : {}),
      },
    });
    return this.getById(application.id);
  },

  async update(id: string, input: ApplicationUpdateInput) {
    await this.getById(id);
    const { followUpDate, ...rest } = input;

    const application = await prisma.application.update({
      where: { id },
      data: {
        ...rest,
        ...(followUpDate !== undefined ? { followUpDate } : {}),
      },
    });

    if (followUpDate !== undefined) {
      const pending = await prisma.followUp.findFirst({
        where: { applicationId: id, completed: false },
        orderBy: { followUpDate: "asc" },
      });

      if (followUpDate) {
        if (pending) {
          await prisma.followUp.update({
            where: { id: pending.id },
            data: { followUpDate },
          });
        } else {
          await prisma.followUp.create({ data: { applicationId: id, followUpDate } });
        }
      } else if (pending) {
        await prisma.followUp.delete({ where: { id: pending.id } });
      }
    }

    return this.getById(application.id);
  },

  async updateStatus(id: string, status: (typeof APPLICATION_STATUSES)[number]) {
    await this.getById(id);
    await prisma.application.update({ where: { id }, data: { status } });
    return this.getById(id);
  },

  async remove(id: string) {
    await this.getById(id);
    await prisma.application.delete({ where: { id } });
  },

  /** Keeps Application.followUpDate pointing at the next pending follow-up. */
  async syncNextFollowUp(applicationId: string) {
    const next = await prisma.followUp.findFirst({
      where: { applicationId, completed: false },
      orderBy: { followUpDate: "asc" },
    });
    await prisma.application.update({
      where: { id: applicationId },
      data: { followUpDate: next?.followUpDate ?? null },
    });
    return next;
  },

  detailInclude,
};

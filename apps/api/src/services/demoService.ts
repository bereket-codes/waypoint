import { prisma } from "../lib/prisma";
import { buildSampleApplications } from "../lib/sampleData";

async function insertSamples() {
  const samples = buildSampleApplications();

  for (const sample of samples) {
    const pending = sample.followUps.find((followUp) => !followUp.completed);

    await prisma.application.create({
      data: {
        companyName: sample.companyName,
        jobTitle: sample.jobTitle,
        companyWebsite: sample.companyWebsite,
        jobUrl: sample.jobUrl,
        employmentType: sample.employmentType,
        location: sample.location,
        workArrangement: sample.workArrangement,
        salaryRange: sample.salaryRange,
        applicationDate: sample.applicationDate,
        status: sample.status,
        notes: sample.notes,
        followUpDate: pending?.followUpDate ?? null,
        isSample: true,
        interviews: { create: sample.interviews },
        followUps: { create: sample.followUps },
      },
    });
  }

  return samples.length;
}

export const demoService = {
  /** Replaces all data with a fresh, realistic demo dataset. */
  async reset() {
    await prisma.application.deleteMany();
    const count = await insertSamples();
    return { applications: count, message: "Demo data reset" };
  },

  async seedIfEmpty() {
    const existing = await prisma.application.count();
    if (existing > 0) return { seeded: false, applications: existing };
    const count = await insertSamples();
    return { seeded: true, applications: count };
  },

  async clear() {
    const result = await prisma.application.deleteMany();
    return { removed: result.count };
  },

  async status() {
    const [total, sample] = await Promise.all([
      prisma.application.count(),
      prisma.application.count({ where: { isSample: true } }),
    ]);
    return { total, sample, userCreated: total - sample };
  },
};

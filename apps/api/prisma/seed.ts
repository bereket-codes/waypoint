import "dotenv/config";
import { prisma } from "../src/lib/prisma";
import { buildSampleApplications } from "../src/lib/sampleData";

/**
 * Seeds a realistic demo workspace.
 * Run with: npm run db:seed
 * Wipe + reseed: npm run db:reset
 */
async function main() {
  const samples = buildSampleApplications();

  await prisma.application.deleteMany();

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

  console.log(`[seed] Created ${samples.length} sample applications.`);
}

main()
  .catch((error) => {
    console.error("[seed] Failed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

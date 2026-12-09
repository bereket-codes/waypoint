import "dotenv/config";
import app from "./app";
import { prisma } from "./lib/prisma";

const port = Number(process.env.PORT ?? 4000);
const host = process.env.HOST ?? "0.0.0.0";

async function main() {
  if (!process.env.DATABASE_URL) {
    console.warn(
      "[api] DATABASE_URL is not set. Copy apps/api/.env.example to apps/api/.env and point it at PostgreSQL.",
    );
  }

  try {
    await prisma.$connect();
    console.log("[api] Connected to PostgreSQL");

    // Optional: fill an empty production database with the demo workspace.
    if (process.env.SEED_DEMO === "true") {
      const { demoService } = await import("./services/demoService");
      const result = await demoService.seedIfEmpty();
      console.log(
        result.seeded
          ? `[api] Seeded ${result.applications} sample applications`
          : `[api] Seed skipped, ${result.applications} applications already exist`,
      );
    }
  } catch (error) {
    console.error("[api] Could not connect to PostgreSQL. The server will start, but requests will fail.");
    console.error(error);
  }

  const server = app.listen(port, host, () => {
    console.log(`[api] Waypoint API listening on http://${host}:${port}`);
  });

  const shutdown = async (signal: string) => {
    console.log(`[api] ${signal} received — shutting down`);
    server.close();
    await prisma.$disconnect();
    process.exit(0);
  };

  process.on("SIGINT", () => void shutdown("SIGINT"));
  process.on("SIGTERM", () => void shutdown("SIGTERM"));
}

void main();

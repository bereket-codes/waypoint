import { PrismaClient } from "@prisma/client";

declare global {
  // eslint-disable-next-line no-var
  var __waypointPrisma: PrismaClient | undefined;
}

/**
 * Reuse a single PrismaClient across hot reloads in development.
 */
export const prisma =
  global.__waypointPrisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === "production" ? ["error"] : ["warn", "error"],
  });

if (process.env.NODE_ENV !== "production") {
  global.__waypointPrisma = prisma;
}

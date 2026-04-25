import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

// Prisma reads DATABASE_URL from process.env automatically.
// We don't validate here — env validation happens lazily via getEnv() at request time
// so `next build` (which imports server modules) doesn't require runtime env vars.
export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: ["error"],
  });

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;

// Ensure proper cleanup on application shutdown
process.on("beforeExit", async () => {
  await prisma.$disconnect();
});

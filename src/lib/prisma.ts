
import { PrismaClient } from "@prisma/client";

function getDatabaseUrl(): string | undefined {
  const rawUrl = process.env.DATABASE_URL;

  if (!rawUrl) return undefined;

  const url = new URL(rawUrl);

  if (
    url.hostname.endsWith(".pooler.supabase.com") &&
    (url.port === "5432" || url.port === "6543")
  ) {
    url.port = "6543";
    url.searchParams.set("pgbouncer", "true");
    url.searchParams.set("connection_limit", "1");

    return url.toString();
  }

  return rawUrl;
}

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

const databaseUrl = getDatabaseUrl();

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    ...(databaseUrl ? { datasourceUrl: databaseUrl } : {}),
    log:
      process.env.NODE_ENV === "development"
        ? ["warn", "error"]
        : ["error"],
  });

globalForPrisma.prisma = prisma;

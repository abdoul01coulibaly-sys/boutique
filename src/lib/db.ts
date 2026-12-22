import { PrismaClient } from "@prisma/client";
import { resolveDbUrls } from "../../scripts/db-url.mjs";

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const db =
  globalForPrisma.prisma ?? new PrismaClient({ datasourceUrl: resolveDbUrls().pooled });

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = db;

export function parseImages(json: string): string[] {
  try {
    const v = JSON.parse(json);
    return Array.isArray(v) ? v.filter((x) => typeof x === "string") : [];
  } catch {
    return [];
  }
}

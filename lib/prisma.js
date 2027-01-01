// lib/prisma.js
import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis;

function buildDatasourceUrl() {
  const raw = process.env.DATABASE_URL;
  if (!raw) return undefined;
  // Ensure connection pooling & fast timeouts on serverless (Vercel + MySQL)
  const separator = raw.includes("?") ? "&" : "?";
  const hasPoolParams = raw.includes("connection_limit=");
  if (hasPoolParams) return raw;
  return `${raw}${separator}connection_limit=10&pool_timeout=20&connect_timeout=10`;
}

function createPrismaClient() {
  const url = buildDatasourceUrl();
  return new PrismaClient({
    ...(url ? { datasources: { db: { url } } } : {}),
    log: process.env.NODE_ENV === "development" ? ["warn", "error"] : ["error"],
    errorFormat: "minimal",
  });
}

const existingClient = globalForPrisma.prisma;
const hasLatestModels = existingClient && typeof existingClient.offer !== "undefined";

export const prisma = hasLatestModels ? existingClient : createPrismaClient();

// Persist singleton across warm serverless invocations in production AND dev
globalForPrisma.prisma = prisma;
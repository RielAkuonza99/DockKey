import { neon } from "@neondatabase/serverless";
import { drizzle, type NeonHttpDatabase } from "drizzle-orm/neon-http";
import * as schema from "./schema.js";

export type Database = NeonHttpDatabase<typeof schema>;

let cached: Database | undefined;

/** Creates a Drizzle client backed by Neon's serverless HTTP driver. */
export function createDatabase(url: string): Database {
  const sql = neon(url);
  return drizzle(sql, { schema });
}

/**
 * Returns a cached client, or `null` when cloud storage is not configured.
 * Every caller must handle `null` so DockKey keeps working without Neon.
 */
export function getDatabase(env: NodeJS.ProcessEnv = process.env): Database | null {
  const url = env.DATABASE_URL;
  if (!url) return null;
  if (env === process.env && cached) return cached;
  const db = createDatabase(url);
  if (env === process.env) cached = db;
  return db;
}

export function resetDatabaseCache() {
  cached = undefined;
}

export function isCloudEnabled(env: NodeJS.ProcessEnv = process.env): boolean {
  return Boolean(env.DATABASE_URL);
}

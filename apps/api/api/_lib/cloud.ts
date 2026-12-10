import { getDatabase, isCloudEnabled } from "@dockkey/db";

export class CloudDisabledError extends Error {
  constructor(message = "Fitur cloud belum diaktifkan di server.") {
    super(message);
    this.name = "CloudDisabledError";
  }
}

/**
 * Returns the Drizzle client, or throws when DATABASE_URL is missing.
 * Endpoints that need the database call this and map the error to HTTP 503 so
 * the app can keep working in local-only mode.
 */
export function requireDatabase() {
  const db = getDatabase();
  if (!db) throw new CloudDisabledError();
  return db;
}

export { isCloudEnabled };

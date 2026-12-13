/**
 * Release database access (Neon + Drizzle).
 *
 * The APK is uploaded to DBbyte storage by the release pipeline; metadata is
 * registered here only after the stored object has been verified (size and
 * SHA-256), so a release is never published before its download works.
 */
import { createHash } from "node:crypto";
import { desc, eq } from "drizzle-orm";
import { releases, getDatabase, auditLogs, type Database } from "@dockkey/db";
import { randomUUID } from "node:crypto";
import { deleteObject, objectDownloadUrl, openObject } from "./storage.js";
import type { PublishInput, ReleaseRecord } from "./release.js";

export class ReleaseStoreUnavailableError extends Error {
  constructor(message = "Penyimpanan rilis belum tersedia (DATABASE_URL kosong).") {
    super(message);
    this.name = "ReleaseStoreUnavailableError";
  }
}

export class ReleaseConflictError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ReleaseConflictError";
  }
}

function requireDb(): Database {
  const db = getDatabase();
  if (!db) throw new ReleaseStoreUnavailableError();
  return db;
}

function toRecord(row: typeof releases.$inferSelect): ReleaseRecord {
  return {
    id: row.id,
    platform: row.platform as "android",
    version: row.version,
    build: row.build,
    fileName: row.fileName,
    bytes: row.bytes,
    sha256: row.sha256,
    minSdk: row.minSdk,
    notes: row.notes ?? undefined,
    mandatory: row.mandatory,
    url: row.url,
    publishedAt: row.publishedAt.toISOString()
  };
}

/** Latest published release for Android, or null when none exists. */
export async function latestRelease(): Promise<ReleaseRecord | null> {
  const db = requireDb();
  const rows = await db
    .select()
    .from(releases)
    .where(eq(releases.platform, "android"))
    .orderBy(desc(releases.build), desc(releases.publishedAt))
    .limit(1);
  return rows[0] ? toRecord(rows[0]) : null;
}

export async function listReleases(limit = 20): Promise<ReleaseRecord[]> {
  const db = requireDb();
  const rows = await db
    .select()
    .from(releases)
    .where(eq(releases.platform, "android"))
    .orderBy(desc(releases.build))
    .limit(Math.min(Math.max(limit, 1), 50));
  return rows.map(toRecord);
}

export async function findReleaseByBuild(build: number): Promise<ReleaseRecord | null> {
  const db = requireDb();
  const rows = await db.select().from(releases).where(eq(releases.build, build)).limit(1);
  return rows[0] ? toRecord(rows[0]) : null;
}

/**
 * Updates the editable metadata of a published release (notes and the mandatory
 * flag). The artifact itself is immutable: build, file name and SHA-256 stay.
 */
export async function updateReleaseMeta(
  build: number,
  patch: { notes?: string | null; mandatory?: boolean },
  actorId: string | null
): Promise<ReleaseRecord | null> {
  const db = requireDb();
  const [row] = await db
    .update(releases)
    .set({
      ...(patch.notes !== undefined ? { notes: patch.notes } : {}),
      ...(patch.mandatory !== undefined ? { mandatory: patch.mandatory } : {})
    })
    .where(eq(releases.build, build))
    .returning();
  if (!row) return null;

  await db.insert(auditLogs).values({
    actorId,
    action: "release.update",
    target: `android:${build}`,
    metadata: { notes: patch.notes ?? null, mandatory: patch.mandatory ?? null }
  });
  return toRecord(row);
}

/**
 * Verifies that the APK uploaded to DBbyte matches the metadata (size and
 * SHA-256) before registering the release row. Throws when the object is
 * missing or does not match.
 */
export async function verifyStoredApk(input: Pick<PublishInput, "fileName" | "bytes" | "sha256">): Promise<void> {
  const object = await openObject(input.fileName);
  const hash = createHash("sha256");
  let total = 0;
  const reader = object.stream.getReader();
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    hash.update(value);
  }
  if (total !== input.bytes) throw new ReleaseConflictError(`Ukuran APK di penyimpanan (${total}) tidak cocok dengan metadata (${input.bytes}).`);
  const digest = hash.digest("hex");
  if (digest !== input.sha256.toLowerCase()) throw new ReleaseConflictError("SHA-256 APK di penyimpanan tidak cocok dengan metadata.");
}

/**
 * Registers a release whose APK is already stored in DBbyte. Verification of
 * the stored object happens first; the previous artifact is removed only
 * after the new metadata is committed.
 */
export async function registerRelease(input: PublishInput, actorId: string | null, origin: string): Promise<ReleaseRecord> {
  const db = requireDb();
  if (await findReleaseByBuild(input.build)) throw new ReleaseConflictError(`Build ${input.build} sudah dipublikasikan.`);

  await verifyStoredApk(input);

  const existing = await latestRelease();
  const id = randomUUID();
  const url = objectDownloadUrl(input.fileName, origin);
  const [row] = await db
    .insert(releases)
    .values({
      id,
      platform: input.platform,
      version: input.version,
      build: input.build,
      fileName: input.fileName,
      bytes: input.bytes,
      sha256: input.sha256,
      url,
      minSdk: input.minSdk,
      notes: input.notes ?? null,
      mandatory: input.mandatory
    })
    .returning();

  await db.insert(auditLogs).values({
    actorId,
    action: "release.publish",
    target: `${input.platform}:${input.build}`,
    metadata: { version: input.version, sha256: input.sha256, bytes: input.bytes }
  });

  // Best-effort cleanup of the previous artifact once the new one is live.
  if (existing && existing.fileName !== input.fileName) {
    await deleteObject(existing.fileName).catch(() => undefined);
  }
  return toRecord(row);
}

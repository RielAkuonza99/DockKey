#!/usr/bin/env node
/**
 * Applies the DockKey 3.0 plan catalogue to the configured Neon database.
 * Run with `DATABASE_URL=... node scripts/seed-plans.mjs`.
 */
import { readFile } from "node:fs/promises";
import { neon } from "@neondatabase/serverless";

const url = process.env.DATABASE_URL;
if (!url) {
  console.error("DATABASE_URL is required.");
  process.exit(1);
}

const file = new URL("../packages/db/drizzle/0001_plans_v3.sql", import.meta.url);
const sql = neon(url);
const text = await readFile(file, "utf8");

// Split on semicolons outside of single-quoted strings.
const statements = text
  .replace(/--[^\n]*/g, "")
  .split(/;\s*(?:\n|$)/)
  .map((value) => value.trim())
  .filter(Boolean);

for (const statement of statements) {
  await sql([statement]);
  console.log(`ok: ${statement.slice(0, 72).replace(/\s+/g, " ")}…`);
}

console.log(`Applied ${statements.length} statements.`);

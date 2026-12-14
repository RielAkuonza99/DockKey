#!/usr/bin/env node
/**
 * Deploy DockKey to Vercel from one place.
 *
 * Both Vercel projects are linked to this repo with their own root directory
 * (`web` and `apps/api`), so they must always be deployed from the repo root.
 * Deploying from `apps/api` directly fails with "The specified Root Directory
 * apps/api does not exist", and running the CLI in an unlinked folder creates a
 * stray project. This script pins the project for the length of one deploy and
 * puts the local link back afterwards.
 *
 * Usage: VERCEL_TOKEN=... node scripts/deploy.mjs <web|backend|all>
 */
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const LINK = join(ROOT, ".vercel/project.json");

const ORG_ID = "team_rHufoV91FLC4vZ0ikKdIZNSK";
const PROJECTS = {
  web: { id: "prj_pqhVhYdLZgD3zuVXxr4Ke5WTATzT", name: "dockkey-web" },
  backend: { id: "prj_rseJDjOKvFwIxF8SgHDnDeiRXp4y", name: "dockkey_backend" }
};

const target = process.argv[2];
if (!PROJECTS[target] && target !== "all") {
  console.error("Pakai: node scripts/deploy.mjs <web|backend|all>");
  process.exit(1);
}

const token = process.env.VERCEL_TOKEN;
if (!token) {
  console.error("VERCEL_TOKEN belum diisi. Contoh:");
  console.error("  VERCEL_TOKEN=$(sed -n 's/^VERCEL_TOKEN=//p' env.txt) node scripts/deploy.mjs web");
  process.exit(1);
}

function link(project) {
  writeFileSync(
    LINK,
    JSON.stringify({ projectId: project.id, orgId: ORG_ID, projectName: project.name })
  );
}

function deploy(project) {
  console.log(`[deploy] ${project.name}`);
  const output = execFileSync(
    "npx",
    ["-y", "vercel@latest", "--prod", "--yes", "--token", token],
    { cwd: ROOT, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 }
  );
  const url = output.match(/Production URL:\s*(https?:\/\/[A-Za-z0-9.-]+)/);
  const deployment = output.match(/Deployment\s+(https?:\/\/[A-Za-z0-9.-]+)\s+ready/);
  console.log(`[deploy] ✔ ${deployment ? deployment[1] : "selesai"} → ${url ? url[1] : "?"}`);
}

const original = readFileSync(LINK, "utf8");
try {
  const targets = target === "all" ? Object.values(PROJECTS) : [PROJECTS[target]];
  for (const project of targets) {
    link(project);
    deploy(project);
  }
} finally {
  writeFileSync(LINK, original);
  console.log("[deploy] link lokal dikembalikan ke project web");
}

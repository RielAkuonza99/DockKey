#!/usr/bin/env node
/**
 * DockKey release helper: EAS APK -> validate -> sync to DockWeb.
 *
 * Usage:
 *   node scripts/release.mjs \
 *     --apk /path/to/app-release.apk \
 *     --version 2.5.0 --apk-version 2.5.0 --build 19 \
 *     --notes "Perbaikan ..." \
 *     --dockweb /path/to/DockWeb [--push]
 *
 * It never touches provider secrets. It only writes release metadata and the
 * APK file that DockWeb serves.
 */
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { copyFileSync, existsSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { basename, join, resolve } from "node:path";

function parseArgs(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i++) {
    const token = argv[i];
    if (!token.startsWith("--")) continue;
    const key = token.slice(2);
    const next = argv[i + 1];
    if (next === undefined || next.startsWith("--")) args[key] = true;
    else {
      args[key] = next;
      i++;
    }
  }
  return args;
}

function fail(message) {
  console.error(`[release] ✖ ${message}`);
  process.exit(1);
}

function sha256(file) {
  const hash = createHash("sha256");
  hash.update(readFileSync(file));
  return hash.digest("hex");
}

// DockWeb labels APK size in decimal MB (1 MB = 1,000,000 bytes).
function formatBytes(bytes) {
  return `${(bytes / 1_000_000).toFixed(2).replace(".", ",")} MB`;
}

function validateApk(file) {
  if (!existsSync(file)) fail(`APK not found: ${file}`);
  const size = statSync(file).size;
  if (size < 5 * 1024 * 1024) fail(`APK looks too small (${size} bytes).`);
  const magic = readFileSync(file).subarray(0, 4);
  if (magic[0] !== 0x50 || magic[1] !== 0x4b) fail("File is not a ZIP/APK archive (bad magic bytes).");
  try {
    const listing = execFileSync("unzip", ["-l", file], { encoding: "utf8" });
    if (!listing.includes("AndroidManifest.xml")) fail("APK is missing AndroidManifest.xml.");
    if (!listing.includes("classes.dex")) fail("APK is missing classes.dex.");
    const abis = [...listing.matchAll(/lib\/([^/]+)\//g)].map((m) => m[1]);
    return { size, abis: [...new Set(abis)] };
  } catch (error) {
    if (error instanceof Error && error.message.includes("not a ZIP")) throw error;
    // `unzip` may be unavailable; structural check is best-effort.
    console.warn("[release] ! unzip unavailable, skipping deep APK inspection.");
    return { size, abis: [] };
  }
}

function run(command, options = {}) {
  return execFileSync(command, options.args ?? [], { encoding: "utf8", stdio: "inherit", ...options });
}

const args = parseArgs(process.argv.slice(2));
if (args.help) {
  console.log(readFileSync(new URL(import.meta.url)).toString().split("*/")[0]);
  process.exit(0);
}

const apkPath = resolve(String(args.apk ?? ""));
const dockweb = resolve(String(args.dockweb ?? ""));
const version = String(args.version ?? "2.5.0");
const apkVersion = String(args["apk-version"] ?? version);
const build = Number(args.build ?? 0);
const notes = String(args.notes ?? "Pembaruan DockKey.");
const mandatory = args.mandatory === true || args.mandatory === "true";
const publishedAt = new Date().toISOString();

if (!apkPath || !existsSync(apkPath)) fail("--apk is required and must point to an existing file.");
if (!dockweb || !existsSync(join(dockweb, "release.json"))) fail("--dockweb must point to the DockWeb repository (with release.json).");
if (!Number.isFinite(build) || build <= 0) fail("--build must be a positive integer.");

console.log(`[release] APK      ${basename(apkPath)}`);
const { size, abis } = validateApk(apkPath);
const digest = sha256(apkPath);
const apkSize = formatBytes(size);
const apkFile = `DockKey-v${apkVersion}.apk`;
console.log(`[release] bytes    ${size} (${apkSize})`);
console.log(`[release] sha256   ${digest}`);
console.log(`[release] ABI      ${abis.length ? abis.join(", ") : "unknown"}`);
console.log(`[release] version  ${apkVersion} build ${build}`);

const meta = {
  catalogVersion: version,
  apkVersion,
  apkBuild: build,
  apkFile,
  apkSize,
  apkBytes: size,
  sha256: digest,
  publishedAt,
  minSdk: 24,
  targetSdk: 35,
  mandatory,
  notes
};

// 1) Release metadata (single source used by constants.js and vite.config.js).
writeFileSync(join(dockweb, "release.json"), `${JSON.stringify(meta, null, 2)}\n`);
// 2) Runtime-visible manifest for the mobile update check.
writeFileSync(join(dockweb, "public", "releases.json"), `${JSON.stringify(meta, null, 2)}\n`);
// 3) The APK that DockWeb serves.
copyFileSync(apkPath, join(dockweb, "assets", "source", "dockkey.apk"));
console.log("[release] ✔ write release.json, public/releases.json, assets/source/dockkey.apk");

if (args.push) {
  const gitArgs = (...a) => ({ args: a });
  run("git", { cwd: dockweb, args: ["add", "release.json", "public/releases.json", "assets/source/dockkey.apk"] });
  run("git", { cwd: dockweb, args: ["commit", "-m", `release: DockKey v${apkVersion} build ${build}`] });
  run("git", { cwd: dockweb, args: ["push", "origin", "main"] });
  console.log("[release] ✔ committed and pushed DockWeb");
}

console.log(`[release] done. DockWeb now advertises v${apkVersion} (build ${build}), ${apkSize}, ${digest.slice(0, 12)}…`);

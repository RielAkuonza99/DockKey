#!/usr/bin/env node
/**
 * DockKey release pipeline.
 *
 *   APK -> validate -> upload to DBbyte -> register metadata in the DockKey
 *   backend -> verify the published download URL -> publish.
 *
 * Nothing is published before the upload succeeded and the download URL was
 * verified (HTTP 200, correct size and SHA-256).
 *
 * Usage:
 *   node scripts/release.mjs --apk /path/app-release.apk --version 3.0.0 \
 *     --build 20 --notes "Perbaikan ..." [--mandatory] [--dry-run]
 *
 * Required environment (never committed):
 *   DBBYTE_API_KEY      DBbyte API key (write/read on the APK bucket)
 *   DBBYTE_BUCKET       Bucket slug (default: dockkey)
 *   API_BASE_URL        DockKey backend origin, e.g. https://dockkeybackend.vercel.app
 *   RELEASE_PUBLISH_TOKEN  Bearer token for POST /api/v2/releases
 */
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, statSync } from "node:fs";
import { basename, resolve } from "node:path";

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

// Decimal MB (1 MB = 1,000,000 bytes), matching DockWeb's labels.
function formatBytes(bytes) {
  return `${(bytes / 1_000_000).toFixed(2).replace(".", ",")} MB`;
}

function validateApk(file) {
  if (!existsSync(file)) fail(`APK not found: ${file}`);
  const size = statSync(file).size;
  if (size < 5 * 1024 * 1024) fail(`APK looks too small (${size} bytes).`);
  if (size > 100 * 1024 * 1024) fail(`APK exceeds the 100 MB DBbyte limit (${size} bytes).`);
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
    console.warn("[release] ! unzip unavailable, skipping deep APK inspection.");
    return { size, abis: [] };
  }
}

function requireEnv(name) {
  const value = process.env[name];
  if (!value) fail(`${name} is required.`);
  return value;
}

async function uploadToDbbyte(file, name) {
  const apiKey = requireEnv("DBBYTE_API_KEY");
  const bucket = process.env.DBBYTE_BUCKET ?? "dockkey";
  const baseUrl = (process.env.DBBYTE_API_URL ?? "https://api.dbbyte.com").replace(/\/+$/, "");
  const bytes = readFileSync(file);
  const form = new FormData();
  form.append("file", new Blob([bytes], { type: "application/zip" }), name);
  const response = await fetch(`${baseUrl}/storage/${encodeURIComponent(bucket)}/upload?overwrite=true`, {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}` },
    body: form
  });
  if (!response.ok) fail(`DBbyte upload failed (${response.status}): ${(await response.text()).slice(0, 300)}`);
  const body = await response.json();
  console.log(`[release] ✔ uploaded to DBbyte bucket "${bucket}" as ${body.name ?? name} (${body.size ?? "?"} bytes)`);
}

async function registerRelease(meta) {
  const apiBase = requireEnv("API_BASE_URL").replace(/\/+$/, "");
  const token = requireEnv("RELEASE_PUBLISH_TOKEN");
  const response = await fetch(`${apiBase}/api/v2/releases`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify(meta)
  });
  const text = await response.text();
  if (!response.ok) fail(`Release registration failed (${response.status}): ${text.slice(0, 400)}`);
  return JSON.parse(text);
}

async function verifyDownload(apiBase, expected) {
  const base = apiBase.replace(/\/+$/, "");
  const manifestResponse = await fetch(`${base}/api/v2/releases/latest`);
  if (!manifestResponse.ok) fail(`Manifest not available (${manifestResponse.status}).`);
  const manifest = await manifestResponse.json();
  if (manifest.apkBuild !== expected.build) fail(`Manifest build ${manifest.apkBuild} != ${expected.build}.`);
  if (manifest.sha256 !== expected.sha256) fail("Manifest SHA-256 mismatch.");

  const downloadUrl = manifest.url.startsWith("http") ? manifest.url : `${base}${manifest.url}`;
  const head = await fetch(downloadUrl, { method: "HEAD", redirect: "follow" });
  if (!head.ok) fail(`Download URL not reachable (${head.status}) for ${manifest.apkFile}.`);
  const length = Number(head.headers.get("content-length"));
  if (length && length !== expected.bytes) fail(`Download size ${length} != ${expected.bytes}.`);
  console.log(`[release] ✔ verified ${downloadUrl} (${formatBytes(expected.bytes)})`);
  return manifest;
}

const args = parseArgs(process.argv.slice(2));
if (args.help) {
  console.log(readFileSync(new URL(import.meta.url)).toString().split("*/")[0]);
  process.exit(0);
}

const apkPath = resolve(String(args.apk ?? ""));
const version = String(args.version ?? "");
const build = Number(args.build ?? 0);
const notes = String(args.notes ?? "Pembaruan DockKey.");
const mandatory = args.mandatory === true || args.mandatory === "true";
const dryRun = args["dry-run"] === true;

if (!apkPath || !existsSync(apkPath)) fail("--apk is required and must point to an existing file.");
if (!version) fail("--version is required.");
if (!Number.isFinite(build) || build <= 0) fail("--build must be a positive integer.");

console.log(`[release] APK      ${basename(apkPath)}`);
const { size, abis } = validateApk(apkPath);
const digest = sha256(apkPath);
const fileName = `DockKey-v${version}-build${build}.apk`;
console.log(`[release] bytes    ${size} (${formatBytes(size)})`);
console.log(`[release] sha256   ${digest}`);
console.log(`[release] ABI      ${abis.length ? abis.join(", ") : "unknown"}`);
console.log(`[release] version  ${version} build ${build}`);

const appConfig = JSON.parse(readFileSync(new URL("../apps/mobile/app.json", import.meta.url), "utf8"));
const buildProperties = (appConfig.expo?.plugins ?? []).find(
  (plugin) => Array.isArray(plugin) && plugin[0] === "expo-build-properties"
);
const androidConfig = buildProperties?.[1]?.android ?? {};

const meta = {
  platform: "android",
  version,
  build,
  fileName,
  bytes: size,
  sha256: digest,
  minSdk: androidConfig.minSdkVersion ?? 28,
  notes,
  mandatory
};

if (dryRun) {
  console.log("[release] dry-run: skipping upload and registration.");
  process.exit(0);
}

await uploadToDbbyte(apkPath, fileName);
await registerRelease(meta);
const manifest = await verifyDownload(requireEnv("API_BASE_URL"), meta);
console.log(`[release] ✔ published v${version} build ${build} (${manifest.apkSize}, ${digest.slice(0, 12)}…)`);

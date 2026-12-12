import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { createHash } from "node:crypto";
import { ApkValidationError, publishSchema, toManifest, validateApkBytes } from "../api/_lib/release.js";

function fakeApk(size = 4096): Uint8Array {
  const bytes = new Uint8Array(size);
  bytes[0] = 0x50; // "P"
  bytes[1] = 0x4b; // "K"
  for (let i = 4; i < size; i++) bytes[i] = i % 251;
  return bytes;
}

describe("validateApkBytes", () => {
  it("accepts a ZIP/APK signature and returns its SHA-256", () => {
    const bytes = fakeApk();
    const result = validateApkBytes(bytes);
    assert.equal(result.bytes, bytes.byteLength);
    assert.equal(result.sha256, createHash("sha256").update(bytes).digest("hex"));
  });

  it("rejects files that are not ZIP archives", () => {
    const bytes = fakeApk();
    bytes[0] = 0x25;
    assert.throws(() => validateApkBytes(bytes), ApkValidationError);
  });

  it("rejects files that are too small", () => {
    assert.throws(() => validateApkBytes(new Uint8Array(10)), ApkValidationError);
  });

  it("rejects a SHA-256 mismatch", () => {
    assert.throws(() => validateApkBytes(fakeApk(), "0".repeat(64)), ApkValidationError);
  });

  it("enforces the 100 MB storage limit", () => {
    const bytes = fakeApk(1024);
    Object.defineProperty(bytes, "byteLength", { value: 101 * 1024 * 1024 });
    assert.throws(() => validateApkBytes(bytes), ApkValidationError);
  });
});

describe("publishSchema", () => {
  const base = {
    version: "3.0.0",
    build: "20",
    fileName: "DockKey-v3.0.0.apk",
    bytes: "51700725",
    sha256: "A".repeat(64)
  };

  it("coerces numbers and lowercases the digest", () => {
    const parsed = publishSchema.parse(base);
    assert.equal(parsed.build, 20);
    assert.equal(parsed.bytes, 51700725);
    assert.equal(parsed.sha256, "a".repeat(64));
    assert.equal(parsed.platform, "android");
    assert.equal(parsed.minSdk, 24);
    assert.equal(parsed.mandatory, false);
  });

  it("rejects non-apk file names", () => {
    assert.equal(publishSchema.safeParse({ ...base, fileName: "dockkey.zip" }).success, false);
  });

  it("rejects invalid digests", () => {
    assert.equal(publishSchema.safeParse({ ...base, sha256: "xyz" }).success, false);
  });

  it("rejects unknown fields", () => {
    assert.equal(publishSchema.safeParse({ ...base, url: "https://evil.example" }).success, false);
  });
});

describe("toManifest", () => {
  it("produces the manifest shape used by the mobile release client", () => {
    const manifest = toManifest(
      {
        id: "r1",
        platform: "android",
        version: "3.0.0",
        build: 20,
        fileName: "DockKey-v3.0.0.apk",
        bytes: 51_700_725,
        sha256: "a".repeat(64),
        minSdk: 24,
        notes: "Catatan",
        mandatory: true,
        url: "https://api.example/download",
        publishedAt: "2026-12-12T00:00:00.000Z"
      },
      "https://api.example/download"
    );
    assert.equal(manifest.apkVersion, "3.0.0");
    assert.equal(manifest.apkBuild, 20);
    assert.equal(manifest.apkSize, "51,70 MB");
    assert.equal(manifest.mandatory, true);
    assert.equal(manifest.notes, "Catatan");
  });
});

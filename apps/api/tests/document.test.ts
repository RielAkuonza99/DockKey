import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { fastSaverKey, normalizeProjectKey, getConfig } from "../api/_lib/config.js";
import { decodeBase64Payload, DocumentInputError, normalizeLevel, safeFilename } from "../api/_lib/document-core.js";

const PDF = Buffer.from("%PDF-1.4\n1 0 obj\n<<>>\nendobj\ntrailer\n<<>>\n%%EOF\n", "utf8");

describe("config helpers", () => {
  it("strips the trailing dot that the iLoveAPI console copy adds", () => {
    assert.equal(normalizeProjectKey("project_public_abc."), "project_public_abc");
    assert.equal(normalizeProjectKey("  project_public_abc...  "), "project_public_abc");
    assert.equal(normalizeProjectKey("project_public_a.b.c"), "project_public_a.b.c");
  });

  it("accepts FASTSEVER_API as an alias for the FastSaver key", () => {
    const config = getConfig({ NODE_ENV: "test", FASTSAVER_API_KEY: "", FASTSEVER_API: "alias-key" } as NodeJS.ProcessEnv);
    assert.equal(fastSaverKey(config), "alias-key");
  });
});

describe("document-core", () => {
  it("decodes a base64 PDF and keeps a safe filename", () => {
    const decoded = decodeBase64Payload(PDF.toString("base64"), "laporan tugas.pdf", 3_000_000);
    assert.equal(decoded.extension, "pdf");
    assert.equal(decoded.mime, "application/pdf");
    assert.equal(decoded.filename, "laporan tugas.pdf");
    assert.equal(decoded.bytes.subarray(0, 4).toString("latin1"), "%PDF");
  });

  it("accepts a data URL prefix", () => {
    const decoded = decodeBase64Payload(`data:application/pdf;base64,${PDF.toString("base64")}`, "a.pdf", 3_000_000);
    assert.equal(decoded.bytes.byteLength, PDF.byteLength);
  });

  it("rejects non-PDF payloads and oversized files", () => {
    assert.throws(() => decodeBase64Payload(Buffer.from("hello").toString("base64"), "a.txt", 3_000_000), DocumentInputError);
    assert.throws(() => decodeBase64Payload(Buffer.from("not a pdf at all").toString("base64"), "a.pdf", 3_000_000), DocumentInputError);
    assert.throws(() => decodeBase64Payload(PDF.toString("base64"), "a.pdf", 8), DocumentInputError);
  });

  it("normalizes compression levels and filenames", () => {
    assert.equal(normalizeLevel("extreme"), "extreme");
    assert.equal(normalizeLevel("low"), "low");
    assert.equal(normalizeLevel("weird"), "recommended");
    assert.equal(safeFilename("../../etc/passwd"), ".._.._etc_passwd.pdf");
    assert.equal(safeFilename(""), "dockkey.pdf");
  });
});

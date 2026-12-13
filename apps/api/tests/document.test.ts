import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { fastSaverKey, normalizeProjectKey, getConfig } from "../api/_lib/config.js";
import {
  CONVERSIONS,
  decodeBase64Payload,
  decodeConversionPayload,
  DocumentInputError,
  hasSignature,
  normalizeConversionId,
  normalizeLevel,
  safeFilename
} from "../api/_lib/document-core.js";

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

describe("document conversion", () => {
  const DOCX = Buffer.concat([Buffer.from([0x50, 0x4b, 0x03, 0x04]), Buffer.from("word/doc.xml")]);
  const JPG = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46]);
  const PNG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00]);

  it("accepts only the known conversion ids", () => {
    assert.equal(normalizeConversionId("pdf-to-word"), "pdf-to-word");
    assert.equal(normalizeConversionId("word-to-pdf"), "word-to-pdf");
    for (const value of ["pdf-to-exe", "", null, 42]) {
      assert.throws(() => normalizeConversionId(value), DocumentInputError);
    }
  });

  it("checks file signatures against the expected extension", () => {
    assert.equal(hasSignature(PDF, "pdf"), true);
    assert.equal(hasSignature(DOCX, "docx"), true);
    assert.equal(hasSignature(JPG, "jpg"), true);
    assert.equal(hasSignature(PNG, "png"), true);
    assert.equal(hasSignature(Buffer.from("plain"), "pdf"), false);
    assert.equal(hasSignature(DOCX, "pdf"), false);
  });

  it("validates conversion uploads and rebuilds a safe output name", () => {
    const decoded = decodeConversionPayload(DOCX.toString("base64"), "Tugas Akhir.docx", 3_000_000, CONVERSIONS["word-to-pdf"]);
    assert.equal(decoded.extension, "docx");
    assert.equal(decoded.filename, "Tugas Akhir.docx");
    assert.equal(decoded.preset.output, "pdf");

    assert.throws(
      () => decodeConversionPayload(PNG.toString("base64"), "foto.png", 3_000_000, CONVERSIONS["pdf-to-word"]),
      DocumentInputError
    );
    assert.throws(
      () => decodeConversionPayload(DOCX.toString("base64"), "fake.docx", 3_000_000, CONVERSIONS["pdf-to-jpg"]),
      DocumentInputError
    );
  });

  it("keeps a preset for every conversion the API advertises", () => {
    assert.deepEqual(
      Object.keys(CONVERSIONS).sort(),
      ["excel-to-pdf", "jpg-to-pdf", "pdf-to-jpg", "pdf-to-word", "ppt-to-pdf", "word-to-pdf"].sort()
    );
    for (const preset of Object.values(CONVERSIONS)) {
      assert.ok(preset.inputs.length > 0);
      assert.ok(preset.output.length >= 3);
    }
  });
});

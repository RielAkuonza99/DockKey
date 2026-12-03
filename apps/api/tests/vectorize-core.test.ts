import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  decodeImagePayload,
  extractSvg,
  normalizeVectorizeMode,
  VectorizeInputError
} from "../api/_lib/vectorize-core.js";

const PNG = "data:image/png;base64,iVBORw0KGgo=";

describe("decodeImagePayload", () => {
  it("accepts data URLs and bare base64", () => {
    const fromDataUrl = decodeImagePayload(PNG, "foto.png", 1024);
    assert.equal(fromDataUrl.mime, "image/png");
    assert.ok(fromDataUrl.bytes.length > 0);

    const bare = decodeImagePayload("iVBORw0KGgo=", undefined, 1024);
    assert.equal(bare.mime, "image/png");
  });

  it("rejects oversized, empty, and non-base64 payloads", () => {
    assert.throws(() => decodeImagePayload(PNG, "foto.png", 4), VectorizeInputError);
    assert.throws(() => decodeImagePayload("data:image/png;base64,", "foto.png", 1024), VectorizeInputError);
    assert.throws(() => decodeImagePayload("not base64 !!!", "foto.png", 1024), VectorizeInputError);
  });

  it("rejects unsupported declared types", () => {
    assert.throws(() => decodeImagePayload("data:image/gif;base64,R0lGODlh", "x.gif", 1024), VectorizeInputError);
  });
});

describe("extractSvg", () => {
  it("accepts SVG and XML-wrapped SVG", () => {
    assert.equal(extractSvg('<svg xmlns="http://www.w3.org/2000/svg"></svg>', "image/svg+xml"), '<svg xmlns="http://www.w3.org/2000/svg"></svg>');
    assert.ok(extractSvg('<?xml version="1.0"?><svg></svg>', "image/svg+xml").includes("<svg"));
  });

  it("rejects HTML error pages and plain text", () => {
    assert.throws(() => extractSvg("<!doctype html><html></html>", "text/html"), VectorizeInputError);
    assert.throws(() => extractSvg("rate limited", "text/plain"), VectorizeInputError);
  });
});

describe("normalizeVectorizeMode", () => {
  it("defaults to production and accepts known modes", () => {
    assert.equal(normalizeVectorizeMode(undefined), "production");
    assert.equal(normalizeVectorizeMode("preview"), "preview");
    assert.equal(normalizeVectorizeMode("hacked"), "production");
  });
});

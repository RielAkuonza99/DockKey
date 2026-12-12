import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { buildDokuSignature, mapDokuStatus, verifyNotification } from "../api/_lib/doku.js";

const secretKey = "test-secret-key";
const clientId = "MCH-0001-123456789";
const rawBody = JSON.stringify({ order: { invoice_number: "DK-1", amount: 50000 }, transaction: { status: "SUCCESS" } });
const requestId = "cc682442-6c22-493e-8121-b9ef6b3fa728";
const timestamp = "2026-12-12T08:45:42Z";
const target = "/api/v2/payments/notify";

describe("buildDokuSignature", () => {
  it("is deterministic and HMACSHA256-prefixed", () => {
    const signature = buildDokuSignature({ clientId, secretKey, rawBody, requestId, timestamp, target });
    assert.match(signature, /^HMACSHA256=[A-Za-z0-9+/=]+$/);
    assert.equal(signature, buildDokuSignature({ clientId, secretKey, rawBody, requestId, timestamp, target }));
  });

  it("changes when the body changes", () => {
    const a = buildDokuSignature({ clientId, secretKey, rawBody, requestId, timestamp, target });
    const b = buildDokuSignature({ clientId, secretKey, rawBody: `${rawBody} `, requestId, timestamp, target });
    assert.notEqual(a, b);
  });
});

describe("verifyNotification", () => {
  const base = {
    secretKey,
    rawBody,
    clientId,
    clientIdHeader: clientId,
    requestIdHeader: requestId,
    timestampHeader: timestamp,
    target
  };

  it("accepts a correctly signed notification", () => {
    const signatureHeader = buildDokuSignature({ clientId, secretKey, rawBody, requestId, timestamp, target });
    assert.equal(verifyNotification({ ...base, signatureHeader }), true);
  });

  it("rejects a tampered body", () => {
    const signatureHeader = buildDokuSignature({ clientId, secretKey, rawBody, requestId, timestamp, target });
    assert.equal(verifyNotification({ ...base, rawBody: rawBody.replace("50000", "1"), signatureHeader }), false);
  });

  it("rejects a wrong client id or missing headers", () => {
    const signatureHeader = buildDokuSignature({ clientId, secretKey, rawBody, requestId, timestamp, target });
    assert.equal(verifyNotification({ ...base, clientIdHeader: "MCH-other", signatureHeader }), false);
    assert.equal(verifyNotification({ ...base, signatureHeader: undefined }), false);
    assert.equal(verifyNotification({ ...base, timestampHeader: undefined, signatureHeader }), false);
  });
});

describe("mapDokuStatus", () => {
  it("maps DOKU statuses to internal states", () => {
    assert.equal(mapDokuStatus("SUCCESS"), "paid");
    assert.equal(mapDokuStatus("FAILED"), "failed");
    assert.equal(mapDokuStatus("PENDING"), "pending");
    assert.equal(mapDokuStatus("REFUND"), "refunded");
  });
});

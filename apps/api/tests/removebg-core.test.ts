import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { ConfigError } from "../api/_lib/config.js";
import {
  decodeImagePayload,
  mapRemoveBgFailure,
  readPngResponse,
  RemoveBgInputError
} from "../api/_lib/removebg-core.js";
import { removeBackground } from "../api/_lib/removebg.js";

const png1x1 =
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAAC0lEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==";

describe("removebg core", () => {
  it("decodes a data URL", () => {
    const decoded = decodeImagePayload(`data:image/png;base64,${png1x1}`, "a.png", 1_000_000);
    assert.ok(decoded.bytes.length > 0);
    assert.equal(decoded.mime, "image/png");
  });

  it("rejects oversized images", () => {
    assert.throws(() => decodeImagePayload(png1x1, "a.png", 3), (error) => error instanceof RemoveBgInputError);
  });

  it("rejects unsupported data URL mime", () => {
    assert.throws(
      () => decodeImagePayload(`data:image/gif;base64,${png1x1}`, "a.gif", 1_000_000),
      (error) => error instanceof RemoveBgInputError
    );
  });

  it("reads JSON result_b64", () => {
    const body = Buffer.from(JSON.stringify({ data: { result_b64: png1x1 } }));
    assert.equal(readPngResponse("application/json", body), png1x1);
  });

  it("reads a binary image response", () => {
    const bytes = Buffer.from([1, 2, 3]);
    assert.equal(readPngResponse("image/png", bytes), bytes.toString("base64"));
  });

  it("marks quota and 5xx as failover", () => {
    assert.equal(mapRemoveBgFailure(402).failover, true);
    assert.equal(mapRemoveBgFailure(429).failover, true);
    assert.equal(mapRemoveBgFailure(503).failover, true);
  });

  it("does not failover on auth or bad image", () => {
    assert.equal(mapRemoveBgFailure(401).failover, false);
    assert.equal(mapRemoveBgFailure(400).failover, false);
  });
});

describe("removebg gating", () => {
  it("throws ConfigError when no provider is configured", async () => {
    const previousCutout = process.env.CUOUTLABS_API;
    const previousKnockout = process.env.USEKNOCKOUT_API;
    delete process.env.CUOUTLABS_API;
    delete process.env.USEKNOCKOUT_API;
    try {
      await assert.rejects(() => removeBackground({ image: png1x1, filename: "a.png" }), (error) => error instanceof ConfigError);
    } finally {
      if (previousCutout !== undefined) process.env.CUOUTLABS_API = previousCutout;
      if (previousKnockout !== undefined) process.env.USEKNOCKOUT_API = previousKnockout;
    }
  });
});

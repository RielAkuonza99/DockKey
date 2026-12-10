import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { isCloudEnabled } from "@dockkey/db";
import { CloudDisabledError, requireDatabase } from "../api/_lib/cloud.js";

describe("cloud gating", () => {
  it("reports cloud disabled when DATABASE_URL is absent", () => {
    assert.equal(isCloudEnabled({}), false);
  });

  it("reports cloud enabled when DATABASE_URL is present", () => {
    assert.equal(isCloudEnabled({ DATABASE_URL: "postgres://user:pass@host/db" }), true);
  });

  it("requireDatabase throws CloudDisabledError without a database", () => {
    const previous = process.env.DATABASE_URL;
    delete process.env.DATABASE_URL;
    try {
      assert.throws(() => requireDatabase(), (error) => error instanceof CloudDisabledError);
    } finally {
      if (previous !== undefined) process.env.DATABASE_URL = previous;
    }
  });
});

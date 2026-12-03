import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  assertAllowedUrl,
  availableFormats,
  publicInfo,
  safeFilename,
  signToken,
  verifyToken,
  WorkerInputError
} from "../src/core.mjs";

describe("assertAllowedUrl", () => {
  it("accepts YouTube and TikTok HTTPS links", () => {
    assert.equal(assertAllowedUrl("https://youtu.be/abc").hostname, "youtu.be");
    assert.equal(assertAllowedUrl("https://www.tiktok.com/@a/video/123").hostname, "www.tiktok.com");
  });

  it("rejects unsafe or unsupported links", () => {
    for (const url of [
      "http://youtube.com/watch?v=x",
      "https://user:pass@youtube.com/watch?v=x",
      "https://youtube.com:8443/watch?v=x",
      "https://example.com/video",
      "not-a-url"
    ]) {
      assert.throws(() => assertAllowedUrl(url), WorkerInputError, url);
    }
  });
});

describe("tokens", () => {
  it("round-trips and rejects tampering", () => {
    const token = signToken({ u: "https://youtu.be/abc", f: "video-720", n: "demo" }, "secret");
    assert.equal(verifyToken(token, "secret").f, "video-720");
    assert.throws(() => verifyToken(`${token}x`, "secret"), WorkerInputError);
    assert.throws(() => verifyToken(token, "other"), WorkerInputError);
  });

  it("rejects expired tokens", () => {
    const token = signToken({ u: "https://youtu.be/abc", f: "video-720", n: "demo" }, "secret", Date.now() - 16 * 60 * 1000);
    assert.throws(() => verifyToken(token, "secret"), WorkerInputError);
  });
});

describe("formats", () => {
  it("offers audio always and video up to available height", () => {
    const ids = availableFormats({ formats: [{ vcodec: "avc1", height: 480 }, { vcodec: "none" }] }).map((f) => f.id);
    assert.deepEqual(ids, ["video-best", "video-480", "audio-mp3"]);
  });

  it("builds signed download URLs", () => {
    const info = publicInfo(
      { title: "Demo Clip", uploader: "RillKU", duration: 12, formats: [{ vcodec: "avc1", height: 720 }] },
      "youtube",
      "https://youtu.be/abc",
      "https://media.test",
      "secret"
    );
    assert.equal(info.title, "Demo Clip");
    assert.ok(info.formats.every((f) => f.url.startsWith("https://media.test/download?token=")));
  });
});

describe("safeFilename", () => {
  it("strips unsafe characters", () => {
    assert.equal(safeFilename("../../etc/passwd"), "etc-passwd");
    assert.equal(safeFilename(""), "dockkey");
  });
});

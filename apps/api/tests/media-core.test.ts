import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { finalizeFormats, MAX_VIDEO_HEIGHT, MediaInputError, normalizeMediaUrl, sanitizeWorkerInfo } from "../api/_lib/media-core.js";

describe("normalizeMediaUrl", () => {
  it("canonicalizes YouTube watch, Shorts, and short links", () => {
    assert.deepEqual(normalizeMediaUrl("https://youtu.be/dQw4w9WgXcQ"), {
      platform: "youtube",
      url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ"
    });
    assert.equal(normalizeMediaUrl("https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=10").url, "https://www.youtube.com/watch?v=dQw4w9WgXcQ");
    assert.equal(normalizeMediaUrl("https://youtube.com/shorts/abc123XYZ_-").url, "https://www.youtube.com/shorts/abc123XYZ_-");
  });

  it("canonicalizes TikTok video and short links", () => {
    assert.equal(
      normalizeMediaUrl("https://www.tiktok.com/@user/video/7300000000000000000").url,
      "https://www.tiktok.com/@user/video/7300000000000000000"
    );
    assert.equal(normalizeMediaUrl("https://vm.tiktok.com/ZMabc123/").url, "https://vm.tiktok.com/ZMabc123/");
  });

  it("rejects playlists, profiles, non-HTTPS, credentials, and unknown hosts", () => {
    for (const url of [
      "https://www.youtube.com/playlist?list=PL123",
      "https://www.youtube.com/@channel",
      "http://www.youtube.com/watch?v=dQw4w9WgXcQ",
      "https://user:pass@www.youtube.com/watch?v=dQw4w9WgXcQ",
      "https://www.tiktok.com/@user",
      "https://example.com/watch?v=dQw4w9WgXcQ"
    ]) {
      assert.throws(() => normalizeMediaUrl(url), MediaInputError, url);
    }
  });
});

describe("sanitizeWorkerInfo", () => {
  it("keeps only safe fields and https download URLs", () => {
    const info = sanitizeWorkerInfo({
      platform: "youtube",
      title: "Demo",
      author: "RillKU",
      durationSeconds: 12,
      thumbnail: "https://i.ytimg.com/x.jpg",
      secret: "drop-me",
      formats: [
        { id: "v720", kind: "video", label: "MP4 720p", ext: "mp4", height: 720, url: "https://worker.test/d/1" },
        { id: "bad", kind: "video", label: "Bad", ext: "mp4", url: "http://worker.test/d/2" },
        { id: "a", kind: "audio", label: "MP3", ext: "mp3", url: "https://worker.test/d/3" }
      ]
    });
    assert.equal(info.title, "Demo");
    assert.equal(info.formats.length, 2);
    assert.equal((info as unknown as Record<string, unknown>).secret, undefined);
  });

  it("rejects payloads without usable formats", () => {
    assert.throws(() => sanitizeWorkerInfo({ platform: "youtube", formats: [] }), MediaInputError);
    assert.throws(() => sanitizeWorkerInfo({ platform: "vimeo", formats: [{ id: "a", kind: "video", label: "x", ext: "mp4", url: "https://w.test/a" }] }), MediaInputError);
  });
});

describe("normalizeMediaUrl input tolerance", () => {
  it("accepts a bare YouTube id and a scheme-less link", () => {
    assert.equal(normalizeMediaUrl("dQw4w9WgXcQ").url, "https://www.youtube.com/watch?v=dQw4w9WgXcQ");
    assert.equal(normalizeMediaUrl("youtu.be/dQw4w9WgXcQ").url, "https://www.youtube.com/watch?v=dQw4w9WgXcQ");
    assert.equal(normalizeMediaUrl("  https://youtu.be/dQw4w9WgXcQ?si=abc  ").url, "https://www.youtube.com/watch?v=dQw4w9WgXcQ");
  });
});

describe("finalizeFormats", () => {
  const base = { platform: "youtube" as const, title: "Demo", author: "RillKU", durationSeconds: 60 };

  it("caps video at 1080p and keeps the highest resolution first", () => {
    const info = finalizeFormats({
      ...base,
      formats: [
        { id: "v360", kind: "video", label: "360p", ext: "mp4", height: 360, url: "https://w.test/360" },
        { id: "v2160", kind: "video", label: "2160p", ext: "mp4", height: 2160, url: "https://w.test/2160" },
        { id: "v1080", kind: "video", label: "1080p", ext: "mp4", height: 1080, url: "https://w.test/1080" }
      ]
    });
    assert.equal(MAX_VIDEO_HEIGHT, 1080);
    assert.deepEqual(info.formats.map((format) => format.height), [1080, 360]);
  });

  it("collapses duplicate resolutions and keeps a single audio option", () => {
    const info = finalizeFormats({
      ...base,
      formats: [
        { id: "a1", kind: "video", label: "720p HD", ext: "mp4", height: 720, url: "https://w.test/a" },
        { id: "a2", kind: "video", label: "720p", ext: "mp4", height: 720, url: "https://w.test/b" },
        { id: "audio-1", kind: "audio", label: "MP3", ext: "mp3", url: "https://w.test/m1" },
        { id: "audio-2", kind: "audio", label: "MP3", ext: "mp3", url: "https://w.test/m2" }
      ]
    });
    assert.equal(info.formats.filter((format) => format.kind === "video").length, 1);
    assert.equal(info.formats.filter((format) => format.kind === "audio").length, 1);
    assert.equal(info.formats[0].label, "720p");
  });
});

import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { buildActorInput, isTerminalStatus, mapActorItems } from "../api/_lib/apify-core.js";

const VIDEO_URL = "https://www.youtube.com/watch?v=dQw4w9WgXcQ";

describe("buildActorInput", () => {
  it("uses the documented startUrls field for both platforms", () => {
    assert.deepEqual(buildActorInput("youtube", VIDEO_URL), {
      startUrls: [{ url: VIDEO_URL }],
      platform: "youtube"
    });
    assert.equal(buildActorInput("tiktok", VIDEO_URL).platform, "tiktok");
  });
});

describe("isTerminalStatus", () => {
  it("recognizes all documented terminal statuses", () => {
    for (const status of ["SUCCEEDED", "FAILED", "ABORTED", "TIMED-OUT"]) assert.equal(isTerminalStatus(status), true);
    assert.equal(isTerminalStatus("RUNNING"), false);
  });
});

describe("mapActorItems", () => {
  it("maps a flat dataset item into MediaInfo", () => {
    const info = mapActorItems(
      [{
        title: "Demo Video",
        author: "RillKU",
        duration: 42,
        thumbnail: "https://img.test/thumb.jpg",
        videoUrl: "https://media.test/video.mp4",
        audioUrl: "https://media.test/audio.mp3"
      }],
      "youtube",
      VIDEO_URL
    );
    assert.equal(info.platform, "youtube");
    assert.equal(info.title, "Demo Video");
    assert.equal(info.author, "RillKU");
    assert.equal(info.durationSeconds, 42);
    assert.equal(info.formats.length, 2);
    assert.ok(info.formats.some((f) => f.kind === "audio"));
  });

  it("maps an array of format objects", () => {
    const info = mapActorItems(
      [{
        title: "TikTok Clip",
        nickname: "creator",
        formats: [
          { itag: "720", qualityLabel: "720p", url: "https://media.test/720.mp4", height: 720, ext: "mp4" },
          { id: "mp3", type: "audio", url: "https://media.test/a.mp3", ext: "mp3" }
        ]
      }],
      "tiktok",
      "https://www.tiktok.com/@user/video/1"
    );
    assert.equal(info.formats.length, 2);
    assert.ok(info.formats.some((f) => f.height === 720));
  });

  it("throws on empty results and explicit errors", () => {
    assert.throws(() => mapActorItems([], "youtube", VIDEO_URL));
    assert.throws(() => mapActorItems([{ error: "Video unavailable", status: "FAILED" }], "youtube", VIDEO_URL));
  });
});

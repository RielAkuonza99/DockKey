import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  mapFastSaverFetch,
  mapFastSaverYoutube,
  mapInterAPI,
  shouldFailover,
  ProviderResponseError
} from "../api/_lib/media-provider-core.js";

const YT_URL = "https://www.youtube.com/watch?v=dQw4w9WgXcQ";
const TT_URL = "https://www.tiktok.com/@user/video/7300000000000000000";

describe("FastSaver mappers", () => {
  it("maps a TikTok /fetch response", () => {
    const info = mapFastSaverFetch(
      {
        ok: true,
        id: "7300000000000000000",
        source: "tiktok.com",
        type: "video",
        download_url: "https://cdn.test/video.mp4",
        thumbnail_url: "https://cdn.test/thumb.jpg",
        duration: 30,
        caption: "Demo TikTok",
        music_url: "https://cdn.test/audio.mp3"
      },
      "tiktok"
    );
    assert.equal(info.platform, "tiktok");
    assert.equal(info.title, "Demo TikTok");
    assert.equal(info.formats.length, 2);
    assert.ok(info.formats.some((f) => f.kind === "audio"));
  });

  it("maps a YouTube /youtube/download response", () => {
    const info = mapFastSaverYoutube({
      ok: true,
      video_id: "dQw4w9WgXcQ",
      filename: "Demo Video (720p, h264).mp4",
      download_url: "https://cdn.test/video.mp4",
      duration: 212,
      thumbnails: { low: "https://i.test/mq.jpg", max: "https://i.test/max.jpg" }
    });
    assert.equal(info.platform, "youtube");
    assert.equal(info.title, "Demo Video");
    assert.equal(info.durationSeconds, 212);
    assert.equal(info.thumbnail, "https://i.test/max.jpg");
  });

  it("throws on ok:false", () => {
    assert.throws(() => mapFastSaverFetch({ ok: false, detail: "fetch.failed" }, "tiktok"), ProviderResponseError);
  });
});

describe("InterAPI mapper", () => {
  it("maps TikTok media array and convenience URLs", () => {
    const info = mapInterAPI(
      {
        status: "success",
        title: "Demo Clip",
        author: "creator",
        media: [
          { type: "video", url: "https://cdn.test/sd.mp4", quality: "SD", ext: "mp4" },
          { type: "video", url: "https://cdn.test/hd.mp4", quality: "HD", height: 720, ext: "mp4" }
        ],
        video_hd_url: "https://cdn.test/hd.mp4",
        music_url: "https://cdn.test/mp3",
        thumbnail: "https://cdn.test/thumb.jpg",
        duration_sec: 42
      },
      "tiktok"
    );
    assert.equal(info.platform, "tiktok");
    assert.equal(info.title, "Demo Clip");
    assert.equal(info.author, "creator");
    assert.equal(info.durationSeconds, 42);
    assert.ok(info.formats.some((f) => f.height === 720));
    assert.ok(info.formats.some((f) => f.kind === "audio"));
  });

  it("maps YouTube media with format_id", () => {
    const info = mapInterAPI(
      {
        status: "success",
        title: "Demo YouTube",
        media: [
          { type: "video", url: "https://cdn.test/360.mp4", quality: "mp4 (360p)", format_id: "18", height: 360, ext: "mp4" }
        ],
        thumbnail: "https://i.test/max.jpg",
        duration_sec: 100
      },
      "youtube"
    );
    assert.equal(info.formats[0].id, "18");
    assert.equal(info.formats[0].height, 360);
  });

  it("throws on non-success status", () => {
    assert.throws(() => mapInterAPI({ status: "error", detail: "bad url" }, "youtube"), ProviderResponseError);
  });
});

describe("shouldFailover", () => {
  it("switches on 402/429 and credit-related messages", () => {
    assert.equal(shouldFailover(402), true);
    assert.equal(shouldFailover(429), true);
    assert.equal(shouldFailover(400, "Insufficient credits. Please top up."), true);
    assert.equal(shouldFailover(400, "Invalid URL"), false);
  });
});

import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { findAlightPresetLinks } from "../api/_lib/preset-core.js";

describe("Alight Motion preset link extraction", () => {
  const samples = [
    "https://alightcreative.com/am/share/u/IUVKibXHZvPCQFBgIVG3L3wemKZ2/p/JkD4NT0A9s-dbfea12bf89fc15a",
    "https://alightcreative.com/am/share/u/sz1j6oZKBibtR62vkdua0gNl5Q63/p/zZNntORnGS-f3f8d14d1186168b",
    "https://alightcreative.com/am/share/u/X4ARi742tjhoMixDeb3Qh6LOkFE2/p/6HNHVdG3AJ-25581e77f040d9c3"
  ];

  it("finds share links in a TikTok caption", () => {
    const caption = `AM preset di sini ya ${samples[0]}, versi lain ${samples[1]} #alightmotion`;
    const links = findAlightPresetLinks(caption);
    assert.equal(links.length, 2);
    assert.equal(links[0].url, samples[0]);
    assert.equal(links[0].kind, "share");
    assert.equal(links[1].url, samples[1]);
  });

  it("accepts every documented host form", () => {
    const hosts = [
      "https://alight.page.link/abc123",
      "https://alightcreative.page.link/abc123",
      "https://alight-creative.firebaseapp.com/abc123",
      "https://alight-creative-staging.firebaseapp.com/abc123",
      "https://alight.to/abc123",
      "alightcreative.com/am/share/u/abc/p/xyz"
    ];
    const links = findAlightPresetLinks(hosts.join("\n"));
    assert.equal(links.length, hosts.length);
    assert.ok(links.every((link) => link.url.startsWith("https://")));
  });

  it("trims caption punctuation and removes duplicates", () => {
    const links = findAlightPresetLinks(`${samples[0]}, ${samples[0]}) ${samples[0]}!`);
    assert.equal(links.length, 1);
    assert.equal(links[0].url, samples[0]);
  });

  it("rejects lookalike hosts and non-share paths", () => {
    const bad = [
      "https://evil-alightcreative.com/am/share/u/a/p/b",
      "https://alightcreative.com.evil.test/am/share/u/a/p/b",
      "https://alightcreative.com/post/123",
      "https://alight.to/"
    ];
    assert.deepEqual(findAlightPresetLinks(bad.join(" ")), []);
  });

  it("upgrades bare/http links to https", () => {
    const links = findAlightPresetLinks("http://alightcreative.com/am/share/u/a/p/b");
    assert.equal(links.length, 1);
    assert.equal(links[0].url, "https://alightcreative.com/am/share/u/a/p/b");
  });

  it("ignores empty input and respects the limit", () => {
    assert.deepEqual(findAlightPresetLinks(null), []);
    assert.deepEqual(findAlightPresetLinks(""), []);
    assert.equal(findAlightPresetLinks(samples.join(" "), 1).length, 1);
  });
});

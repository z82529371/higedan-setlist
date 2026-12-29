import { describe, it, before } from "node:test";
import assert from "node:assert/strict";
import {
  computeSongLiveRole,
  computeSongRarityTier,
  computeSongSpecialCounts,
  classifyVenueTier,
  computeVenueTopSongs,
  groupSetlistRuns,
  formatSetlistCopyText,
} from "../../src/lib/slip-metrics.js";
import { loadModule } from "../helpers/vite-server.js";

describe("slip-metrics pure domain calculations", () => {
  let isVirtualShow;
  let splitSetlistByEncore;

  before(async () => {
    const domain = await loadModule("./src/lib/domain.js");
    isVirtualShow = domain.isVirtualShow;
    splitSetlistByEncore = domain.splitSetlistByEncore;
  });
  it("computes song live role from encore rate and average order", () => {
    assert.equal(computeSongLiveRole([]), null);

    const encoreRole = computeSongLiveRole([
      { item: { encore: true, order: 18 } },
      { item: { encore: true, order: 19 } },
    ]);
    assert.equal(encoreRole.encoreRate, 100);
    assert.equal(encoreRole.positionKey, "encoreStaple");

    const openerRole = computeSongLiveRole([
      { item: { encore: false, order: 1 } },
      { item: { encore: false, order: 2 } },
    ]);
    assert.equal(openerRole.positionKey, "energeticOpener");

    const finaleRole = computeSongLiveRole([
      { item: { encore: false, order: 15 } },
      { item: { encore: false, order: 16 } },
    ]);
    assert.equal(finaleRole.positionKey, "climaxFinale");
  });

  it("computes song rarity tier and dormancy", () => {
    assert.equal(computeSongRarityTier([]), null);

    const rare = computeSongRarityTier(new Array(5).fill({}), { date: "2020-01-01" });
    assert.equal(rare.tierKey, "rareGem");
    assert.equal(rare.isDormant, true);

    const staple = computeSongRarityTier(new Array(105).fill({}), { date: "2025-05-01" });
    assert.equal(staple.tierKey, "coreStaple");
    assert.equal(staple.isDormant, false);
  });

  it("computes song special version counts", () => {
    const counts = computeSongSpecialCounts([
      { item: { kind: "satoshi-solo" } },
      { item: { kind: "request,premiere" } },
      { item: { kind: "" } },
    ]);
    assert.deepEqual(counts, { solo: 1, request: 1, premiere: 1, total: 3 });
  });

  it("classifies venue tiers consistently", () => {
    assert.equal(classifyVenueTier({ venueName: "" }), null);
    assert.equal(
      classifyVenueTier({ venueName: "松江AZTiC canova", venueCity: "松江市", venuePref: "島根県" }).labelKey,
      "slips.saninSanctuary"
    );
    assert.equal(
      classifyVenueTier({ venueName: "台北小巨蛋", venueCity: "台北", venueRegion: "海外" }).labelKey,
      "slips.overseasTour"
    );
    assert.equal(
      classifyVenueTier({ venueName: "東京ドーム", venueCity: "東京", venuePref: "東京都" }).labelKey,
      "venueExtra.domeTier"
    );
    assert.equal(
      classifyVenueTier({ venueName: "日本武道館", venueCity: "東京", venuePref: "東京都" }).labelKey,
      "slips.arenaDome"
    );
  });

  it("computes top songs for a venue", () => {
    const unitData = new Map([
      [
        "u1",
        {
          full: new Map([
            ["s1", [{ songId: "pretender" }, { songId: "pretender" }, { songId: "yesterday" }]],
            ["s2", [{ songId: "pretender" }]],
          ]),
        },
      ],
    ]);
    const top = computeVenueTopSongs(
      [
        { unitId: "u1", showId: "s1" },
        { unitId: "u1", showId: "s2" },
      ],
      unitData,
      { pretender: "Pretender", yesterday: "イエスタデイ" }
    );
    assert.deepEqual(top, [
      { id: "pretender", title: "Pretender", count: 2 },
      { id: "yesterday", title: "イエスタデイ", count: 1 },
    ]);
  });

  it("groups consecutive same-kind setlist runs", () => {
    const unreleased = new Set(["demo-1"]);
    const runs = groupSetlistRuns(
      [
        { cue: "M1", item: { songId: "a", kind: "request" } },
        { cue: "M2", item: { songId: "b", kind: "request" } },
        { cue: "M3", item: { songId: "c", kind: "" } },
      ],
      unreleased
    );
    assert.equal(runs.length, 2);
    assert.equal(runs[0].items.length, 2);
    assert.equal(runs[1].items.length, 1);
  });

  it("formats 4-locale setlist copy text", () => {
    const text = formatSetlistCopyText({
      displayTitle: "Test Tour",
      dateText: "2024-09-01",
      venueText: "Nippon Budokan",
      timeText: "18:00",
      main: [{ cue: "M1", item: { songId: "pretender" } }],
      enc: [{ cue: "EN1", item: { songId: "sharon", note: "Acoustic" } }],
      locale: "en",
      songTitleMap: { pretender: "Pretender", sharon: "Sharon" },
    });
    assert.ok(text.includes("Official 髭男 dism - Test Tour"));
    assert.ok(text.includes("M1 Pretender"));
    assert.ok(text.includes("EN1 Sharon (Acoustic)"));
  });

  it("identifies virtual shows and splits setlists uniformly", () => {
    assert.equal(isVirtualShow({ isVirtual: true }), true);
    assert.equal(isVirtualShow({ venue: "線上直播 (YouTube)" }), true);
    assert.equal(isVirtualShow({}, { type: "電視演出" }), true);
    assert.equal(isVirtualShow({ venue: "日本武道館" }, { type: "巡演專場" }), false);

    const { main, enc } = splitSetlistByEncore([
      { songId: "a" },
      { songId: "b", encore: true },
    ]);
    assert.equal(main.length, 1);
    assert.equal(main[0].cue, "M1");
    assert.equal(enc.length, 1);
    assert.equal(enc[0].cue, "EN1");
  });
});

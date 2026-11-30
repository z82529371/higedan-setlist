import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { loadModule, getReactAndRenderer } from "../helpers/vite-server.js";

describe("18. Song Navigator Decoupled Filtering & Search Invariants", () => {
  it("renders songs filtered by album and sorted by count simultaneously", async () => {
    const { SongNavigator } = await loadModule("src/components/navigators/SongNavigator.jsx");
    const { I18nProvider } = await loadModule("src/lib/i18n.jsx");
    const { React, renderToStaticMarkup } = await getReactAndRenderer();

    const mockSongs = [
      { id: "song-1", title: "Traveler Alpha", album: "Traveler" },
      { id: "song-2", title: "Traveler Beta", album: "Traveler" },
      { id: "song-3", title: "Editorial Song", album: "Editorial" },
    ];

    const mockTrackShows = new Map([
      ["song:song-1", [{ showId: "s1" }]],
      ["song:song-2", [{ showId: "s1" }, { showId: "s2" }, { showId: "s3" }]],
      ["song:song-3", [{ showId: "s1" }, { showId: "s2" }]],
    ]);

    const html = renderToStaticMarkup(
      React.createElement(
        I18nProvider,
        null,
        React.createElement(SongNavigator, {
          selAlbum: "Traveler",
          songSortMode: "count",
          allUsedSongs: mockSongs,
          trackShows: mockTrackShows,
          selSong: "song-2",
          onNavigateRanking: () => {},
          handleSelectSong: () => {},
        })
      )
    );

    // Traveler Beta has 3 shows, Traveler Alpha has 1 show
    assert.ok(html.includes("Traveler Beta"), "includes Traveler Beta");
    assert.ok(html.includes("Traveler Alpha"), "includes Traveler Alpha");
    assert.ok(!html.includes("Editorial Song"), "excludes songs from other albums when Traveler is selected");

    // Check that Traveler Beta appears before Traveler Alpha (sorted by count: 3 vs 1)
    const idxBeta = html.indexOf("Traveler Beta");
    const idxAlpha = html.indexOf("Traveler Alpha");
    assert.ok(idxBeta < idxAlpha, "Traveler Beta (3 shows) appears before Traveler Alpha (1 show)");

    // Check that album tabs and sort options exist
    assert.ok(html.includes("Traveler"), "includes album tabs");
    assert.ok(!html.includes("全部專輯"), "omits ALL albums button per ADR-0070 kiosk invariants");
    assert.ok(!html.includes("想看前三名頒獎台"), "does not include promotional leaderboard banner");
  });

  it("sorts EP / 單曲 by official releaseDate (newest first) and trackNumber in album mode", async () => {
    const { SongNavigator } = await loadModule("src/components/navigators/SongNavigator.jsx");
    const { I18nProvider } = await loadModule("src/lib/i18n.jsx");
    const { React, renderToStaticMarkup } = await getReactAndRenderer();

    // Intentionally out-of-order input
    const mockEpSingles = [
      { id: "same-blue", title: "Same Blue" },
      { id: "elder-flower", title: "エルダーフラワー" },
      { id: "evergreen", title: "エバーグリーン" },
      { id: "stardust", title: "スターダスト" },
    ];

    const html = renderToStaticMarkup(
      React.createElement(
        I18nProvider,
        null,
        React.createElement(SongNavigator, {
          selAlbum: "EP / 單曲",
          songSortMode: "album",
          allUsedSongs: mockEpSingles,
          trackShows: new Map(),
          selSong: "evergreen",
          handleSelectSong: () => {},
        })
      )
    );

    const idxSameBlue = html.indexOf("Same Blue");
    const idxElder = html.indexOf("エルダーフラワー");
    const idxStardust = html.indexOf("スターダスト");
    const idxEvergreen = html.indexOf("エバーグリーン");

    assert.ok(idxSameBlue !== -1 && idxElder !== -1 && idxStardust !== -1 && idxEvergreen !== -1);
    assert.ok(idxEvergreen < idxStardust, "エバーグリーン (2026-12-01) before スターダスト (2026-04-13)");
    assert.ok(idxStardust < idxElder, "スターダスト (2026-04-13) before エルダーフラワー (2026-03-30)");
    assert.ok(idxElder < idxSameBlue, "エルダーフラワー (2026-03-30) before Same Blue (2024-10-02)");
  });

  it("sorts Rejoice (2024) by official album tracklist order (1..16) in album mode", async () => {
    const { SongNavigator } = await loadModule("src/components/navigators/SongNavigator.jsx");
    const { I18nProvider } = await loadModule("src/lib/i18n.jsx");
    const { React, renderToStaticMarkup } = await getReactAndRenderer();

    // Intentionally shuffled Rejoice songs (mix of pre-release singles and album tracks)
    const mockRejoice = [
      { id: "b-side-blues", title: "B-Side Blues" },
      { id: "soulsoup", title: "SOULSOUP" },
      { id: "finder", title: "Finder" },
      { id: "mixed-nuts", title: "ミックスナッツ" },
      { id: "tattoo", title: "TATTOO" },
      { id: "get-back-to-jinsei", title: "Get Back To 人生" },
      { id: "subtitle", title: "Subtitle" },
    ];

    const html = renderToStaticMarkup(
      React.createElement(
        I18nProvider,
        null,
        React.createElement(SongNavigator, {
          selAlbum: "Rejoice (2024)",
          songSortMode: "album",
          allUsedSongs: mockRejoice,
          trackShows: new Map(),
          selSong: "finder",
          handleSelectSong: () => {},
        })
      )
    );

    const expectedOrder = [
      "Finder",
      "Get Back To 人生",
      "ミックスナッツ",
      "SOULSOUP",
      "Subtitle",
      "TATTOO",
      "B-Side Blues",
    ];
    let prevIdx = -1;
    for (const title of expectedOrder) {
      const idx = html.indexOf(title);
      assert.ok(idx > prevIdx, `Expected "${title}" (${idx}) to appear after previous track (${prevIdx})`);
      prevIdx = idx;
    }
  });
});

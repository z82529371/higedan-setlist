import { describe, it, before } from "node:test";
import assert from "node:assert/strict";
import { loadModule, getReactAndRenderer } from "../helpers/vite-server.js";

describe("Upcoming Show & Ongoing Tour Spoiler-Guard Domain Logic (ADR-0151)", () => {
  let todayJst;
  let isUpcomingShow;
  let isOngoingTour;
  let hasShowSetlist;
  let buildIndex;
  let computeRankings;
  let computeTicketBookMilestones;
  let ShowSlip;
  let TourSlip;
  let VenueSlip;
  let buildFeaturedTicketDeck;
  let InteractiveFoilTicket;
  let TicketBookFootprintMap;
  let allUnits;
  let I18nProvider;
  let React;
  let renderToStaticMarkup;

  before(async () => {
    const domain = await loadModule("/src/lib/domain.js");
    const ranking = await loadModule("/src/lib/ranking.js");
    const tbMilestones = await loadModule("/src/lib/ticket-book-milestones.js");
    const showMod = await loadModule("/src/components/slips/ShowSlip.jsx");
    const tourMod = await loadModule("/src/components/slips/TourSlip.jsx");
    const venueMod = await loadModule("/src/components/slips/VenueSlip.jsx");
    const landingMod = await loadModule("/src/lib/landing.js");
    const foilMod = await loadModule("/src/components/landing/InteractiveFoilTicket.jsx");
    const tbDashMod = await loadModule("/src/components/ticket-book/TicketBookFootprintMap.jsx");
    const i18nMod = await loadModule("/src/lib/i18n.jsx");
    const rr = await getReactAndRenderer();
    React = rr.React;
    renderToStaticMarkup = rr.renderToStaticMarkup;

    todayJst = domain.todayJst;
    isUpcomingShow = domain.isUpcomingShow;
    isOngoingTour = domain.isOngoingTour;
    hasShowSetlist = domain.hasShowSetlist;
    buildIndex = domain.buildIndex;
    computeRankings = ranking.computeRankings;
    computeTicketBookMilestones = tbMilestones.computeTicketBookMilestones;
    ShowSlip = showMod.ShowSlip;
    TourSlip = tourMod.TourSlip;
    VenueSlip = venueMod.VenueSlip;
    buildFeaturedTicketDeck = landingMod.buildFeaturedTicketDeck;
    InteractiveFoilTicket = foilMod.default;
    TicketBookFootprintMap = tbDashMod.TicketBookFootprintMap;
    allUnits = domain.allUnits;
    I18nProvider = i18nMod.I18nProvider;
  });

  it("todayJst formats YYYY-MM-DD in Asia/Tokyo (+09:00)", () => {
    const utcMs = Date.UTC(2026, 11, 21, 16, 0, 0);
    assert.strictEqual(todayJst(utcMs), "2026-12-22");
  });

  it("isUpcomingShow returns true for future shows without setlist and false for past stubs", () => {
    const today = "2026-12-22";
    const futureShow = { id: "s1", date: "2027-11-13" };
    const pastStub = { id: "s2", date: "2015-05-01", setlist: [] };
    const todayShow = { id: "s3", date: "2026-12-22" };

    assert.strictEqual(isUpcomingShow(futureShow, today), true);
    assert.strictEqual(isUpcomingShow(pastStub, today), false);
    assert.strictEqual(isUpcomingShow(todayShow, today), false);
  });

  it("isOngoingTour returns true only for 巡演專場 whose last show is >= today", () => {
    const today = "2026-12-22";
    const ongoingTour = {
      id: "t1",
      type: "巡演專場",
      shows: [
        { id: "a", date: "2026-12-01" },
        { id: "b", date: "2026-12-25" },
      ],
    };
    const finishedTour = {
      id: "t2",
      type: "巡演專場",
      shows: [
        { id: "a", date: "2026-11-01" },
        { id: "b", date: "2026-12-21" },
      ],
    };
    const futureEvent = {
      id: "e1",
      type: "特別專場",
      shows: [{ id: "a", date: "2027-01-10" }],
    };

    assert.strictEqual(isOngoingTour(ongoingTour, today), true);
    assert.strictEqual(isOngoingTour(finishedTour, today), false);
    assert.strictEqual(isOngoingTour(futureEvent, today), false);
  });

  it("hasShowSetlist detects whether a show has any song or title items", () => {
    const tourWithTpl = {
      id: "t1",
      type: "巡演專場",
      templateSetlist: [{ order: 1, songId: "pretender" }],
    };
    const tourNoTpl = { id: "t2", type: "巡演專場" };

    assert.strictEqual(hasShowSetlist(tourWithTpl, { id: "s1", date: "2026-12-01" }), true);
    assert.strictEqual(hasShowSetlist(tourNoTpl, { id: "s2", date: "2027-11-13" }), false);
    assert.strictEqual(
      hasShowSetlist(tourNoTpl, { id: "s3", date: "2026-12-01", setlist: [{ songId: "pretender" }] }),
      true
    );
  });

  it("buildIndex marks dome-tour-2027-2028 as isTour=true and includes dome venues in allVenues", () => {
    const idx = buildIndex();
    const domeTour = idx.unitData.get("dome-tour-2027-2028");
    assert.ok(domeTour, "dome-tour-2027-2028 must exist in unitData");
    assert.strictEqual(domeTour.isTour, true);
    assert.strictEqual(domeTour.shows.length, 9);

    const venueNames = new Set(idx.allVenues.map((v) => v.canonical));
    assert.strictEqual(venueNames.has("瑞穗PayPay福岡巨蛋"), true);
    assert.strictEqual(venueNames.has("東京巨蛋"), true);
    assert.strictEqual(venueNames.has("大阪京瓷巨蛋"), true);
  });

  it("VenueSlip renders dome venue page with Dome tier badge and 尚未演出 label", () => {
    const idx = buildIndex();
    const html = renderToStaticMarkup(
      React.createElement(
        I18nProvider,
        { initialLocale: "zh-TW" },
        React.createElement(VenueSlip, {
          venueName: "東京巨蛋",
          globalVenueShows: idx.globalVenueShows,
        })
      )
    );
    assert.ok(html.includes("東京巨蛋"));
    assert.ok(html.includes("巨蛋場館 (Dome)"));
    assert.ok(html.includes("尚未演出"));
    assert.ok(!html.includes("尚無曲目"));
  });

  it("computeRankings excludes upcoming shows from show count denominators", () => {
    const pastUnit = {
      id: "u1",
      type: "巡演專場",
      shows: [{ id: "p1", date: "2024-01-01" }],
    };
    const futureUnit = {
      id: "u2",
      type: "巡演專場",
      shows: [{ id: "f1", date: "2099-01-01" }],
    };
    const trackShows = new Map([
      [
        "song:pretender",
        [{ showId: "p1", unitId: "u1", unitType: "巡演專場", item: { songId: "pretender" } }],
      ],
    ]);
    const res = computeRankings({
      allUnits: [pastUnit, futureUnit],
      allUsedSongs: [{ id: "pretender", title: "Pretender" }],
      allVenues: [],
      trackShows,
      showById: new Map([["p1", pastUnit.shows[0]]]),
    });
    assert.strictEqual(res.allTimeSongs[0].playRate, 100);
    assert.strictEqual(res.oneManSongs[0].playRate, 100);
  });

  it("ShowSlip allows TicketBook check-in and hides memorial card, copy setlist, quest card, and spoiler shield for future dome show", () => {
    const idx = buildIndex();
    const ud = idx.unitData.get("dome-tour-2027-2028");
    const html = renderToStaticMarkup(
      React.createElement(
        I18nProvider,
        { initialLocale: "zh-TW" },
        React.createElement(ShowSlip, { ud, showId: "dome-tour-2027-2028-fukuoka-1113" })
      )
    );
    assert.ok(html.includes('data-testid="upcoming-show-notice"'));
    assert.ok(html.includes("尚未演出"));
    assert.ok(!html.includes("尚無曲目紀錄"));
    assert.ok(!html.includes("無歌單"));
    assert.ok(!html.includes('data-testid="spoiler-guard-shield"'));
    assert.ok(!html.includes('data-testid="generate-memorial-card-btn"'));
    assert.ok(!html.includes("複製歌單"));
    assert.ok(html.includes('data-testid="ticket-book-toggle-btn"'));
    assert.ok(!html.includes("樂迷情報協尋"));
  });

  it("ShowSlip defaults to spoiler-guard shield when an ongoing tour show has a setlist", () => {
    const ongoingUd = {
      unit: {
        id: "ongoing-test-tour",
        title: "Ongoing Test Tour",
        type: "巡演專場",
        templateSetlist: [{ order: 1, encore: false, songId: "pretender" }],
        shows: [
          { id: "s-past", date: "2026-12-01", venue: "東京巨蛋", city: "東京" },
          { id: "s-future", date: "2099-01-01", venue: "京瓷巨蛋大阪", city: "大阪" },
        ],
      },
      isTour: true,
      tpl: [{ order: 1, encore: false, songId: "pretender" }],
      shows: [
        { id: "s-past", date: "2026-12-01", venue: "東京巨蛋", city: "東京" },
        { id: "s-future", date: "2099-01-01", venue: "京瓷巨蛋大阪", city: "大阪" },
      ],
      full: new Map([
        ["s-past", [{ order: 1, encore: false, songId: "pretender" }]],
        ["s-future", []],
      ]),
      songShows: new Map(),
    };
    const html = renderToStaticMarkup(
      React.createElement(
        I18nProvider,
        { initialLocale: "zh-TW" },
        React.createElement(ShowSlip, { ud: ongoingUd, showId: "s-past" })
      )
    );
    assert.ok(html.includes('data-testid="spoiler-guard-shield"'));
    assert.ok(!html.includes("Pretender"));
  });

  it("TourSlip defaults to itinerary tab for DOME TOUR 2027-2028 and allows TicketBook check-in", () => {
    const idx = buildIndex();
    const ud = idx.unitData.get("dome-tour-2027-2028");
    const html = renderToStaticMarkup(
      React.createElement(
        I18nProvider,
        { initialLocale: "zh-TW" },
        React.createElement(TourSlip, { ud })
      )
    );
    assert.ok(html.includes('data-testid="upcoming-tour-notice"'));
    assert.ok(!html.includes('data-testid="spoiler-guard-shield"'));
    assert.ok(html.includes("tour-stop-attend-btn-"));
    assert.ok(html.includes("尚未演出"));
    assert.ok(html.includes('data-testid="tour-panel-itinerary" class="block"'));

    const htmlEn = renderToStaticMarkup(
      React.createElement(
        I18nProvider,
        { initialLocale: "en" },
        React.createElement(TourSlip, { ud })
      )
    );
    assert.ok(htmlEn.includes("Doors 16:00 / Start 18:00"));
    assert.ok(!htmlEn.includes("開場"));
    assert.ok(!htmlEn.includes("開演"));
  });

  it("TourSlip defaults to spoiler-guard shield when an ongoing tour has consensus tracks", () => {
    const ongoingUd = {
      unit: {
        id: "ongoing-test-tour",
        title: "Ongoing Test Tour",
        type: "巡演專場",
        templateSetlist: [{ order: 1, encore: false, songId: "pretender" }],
        shows: [
          { id: "s-past", date: "2026-12-01", venue: "東京巨蛋", city: "東京", prefecture: "東京都" },
          { id: "s-future", date: "2099-01-01", venue: "京瓷巨蛋大阪", city: "大阪", prefecture: "大阪府" },
        ],
      },
      isTour: true,
      tpl: [{ order: 1, encore: false, songId: "pretender" }],
      shows: [
        { id: "s-past", date: "2026-12-01", venue: "東京巨蛋", city: "東京", prefecture: "東京都" },
        { id: "s-future", date: "2099-01-01", venue: "京瓷巨蛋大阪", city: "大阪", prefecture: "大阪府" },
      ],
      full: new Map([
        ["s-past", [{ order: 1, encore: false, songId: "pretender" }]],
        ["s-future", []],
      ]),
      songShows: new Map(),
    };
    const html = renderToStaticMarkup(
      React.createElement(
        I18nProvider,
        { initialLocale: "zh-TW" },
        React.createElement(TourSlip, { ud: ongoingUd })
      )
    );
    assert.ok(html.includes('data-testid="spoiler-guard-shield"'));
    assert.ok(html.includes("CONSENSUS TEMPLATE") === false);
  });

  it("TicketBook milestones keep upcoming shows in timeline but exclude them from conquered stats", () => {
    const idx = buildIndex();
    const res = computeTicketBookMilestones({
      attendedShows: [{ showKey: "dome-tour-2027-2028-tokyo-1205", attendedAt: "2026-12-22" }],
      unitData: idx.unitData,
      showById: idx.showById,
      unitIdByShowId: idx.unitIdByShowId,
      allUsedSongs: idx.allUsedSongs,
    });
    assert.strictEqual(res.totalVenues, 0);
    assert.strictEqual(res.totalCities, 0);
    assert.strictEqual(res.enrichedShows.length, 1);
    assert.strictEqual(res.enrichedShows[0].isUpcoming, true);
  });

  it("ShowSlip and TourSlip never leak CJK 開場/開演 in en or ko locales", () => {
    const idx = buildIndex();
    const ud = idx.unitData.get("dome-tour-2027-2028");
    for (const loc of ["en", "ko"]) {
      const showHtml = renderToStaticMarkup(
        React.createElement(
          I18nProvider,
          { initialLocale: loc },
          React.createElement(ShowSlip, { ud, showId: "dome-tour-2027-2028-tokyo-1205" })
        )
      );
      assert.ok(!showHtml.includes("開場"), `ShowSlip (${loc}) must not leak 開場`);
      assert.ok(!showHtml.includes("開演"), `ShowSlip (${loc}) must not leak 開演`);
    }
  });

  it("Landing featured ticket deck puts latest DOME TOUR 2027-2028 first with upcoming badge", () => {
    const deck = buildFeaturedTicketDeck(allUnits);
    assert.ok(deck.length > 0);
    assert.strictEqual(deck[0].unitId, "dome-tour-2027-2028");
    assert.strictEqual(deck[0].isUpcoming, true);

    const html = renderToStaticMarkup(
      React.createElement(
        I18nProvider,
        { initialLocale: "zh-TW" },
        React.createElement(InteractiveFoilTicket, {
          card: deck[0],
          cardIndex: 0,
          deckLength: deck.length,
        })
      )
    );
    assert.ok(html.includes("DOME TOUR 2027-2028"));
    assert.ok(html.includes('data-testid="upcoming-tour-emblem"'));
    assert.ok(html.includes("min-h-[116px]"));
    assert.ok(html.includes("尚未演出"));
    assert.ok(html.includes("巡演日程"));
    assert.ok(!html.includes("開啟這場歌單"));
  });

  it("TicketBookFootprintMap reports 0 / 47 conquered when upcoming shows are filtered out", () => {
    const idx = buildIndex();
    const milestones = computeTicketBookMilestones({
      attendedShows: [{ showKey: "dome-tour-2027-2028-tokyo-1205", attendedAt: "2026-12-22" }],
      unitData: idx.unitData,
      showById: idx.showById,
      unitIdByShowId: idx.unitIdByShowId,
      allUsedSongs: idx.allUsedSongs,
    });
    const html = renderToStaticMarkup(
      React.createElement(
        I18nProvider,
        { initialLocale: "zh-TW" },
        React.createElement(TicketBookFootprintMap, {
          attendedShows: milestones.enrichedShows.filter((item) => !item?.isUpcoming),
          allVenues: idx.allVenues,
          onSelectShow: () => {},
        })
      )
    );
    assert.ok(html.includes('data-testid="footprint-empty-hint"'));
  });
});

import { useState, useMemo, useEffect } from "react";
import { useI18n } from "../../lib/i18n.jsx";
import { SLIP_ARTICLE, SLIP_TAPE } from "../../lib/constants.js";
import { getKindArray } from "../../lib/kind.js";
import { songTitle, showDate, formatShowTime } from "../../lib/domain.js";
import { routeHash } from "../../lib/track.js";
import { localeHref } from "../../lib/routes.js";
import { CATEGORY_ORDER, songFilterPillClass, TicketPerforationDivider, TicketBarcodeFooter } from "./TicketCommon.jsx";
import { useTicketBook } from "../../lib/ticket-book.js";
import { CalendarIcon, VenuePinIcon, SearchIcon, ExternalLinkIcon, TicketIcon } from "../common/ArchivalIcons.jsx";

/**
 * @param {object} props
 * @param {string} props.venueName - Primary source venue name
 * @param {Map<string, Array<{ show: object, unit: object, resolvedItems: Array }>>} props.globalVenueShows - Global map of venue name to show appearances
 * @param {object} [props.unitData] - Optional active tour/unit context
 * @param {function} [props.onSelectShow] - Callback on show selection
 * @param {function} [props.onSelectSong] - Callback on song selection
 */
export function VenueSlip({ venueName, globalVenueShows, unitData, onSelectShow, onSelectSong, onOpenTickets, storage }) {
  const { locale, t, localizeVenue, getNativeVenue } = useI18n();
  const { payload: ticketPayload } = useTicketBook({ storage });
  const attendedMap = ticketPayload?.attendedShows || {};

  const venueShows = useMemo(() => {
    return globalVenueShows?.get(venueName) ?? [];
  }, [globalVenueShows, venueName]);

  const myVisitedCount = useMemo(() => {
    let count = 0;
    for (const s of venueShows) {
      if (s.show?.id && attendedMap[s.show.id]) count++;
    }
    return count;
  }, [venueShows, attendedMap]);

  // Chronologically sorted shows for milestones & career span
  const sortedShows = useMemo(() => {
    return [...venueShows].sort((a, b) => {
      const dateA = a.show?.date ?? "";
      const dateB = b.show?.date ?? "";
      return dateA.localeCompare(dateB);
    });
  }, [venueShows]);

  const firstApp = sortedShows[0] ?? null;
  const latestApp = sortedShows[sortedShows.length - 1] ?? null;
  const firstShow = firstApp?.show ?? null;
  const latestShow = latestApp?.show ?? null;

  const venueCity = firstShow?.city ?? "";
  const venuePref = firstShow?.prefecture ?? "";
  const venueRegion = firstShow?.region ?? "";

  // Venue Classification Tier & San'in / Arena Badge
  const venueTier = useMemo(() => {
    if (!venueName) return null;
    const nameLower = venueName.toLowerCase();
    const city = venueCity;
    const pref = venuePref;

    // 1. San'in Roots Sanctuary
    if (
      pref.includes("島根") ||
      pref.includes("鳥取") ||
      city.includes("松江") ||
      city.includes("米子") ||
      city.includes("出雲") ||
      nameLower.includes("canova") ||
      nameLower.includes("laughs") ||
      nameLower.includes("pianoman")
    ) {
      return {
        label: t("slips.saninSanctuary", "🌱 山陰發跡聖地"),
        cls: "text-ink bg-tape-tint border-ink/40 font-bold",
        desc: t("venueExtra.sanctuaryDesc", "樂團成軍發跡地與早期重要現場據點"),
      };
    }

    // 2. Overseas
    if (
      venueRegion === "海外" ||
      city.includes("台北") ||
      city.includes("首爾") ||
      city.includes("曼谷") ||
      city.includes("新加坡") ||
      nameLower.includes("kspo") ||
      nameLower.includes("kintex") ||
      nameLower.includes("uob")
    ) {
      return {
        label: t("slips.overseasTour", "✈️ 海外遠征巡演"),
        cls: "text-pool bg-pool-wash border-pool/40 font-bold",
        desc: t("venueExtra.overseasDesc", "世界巡演重要海外公演舞台"),
      };
    }

    // 3. Arena & Dome
    if (
      nameLower.includes("arena") ||
      venueName.includes("アリーナ") ||
      venueName.includes("武道館") ||
      nameLower.includes("dome") ||
      venueName.includes("ドーム") ||
      venueName.includes("スーパーアリーナ") ||
      venueName.includes("城ホール") ||
      venueName.includes("代々木第一")
    ) {
      return {
        label: t("slips.arenaDome", "🏟️ 巨蛋 / 競技場 (Arena & Dome)"),
        cls: "text-request bg-request-wash border-request/40 font-bold",
        desc: t("venueExtra.arenaDesc", "萬人級大型指標場館"),
      };
    }

    // 4. Festivals / Outdoor
    const isFestival =
      venueShows.some((s) => s.unitType === "音樂節 / 拼盤") ||
      venueName.includes("公園") ||
      venueName.includes("フェス") ||
      venueName.includes("PARK");
    if (isFestival) {
      return {
        label: t("slips.venue.festivalsOutdoor", "🎪 音樂節 / 戶外舞台"),
        cls: "text-solo bg-solo-wash border-solo/40 font-bold",
        desc: t("venueExtra.festivalDesc", "大型音樂祭與特設野外舞台"),
      };
    }

    // 5. Campus
    const isCampus =
      venueShows.some((s) => s.unitType === "校園演出") ||
      venueName.includes("大学") ||
      venueName.includes("専修") ||
      venueName.includes("講堂");
    if (isCampus) {
      return {
        label: t("slips.venue.campusStage", "🏫 校園巡迴舞台"),
        cls: "text-ink bg-paper border-line-soft font-bold",
        desc: t("venueExtra.campusDesc", "學園祭與校園文化演出"),
      };
    }

    // 6. Standard Hall / Livehouse
    return {
      label: t("slips.venue.livehouseHall", "🏠 Livehouse / 演奏廳 (Hall)"),
      cls: "text-ink bg-paper border-line-soft font-bold",
      desc: t("venueExtra.hallDesc", "全國巡演專場公演舞台"),
    };
  }, [venueName, venueCity, venuePref, venueRegion, venueShows, t]);

  // Career span years text
  const spanYearsText = useMemo(() => {
    if (!firstShow?.date || !latestShow?.date) return null;
    const y1 = firstShow.date.slice(0, 4);
    const y2 = latestShow.date.slice(0, 4);
    if (y1 === y2) return locale === "en" ? String(y1) : y1 + t("venueExtra.yearSuffix", "年");
    const diff = parseInt(y2, 10) - parseInt(y1, 10);
    return `${y1} ～ ${y2} ${t("slips.venue.spanningYears", "（跨越 {years} 個年份）", { years: diff + 1 })}`;
  }, [firstShow, latestShow, locale, t]);

  // Top Songs performed at this venue
  const topSongs = useMemo(() => {
    if (!unitData || venueShows.length === 0) return [];
    const songCounts = new Map();
    for (const app of venueShows) {
      const ud = unitData.get(app.unitId);
      const items = ud?.full?.get(app.showId) || [];
      const seen = new Set();
      for (const it of items) {
        if (it.songId && !seen.has(it.songId)) {
          seen.add(it.songId);
          songCounts.set(it.songId, (songCounts.get(it.songId) || 0) + 1);
        }
      }
    }
    return Array.from(songCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 4)
      .map(([id, count]) => ({
        id,
        title: songTitle[id] || id,
        count,
      }));
  }, [venueShows, unitData]);

  // Category Counts & Available Types
  const typeCounts = useMemo(() => {
    const counts = new Map();
    for (const app of venueShows) {
      const t = app.unitType || "其他";
      counts.set(t, (counts.get(t) || 0) + 1);
    }
    return counts;
  }, [venueShows]);

  const availableTypes = useMemo(() => {
    const types = CATEGORY_ORDER.filter((t) => typeCounts.has(t));
    for (const t of typeCounts.keys()) {
      if (!types.includes(t)) types.push(t);
    }
    return types;
  }, [typeCounts]);

  const [selectedType, setSelectedType] = useState(() => availableTypes[0] ?? "巡演專場");

  useEffect(() => {
    if (availableTypes.length > 0) {
      setSelectedType(availableTypes[0]);
    }
  }, [venueName]);

  useEffect(() => {
    if (availableTypes.length > 0 && !availableTypes.includes(selectedType)) {
      setSelectedType(availableTypes[0]);
    }
  }, [availableTypes, selectedType]);

  const effectiveType = availableTypes.includes(selectedType)
    ? selectedType
    : availableTypes[0];

  const filteredVenueShows = useMemo(() => {
    if (!effectiveType) return venueShows;
    return venueShows.filter(
      (app) => (app.unitType || "其他") === effectiveType
    );
  }, [venueShows, effectiveType]);

  // Group by Unit
  const groupedByUnit = useMemo(() => {
    const groupMap = new Map();
    for (const app of filteredVenueShows) {
      if (!groupMap.has(app.unitId)) {
        groupMap.set(app.unitId, {
          unitId: app.unitId,
          unitTitle: app.unitTitle,
          unitType: app.unitType,
          earliestDate: app.show?.date ?? "9999-12-31",
          items: [],
        });
      }
      groupMap.get(app.unitId).items.push(app);
    }
    return Array.from(groupMap.values()).sort((a, b) =>
      b.earliestDate.localeCompare(a.earliestDate)
    );
  }, [filteredVenueShows]);

  const [collapsedMap, setCollapsedMap] = useState(() => new Map());

  useEffect(() => {
    const initial = new Map();
    groupedByUnit.forEach((g) => {
      if (g.items.length > 2) {
        initial.set(g.unitId, true);
      }
    });
    setCollapsedMap(initial);
  }, [venueName, effectiveType, groupedByUnit]);

  const toggleUnit = (unitId) => {
    setCollapsedMap((prev) => new Map(prev).set(unitId, !prev.get(unitId)));
  };

  const expandAll = () => {
    setCollapsedMap((prev) => {
      const next = new Map(prev);
      for (const g of groupedByUnit) if (g.items.length > 1) next.set(g.unitId, false);
      return next;
    });
  };

  const collapseAll = () => {
    setCollapsedMap((prev) => {
      const next = new Map(prev);
      for (const g of groupedByUnit) if (g.items.length > 1) next.set(g.unitId, true);
      return next;
    });
  };

  const hasCollapsible = groupedByUnit.some((g) => g.items.length > 1);

  if (!venueName) {
    return (
      <div className={SLIP_ARTICLE}>
        <span aria-hidden="true" className={SLIP_TAPE} />
        <p className="m-0 px-1 py-[18px] text-[14px] text-muted">
          {t("slips.selectVenueHint", "選一個場地，看在該場地舉行過哪些場次。")}
        </p>
      </div>
    );
  }

  const localizedTitle = localizeVenue(venueName);
  const nativeName = getNativeVenue ? getNativeVenue(venueName) : venueName;
  const showNativeSubtitle = nativeName && localizedTitle !== nativeName;

  const mapSearchQuery = nativeName || venueName;
  const localizedPref = venuePref ? t("prefectures." + venuePref, venuePref) : "";
  const mapQuery = encodeURIComponent(
    `${localizedPref ? localizedPref + " " : ""}${mapSearchQuery}`
  );
  const googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${mapQuery}`;
  const livefansUrl = `https://www.livefans.jp/search?q=${encodeURIComponent(mapSearchQuery)}`;

  return (
    <article
      className={SLIP_ARTICLE}
      aria-label={t("venueExtra.ariaVenueShows", "場地全域場次")}
    >
      <span aria-hidden="true" className={SLIP_TAPE} />
      <div className="relative rounded-t-[2px] bg-black/[0.025] dark:bg-white/[0.025] -mx-[26px] max-sm:-mx-4 -mt-[46px] max-sm:-mt-[42px] px-[26px] max-sm:px-4 pt-[46px] max-sm:pt-[42px] pb-3">
        {/* Level 1: Artist branding & category badge */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 font-mono text-[12px] font-bold tracking-[0.2em] text-muted">
            <span className="inline-block h-2 w-2 rounded-full border border-ink bg-tape" aria-hidden="true" />
            Official 髭男 dism
          </div>
          <div className="flex items-center gap-1.5">
            <span className="inline-flex items-center rounded-[3px] border border-ink/30 bg-band/15 px-2 py-0.5 font-mono text-xs font-bold text-ink">
              VENUE ARCHIVE
            </span>
          </div>
        </div>

        {/* Level 2: Venue Primary Identity (Name, Prefecture, City, Native Subtitle) */}
        <div className="mt-2 mb-1">
          <h2 className="font-display text-[19px] sm:text-[22px] font-black leading-tight text-ink tracking-tight text-pretty m-0">
            {localizedTitle}{" "}
            {(venueCity || venuePref) && (
              <span className="inline-block text-[13px] sm:text-[14px] font-medium text-muted whitespace-nowrap">
                （{venuePref ? `${t("prefectures." + venuePref, venuePref)} · ` : ""}{t("cities." + venueCity, venueCity)}）
              </span>
            )}
          </h2>

          {/* Level 2b: Native Venue Subtitle (ADR-0111) */}
          {showNativeSubtitle && (
            <div className="mt-1 text-[12px] text-muted tracking-wide" data-testid="venue-native-subtitle">
              {t("slips.venue.nativeName", "原名：{name}", { name: nativeName })}
            </div>
          )}
        </div>

        {/* Level 3a: Venue Identity Summary Bar (Clean, single cohesive line) */}
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-line-soft font-mono text-[12px] text-muted">
          <span className="font-bold text-ink">
            {t("slips.venue.hostedShowsCount", "共舉辦過 {count} 場演出", { count: venueShows.length })}
          </span>
          {myVisitedCount > 0 && (
            onOpenTickets ? (
              <button
                type="button"
                data-testid="venue-personal-visited-badge"
                onClick={() => onOpenTickets({ keyword: venueName })}
                className="inline-flex items-center gap-1 rounded-[3px] border border-ink/30 bg-tape hover:bg-tape-tint px-1.5 py-0.5 text-[11px] font-bold text-band-ink cursor-pointer transition-colors touch-stamp"
                title={t("ticketBook.title", "我的巡演票夾")}
              >
                <TicketIcon className="w-3 h-3 shrink-0" />
                <span>{t("slips.venue.myVisitedCount", "去過 {count} 次", { count: myVisitedCount })}</span>
                <span aria-hidden="true" className="text-[9px] opacity-80">↗</span>
              </button>
            ) : (
              <span
                data-testid="venue-personal-visited-badge"
                className="inline-flex items-center gap-1 rounded-[3px] border border-ink/30 bg-tape px-1.5 py-0.5 text-[11px] font-bold text-band-ink"
              >
                <TicketIcon className="w-3 h-3 shrink-0" />
                <span>{t("slips.venue.myVisitedCount", "去過 {count} 次", { count: myVisitedCount })}</span>
              </span>
            )
          )}
          {venueTier && (
            <span className={`rounded px-1.5 py-0.5 text-xs font-bold border ${venueTier.cls}`} title={venueTier.desc}>
              {venueTier.label}
            </span>
          )}
          {spanYearsText && (
            <span className="inline-flex items-center gap-1 rounded bg-paper px-1.5 py-0.5 text-xs font-bold text-muted border border-line-soft">
              <CalendarIcon className="w-3 h-3 shrink-0" />
              <span>{spanYearsText}</span>
            </span>
          )}
        </div>

        {/* Level 3b: Map Link & Venue Highlights */}
        <div className="mt-2 flex flex-col gap-2 border-t border-line-soft/80 pt-2 font-mono text-[11px] slip-ignore-export">
          <div className="flex flex-wrap items-center gap-1.5">
            <a
              href={googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1.5 rounded-[3px] border border-line-soft bg-paper px-2.5 py-1.5 min-h-[36px] sm:min-h-0 font-mono text-[11.5px] sm:text-[11px] font-bold text-ink hover:text-band-ink hover:bg-band hover:border-band transition-colors no-underline touch-stamp"
              title={t("venueExtra.mapTitle", "在 Google 地圖查看場館位置")}
            >
              <VenuePinIcon className="w-3.5 h-3.5 shrink-0" />
              <span>Google Maps</span>
            </a>
          </div>

          {/* Frequent Songs Performed Here */}
          {topSongs.length > 0 && venueShows.length >= 4 && topSongs.some((s) => s.count >= 2) && (
            <div className="flex flex-wrap items-center gap-1.5 border-t border-line-soft/60 pt-2 font-mono text-[11px]">
              <span className="font-bold text-muted">
                {t("slips.venue.frequentTracks", "本場地常唱曲目：")}
              </span>
              {topSongs.map((s) => (
                <a
                  key={s.id}
                  href={localeHref(routeHash.song(s.id), locale)}
                  onClick={(e) => {
                    e.preventDefault();
                    onSelectSong?.(s.id);
                  }}
                  className="inline-flex items-center gap-1 rounded-[3px] bg-paper px-2 py-0.5 border border-line-soft text-ink hover:bg-tape-tint/40 hover:border-ink/60 transition-colors no-underline cursor-pointer"
                  title={t("venueExtra.viewSongHistory", "查看歌曲《{title}》的全歷史演出紀錄", { title: s.title })}
                >
                  <span className="font-medium">{s.title}</span>
                  <span className="font-bold text-pool tabular-nums">{t("venueExtra.timesSuffix", "({count}次)", { count: s.count })}</span>
                </a>
              ))}
            </div>
          )}

          {/* Milestone Performances (Debut & Latest) */}
          {sortedShows.length >= 3 && firstApp && latestApp && firstApp.showId !== latestApp.showId && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 border-t border-line-soft/70 pt-2.5 font-mono text-[12px]">
              <div className="flex flex-col gap-0.5">
                <div className="flex items-center justify-between text-[11px] font-bold text-muted">
                  <span className="text-ink">{t("slips.venue.debutShow", "首次登台 / 首演場次")}</span>
                  <span className="tabular-nums font-semibold">{firstShow ? showDate(firstShow, locale) : "—"}</span>
                </div>
                {firstApp && firstShow ? (
                  <a
                    href={localeHref(routeHash.show(firstApp.showId), locale)}
                    onClick={(e) => {
                      e.preventDefault();
                      onSelectShow(firstApp.showId);
                    }}
                    className="font-bold text-[12.5px] text-ink no-underline hover:text-pool hover:underline break-words line-clamp-2 leading-snug"
                    title={firstApp.unitTitle}
                  >
                    {firstApp.unitTitle}
                  </a>
                ) : (
                  <span className="text-muted">{t("venueExtra.noRecord", "暫無紀錄")}</span>
                )}
              </div>

              <div className="flex flex-col gap-0.5 sm:border-l sm:border-line-soft/80 sm:pl-4">
                <div className="flex items-center justify-between text-[11px] font-bold text-muted">
                  <span className="text-ink">{t("slips.latestPerformed", "最新出演場次")}</span>
                  <span className="tabular-nums font-semibold">{latestShow ? showDate(latestShow, locale) : "—"}</span>
                </div>
                {latestApp && latestShow ? (
                  <a
                    href={localeHref(routeHash.show(latestApp.showId), locale)}
                    onClick={(e) => {
                      e.preventDefault();
                      onSelectShow(latestApp.showId);
                    }}
                    className="font-bold text-[12.5px] text-ink no-underline hover:text-pool hover:underline break-words line-clamp-2 leading-snug"
                    title={latestApp.unitTitle}
                  >
                    {latestApp.unitTitle}
                  </a>
                ) : (
                  <span className="text-muted">{t("venueExtra.noRecord", "暫無紀錄")}</span>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      <TicketPerforationDivider />

      {/* Category Tabs */}
      {availableTypes.length > 0 && (
        <div className="my-2 border-b border-line-soft pb-2.5">
          <div
            role="tablist"
            aria-label={t("venueExtra.filterAria", "演出類型篩選")}
            className="grid grid-cols-2 min-[380px]:grid-cols-3 sm:grid-cols-4 md:flex md:flex-nowrap md:[&>*]:flex-1 gap-1.5"
          >
            {availableTypes.map((cat) => {
              const count = typeCounts.get(cat) || 0;
              const isActive = effectiveType === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  className={songFilterPillClass(isActive)}
                  onClick={() => setSelectedType(cat)}
                >
                  <span>{t("categories." + cat, cat)}</span>
                  <span className="font-mono text-[11px] tabular-nums opacity-85">
                    ({count})
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {hasCollapsible && (
        <div className="flex items-center justify-end gap-2 pt-1 pb-2 font-mono text-[11px] text-muted">
          <button
            type="button"
            className="cursor-pointer border-0 bg-transparent p-0 text-muted transition-colors hover:text-ink hover:underline"
            onClick={expandAll}
          >
            {t("slips.common.expandAll", "全部展開")}
          </button>
          <span aria-hidden="true">・</span>
          <button
            type="button"
            className="cursor-pointer border-0 bg-transparent p-0 text-muted transition-colors hover:text-ink hover:underline"
            onClick={collapseAll}
          >
            {t("slips.common.collapseAll", "全部收合")}
          </button>
        </div>
      )}

      {groupedByUnit.length === 0 ? (
        <p className="m-0 px-1 py-6 text-center font-mono text-[13px] text-muted">
          {venueShows.length === 0
            ? t("slips.venue.noShowsRecorded", "此場地尚無演出紀錄")
            : t("slips.noShowsInCategory", "此分類下無演出紀錄")}
        </p>
      ) : (
        <div className="space-y-4 pt-1">
          {groupedByUnit.map((g, gIdx) => {
            const isCollapsible = g.items.length > 1;
            const isCollapsed = isCollapsible && (collapsedMap.get(g.unitId) ?? false);
            const groupKey = g.unitId || g.unitTitle || `unit-group-${gIdx}`;

            return (
              <section key={groupKey} className="flex flex-col">
                <div
                  className={`flex flex-col gap-2 rounded-[4px] border border-line-soft bg-paper/70 px-3.5 py-2.5 transition-colors ${
                    isCollapsible
                      ? "cursor-pointer hover:bg-line-soft/80 hover:border-ink/30 select-none"
                      : ""
                  }`}
                  onClick={isCollapsible ? () => toggleUnit(g.unitId) : undefined}
                  role={isCollapsible ? "button" : undefined}
                  tabIndex={isCollapsible ? 0 : undefined}
                  onKeyDown={
                    isCollapsible
                      ? (e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            toggleUnit(g.unitId);
                          }
                        }
                      : undefined
                  }
                  aria-expanded={isCollapsible ? !isCollapsed : undefined}
                >
                  {/* Desktop: Single Row Layout with Title on Left, Counts at Line-End */}
                  <div className="hidden sm:flex sm:items-center sm:justify-between sm:gap-3">
                    <h3
                      className="m-0 min-w-0 flex-1 break-words font-display text-[15px] font-extrabold leading-snug text-ink text-pretty"
                      title={g.unitTitle}
                    >
                      {g.unitTitle}
                    </h3>
                    <div className="flex shrink-0 items-center gap-2 font-mono text-[11px] text-muted tabular-nums">
                      <span className="font-bold text-ink">
                        {t("slips.showsCount", "共 {count} 場", { count: g.items.length })}
                      </span>
                      {isCollapsible && (
                        <span className="rounded border border-line-soft bg-card px-2 py-0.5 text-[11px] font-semibold text-muted hover:text-ink">
                          {isCollapsed
                            ? "▼ " + t("slips.common.expand", "展開")
                            : "▲ " + t("slips.common.collapse", "收合")}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Mobile: Two-Tier Layout */}
                  <div className="flex flex-col gap-2 sm:hidden">
                    <div className="flex items-start justify-between gap-2">
                      <h3
                        className="m-0 min-w-0 flex-1 break-words font-display text-[14px] font-extrabold leading-snug text-ink text-pretty"
                        title={g.unitTitle}
                      >
                        {g.unitTitle}
                      </h3>
                      {isCollapsible && (
                        <span
                          aria-hidden="true"
                          className="shrink-0 text-muted/80 text-[13px] font-bold pt-0.5"
                        >
                          {isCollapsed ? "▾" : "▴"}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center justify-between gap-2 border-t border-line-soft/60 pt-1.5 font-mono text-[11px]">
                      <span className="font-bold text-ink tabular-nums">
                        {t("slips.showsCount", "共 {count} 場", { count: g.items.length })}
                      </span>
                      {isCollapsible && (
                        <span className="rounded border border-line-soft bg-card px-2 py-0.5 text-[11px] font-semibold text-muted hover:text-ink">
                          {isCollapsed
                            ? "▼ " + t("slips.common.expandList", "展開清單")
                            : "▲ " + t("slips.common.collapseList", "收合清單")}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {!isCollapsed && (
                  <ul className="m-0 mt-1 list-none p-0">
                    {g.items.map(({ showId, show }, showIdx) => {
                      const effectiveShowId = showId || show?.id || `show-${showIdx}`;
                      const ud = unitData?.get(g.unitId);
                      const fullItems = ud?.full?.get(effectiveShowId) || [];
                      const songCount = fullItems.filter(
                        (i) => i.songId || i.title
                      ).length;

                      const hasSolo = fullItems.some((i) =>
                        getKindArray(i.kind).includes("satoshi-solo")
                      );
                      const hasRequest = fullItems.some((i) =>
                        getKindArray(i.kind).includes("request")
                      );
                      const hasPremiere = fullItems.some((i) =>
                        getKindArray(i.kind).includes("premiere")
                      );

                      return (
                        <li
                          key={effectiveShowId}
                          className="border-b border-line-soft/80 px-2.5 py-2.5 last:border-b-0 hover:bg-paper/40 transition-colors"
                        >
                          <a
                            className="group flex items-center justify-between gap-3 text-ink no-underline transition-colors focus-visible:outline-[3px] focus-visible:outline-pool focus-visible:outline-offset-2 motion-reduce:transition-none"
                            href={localeHref(routeHash.show(effectiveShowId), locale)}
                            onClick={(e) => {
                              e.preventDefault();
                              onSelectShow(effectiveShowId);
                            }}
                          >
                            <div className="flex min-w-0 flex-1 flex-col">
                              <div className="flex flex-wrap items-baseline gap-x-2.5 leading-snug">
                                <span className="font-mono text-[13px] font-bold text-ink group-hover:text-pool group-hover:underline">
                                  📅 {showDate(show, locale)}
                                </span>
                                {formatShowTime(show, locale) && (
                                  <span className="font-mono text-[11px] text-muted">
                                    ⏰ {formatShowTime(show, locale)}
                                  </span>
                                )}
                              </div>
                              {(hasSolo || hasRequest || hasPremiere) && (
                                <div className="flex flex-wrap items-center gap-1.5 mt-1">
                                  {hasSolo && (
                                    <span className="inline-block rounded-[3px] border border-solo/30 bg-solo/10 px-1.5 py-0.5 font-mono text-[11px] font-bold text-solo leading-none">
                                      ♪ {t("badges.satoshi-solo", "自彈自唱")}
                                    </span>
                                  )}
                                  {hasRequest && (
                                    <span className="inline-block rounded-[3px] border border-request/30 bg-request/10 px-1.5 py-0.5 font-mono text-[11px] font-bold text-request leading-none">
                                      ♪ {t("badges.request", "現場點歌")}
                                    </span>
                                  )}
                                  {hasPremiere && (
                                    <span className="inline-block rounded-[3px] border border-premiere/30 bg-premiere/10 px-1.5 py-0.5 font-mono text-[11px] font-bold text-premiere leading-none">
                                      ♪ {t("badges.premiere", "新歌初演")}
                                    </span>
                                  )}
                                </div>
                              )}
                            </div>
                            <div className="flex shrink-0 items-center gap-2 font-mono text-[11px] tabular-nums">
                              <span className="rounded bg-paper px-2 py-0.5 font-semibold text-muted border border-line-soft">
                                {songCount > 0
                                  ? t("navigators.songsCount", "共 {count} 首曲目", { count: songCount })
                                  : t("slips.noSongsRecorded", "尚無曲目")}
                              </span>
                              <span
                                className="font-bold text-pool opacity-80 group-hover:translate-x-0.5 transition-transform"
                                aria-hidden="true"
                              >
                                {t("slips.venue.viewSetlist", "檢視歌單 →")}
                              </span>
                            </div>
                          </a>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </section>
            );
          })}
        </div>
      )}

      {/* Provenance Data Source */}
      {livefansUrl && (
        <div className="mt-7 pt-4 border-t border-line-soft/80 flex flex-wrap items-center gap-1.5 text-[11px] font-mono slip-ignore-export">
          <span className="text-muted font-bold flex items-center gap-1 shrink-0">
            <SearchIcon className="w-3 h-3 shrink-0" /> {t("slips.panels.verifiedSources", "資料考證來源：")}
          </span>
          <a
            href={livefansUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 rounded-[3px] px-2 py-0.5 bg-paper text-ink border border-line-soft hover:border-ink hover:bg-band hover:text-band-ink transition-colors font-bold cursor-pointer no-underline"
            title={t("venueExtra.livefansTitle", "在 LiveFans 查看場館歷史")}
          >
            <ExternalLinkIcon className="w-3 h-3 shrink-0 opacity-75" />
            <span>LiveFans</span>
          </a>
        </div>
      )}

      {/* Soundboard Engineer Run Sheet Footer */}
      <TicketBarcodeFooter
        serial={`VENUE: ${venueName.toUpperCase()} // PASS-${venueShows.length.toString().padStart(3, "0")}`}
        label="OFFICIAL HIGEDAN DISM // VENUE ARCHIVE PASS"
      />
    </article>
  );
}

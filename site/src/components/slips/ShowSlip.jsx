import { useState, useMemo, useRef } from "react";
import { MemorialCardModal } from "../MemorialCardModal.jsx";
import { KIND_TAB, SETLIST_ITEM, CUE_NO, TRACK_NOTE, SLIP_ARTICLE, SLIP_TAPE } from "../../lib/constants.js";
import { getKindArray, primaryKind, kindTabs, slipClassFor, cueColorFor, songWeightFor, tabColorFor } from "../../lib/kind.js";
import { songTitle, songUnreleased, showDate, formatShowTime, formatShowPlace, formatShowVenueCity, getUnitTypeLabel, isUpcomingShow, isOngoingTour } from "../../lib/domain.js";
import { SpoilerGuardCard, UpcomingNoticeCard } from "./SpoilerGuardCard.jsx";
import { trackRoute } from "../../lib/track.js";
import { assignCues } from "../../lib/resolve.js";
import { getSourceLabel, TicketPerforationDivider, TicketBarcodeFooter } from "./TicketCommon.jsx";
import { ShowMetadataBox } from "./ShowMetadataBox.jsx";
import { SetlistQuestCard } from "./SetlistQuestCard.jsx";
import { LeadDropModal } from "./LeadDropModal.jsx";
import { useI18n } from "../../lib/i18n.jsx";
import { useTicketBookAttendance } from "../../lib/ticket-book.js";
import { SongMediaStage } from "./SongMediaStage.jsx";
import { extractConcertMedia } from "../../lib/song-media.js";
import liveReleasesData from "../../data/live-releases.json";
import { buildLiveReleaseIndex } from "../../lib/live-releases.js";
import { LiveReleaseSection } from "./LiveReleaseSection.jsx";
import { SongJacketHoverCard } from "./SongJacketHoverCard.jsx";
import {
  CameraIcon,
  TicketIcon,
  CopyIcon,
  CheckIcon,
  DiscIcon,
  SearchIcon,
  ExternalLinkIcon,
  FilmIcon,
} from "../common/ArchivalIcons.jsx";

const liveReleasesIndex = buildLiveReleaseIndex(liveReleasesData);

export function ShowSlip({
  ud,
  showId,
  onSelectSong,
  onSelectShow,
  onSelectVenue,
  storage,
}) {
  const { t, locale } = useI18n();
  if (!ud) return null;
  const s = ud.unit.shows.find((x) => x.id === showId);
  if (!s) return null;

  const { attended, toggle: toggleAttendance } = useTicketBookAttendance(showId, s, { storage });
  const [copyState, setCopyState] = useState("idle"); // "idle" | "copied" | "error"
  const [showMemorialModal, setShowMemorialModal] = useState(false);
  const [leadQuestModal, setLeadQuestModal] = useState(null);
  const [showDigestStage, setShowDigestStage] = useState(false);
  const [revealedShowIds, setRevealedShowIds] = useState(() => ({}));
  const slipRef = useRef(null);

  const digestMedia = useMemo(() => {
    return extractConcertMedia(s.media ? s : ud.unit);
  }, [s, ud.unit]);
  const hasDigest = !!digestMedia;
  const showReleases = useMemo(() => liveReleasesIndex.getReleasesForShow(showId), [showId]);

  const showList = ud.unit.shows || [];
  const currentIdx = showList.findIndex((x) => x.id === showId);
  const prevShow = currentIdx > 0 ? showList[currentIdx - 1] : null;
  const nextShow =
    currentIdx >= 0 && currentIdx < showList.length - 1
      ? showList[currentIdx + 1]
      : null;

  const items = ud.full.get(showId) || [];
  const isUpcoming = isUpcomingShow(s, undefined, ud.unit);
  const spoilerActive = isOngoingTour(ud.unit) && items.length > 0;
  const isSpoilerRevealed = Boolean(revealedShowIds[showId]);
  const toggleSpoilerReveal = () =>
    setRevealedShowIds((prev) => ({ ...prev, [showId]: !prev[showId] }));
  const rawMain = [];
  const rawEnc = [];
  for (const i of items) (i.encore ? rawEnc : rawMain).push(i);
  const main = assignCues(rawMain, "M");
  const enc = assignCues(rawEnc, "EN");

  const mainCount = main.filter((p) => p.cue !== null).length;
  const encCount = enc.filter((p) => p.cue !== null).length;
  const songCount = mainCount + encCount;

  const displayTitle = ud.unit.type === "電視演出" && s.title ? s.title : ud.unit.title;

  const handleCopySetlist = () => {
    const lines = [];
    lines.push(`Official 髭男 dism - ${displayTitle}`);
    lines.push(
      locale === "en"
        ? `📅 Date: ${showDate(s, locale)}`
        : locale === "ja"
        ? `📅 日程：${showDate(s, locale)}`
        : locale === "ko"
        ? `📅 일시: ${showDate(s, locale)}`
        : `📅 日期：${showDate(s, locale)}`
    );
    const venueText = formatShowVenueCity(s, t, locale);
    lines.push(
      locale === "en"
        ? `📍 Venue: ${venueText}`
        : locale === "ja"
        ? `📍 会場：${venueText}`
        : locale === "ko"
        ? `📍 공연장: ${venueText}`
        : `📍 場地：${venueText}`
    );
    const timeStr = formatShowTime(s, locale);
    if (timeStr) {
      lines.push(
        locale === "en"
          ? `⏰ Time: ${timeStr}`
          : locale === "ja"
          ? `⏰ 時間：${timeStr}`
          : locale === "ko"
          ? `⏰ 시간: ${timeStr}`
          : `⏰ 時間：${timeStr}`
      );
    }
    lines.push("");
    lines.push(
      locale === "en"
        ? "【MAIN SET】"
        : locale === "ja"
        ? "【本編】"
        : locale === "ko"
        ? "【본편】"
        : "【本篇】"
    );
    main.forEach((p) => {
      const it = p.item;
      const t = it.title ?? songTitle[it.songId] ?? it.note ?? "";
      const noteStr = it.note && it.songId ? ` (${it.note})` : "";
      lines.push(`${p.cue} ${t}${noteStr}`);
    });
    if (enc.length > 0) {
      lines.push("");
      lines.push(
        locale === "en"
          ? "【ENCORE】"
          : locale === "ja"
          ? "【アンコール】"
          : locale === "ko"
          ? "【앙코르】"
          : "【安可】"
      );
      enc.forEach((p) => {
        const it = p.item;
        const t = it.title ?? songTitle[it.songId] ?? it.note ?? "";
        const noteStr = it.note && it.songId ? ` (${it.note})` : "";
        lines.push(`${p.cue} ${t}${noteStr}`);
      });
    }
    lines.push("");
    lines.push(
      locale === "en"
        ? "#OfficialHigedanDism #Higedan #Setlist #LiveArchive"
        : locale === "ko"
        ? "#Official히게단dism #히게단 #셋리스트"
        : "#Official髭男dism #ヒゲダン #セットリスト"
    );

    if (navigator?.clipboard?.writeText) {
      navigator.clipboard.writeText(lines.join("\n")).then(() => {
        setCopyState("copied");
        setTimeout(() => setCopyState("idle"), 2200);
      }).catch(() => {
        setCopyState("error");
        setTimeout(() => setCopyState("idle"), 2600);
      });
    } else {
      setCopyState("error");
      setTimeout(() => setCopyState("idle"), 2600);
    }
  };

  const unrel = (i) => songUnreleased.has(i.songId);
  const primaryOf = (i) => primaryKind(getKindArray(i.kind), unrel(i));

  const cueColor = (i) => {
    if (!i.songId && (i.title?.includes("未詳") || i.title?.includes("不明"))) {
      return "text-muted/60 font-normal";
    }
    return cueColorFor(primaryOf(i));
  };

  const songWeight = (i) => songWeightFor(primaryOf(i));

  const cardClass = (i) => slipClassFor(primaryOf(i));

  const cardTabs = (i) => kindTabs(getKindArray(i.kind), unrel(i));

  const runKey = (i) => {
    if (!i.songId) return null;
    const prim = primaryOf(i);
    if (!prim) return null;
    const tabs = cardTabs(i);
    return `${prim}::${tabs.join(",")}`;
  };

  const groupRuns = (list) => {
    const runs = [];
    for (const p of list) {
      const key = runKey(p.item);
      const last = runs[runs.length - 1];
      if (key && last && last.key === key) last.items.push(p);
      else runs.push({ key, items: [p] });
    }
    return runs;
  };

  const renderRun = (g, prefix) => {
    const first = g.items[0].item;
    if (first.type === "interlude" || (!first.songId && !first.title)) {
      return (
        <li
          key={prefix}
          className={`${SETLIST_ITEM} py-2 px-0.5 sm:px-2 hover:bg-black/[0.02] dark:hover:bg-white/[0.02] transition-colors text-[12px] text-muted [&_.cue-no]:text-line`}
        >
          <span className="cue-no min-w-[24px] sm:min-w-[36px] text-right font-mono text-[12px] text-line">
            —
          </span>
          <span>{first.note || first.title || ""}</span>
        </li>
      );
    }
    const multi = g.key && g.items.length > 1;
    const slipClass = cardClass(first);
    const tabs = cardTabs(first);
    const songLine = (it) => {
      const title = it.title ?? songTitle[it.songId];
      if (!it.songId) {
        const isUnknown = title?.includes("未詳") || title?.includes("不明");
        return (
          <span className={isUnknown ? "font-normal italic text-muted" : "font-medium text-ink"}>
            {title}
          </span>
        );
      }
      const link = trackRoute(it, songWeight(it), locale);
      return (
        <SongJacketHoverCard
          songId={it.songId}
          title={title}
          href={link.hash}
          className={link.cls}
          onClick={(e) => {
            e.preventDefault();
            onSelectSong(it.songId);
          }}
        />
      );
    };
    const tabBar =
      tabs.length > 0 ? (
        <span className="absolute left-[14px] top-[-11px] z-[1] flex gap-[6px]">
          {tabs.map((k) => (
            <span
              key={k}
              className={`px-2 py-0.5 font-mono text-[11px] font-semibold leading-[1.4] tracking-[0.16em] text-white ${tabColorFor(
                k
              )}`}
            >
              {t(`badges.${k}`, KIND_TAB[k])}
            </span>
          ))}
        </span>
      ) : null;
    if (multi) {
      return (
        <li key={prefix} className={`${SETLIST_ITEM} ${slipClass} py-2.5 sm:py-2 px-0.5 sm:px-2 hover:bg-black/[0.02] dark:hover:bg-white/[0.02] transition-colors`}>
          {tabBar}
          <span className="flex min-w-0 flex-1 flex-col gap-[6px]">
            {g.items.map((p) => (
              <span
                key={p.item.order}
                className="flex min-w-0 items-baseline gap-3"
              >
                <span className={`${CUE_NO} ${cueColor(p.item)}`}>{p.cue}</span>
                <span>
                  {songLine(p.item)}
                  {p.item.note && (
                    <span className={TRACK_NOTE}> {p.item.note}</span>
                  )}
                </span>
              </span>
            ))}
          </span>
        </li>
      );
    }
    return (
      <li key={prefix} className={`${SETLIST_ITEM} ${slipClass} py-2.5 sm:py-2 px-0.5 sm:px-2 hover:bg-black/[0.02] dark:hover:bg-white/[0.02] transition-colors`}>
        {tabBar}
        <span className={`${CUE_NO} ${cueColor(first)}`}>{g.items[0].cue}</span>
        <span>
          {songLine(first)}
          {first.note && <span className={TRACK_NOTE}> {first.note}</span>}
        </span>
      </li>
    );
  };

  return (
    <article
      ref={slipRef}
      className={SLIP_ARTICLE}
      aria-label={t("showExtra.setlistAria", "場次曲目清單")}
    >
      <span aria-hidden="true" className={SLIP_TAPE} />
      <div className="relative rounded-t-[2px] bg-black/[0.025] dark:bg-white/[0.025] -mx-[26px] max-sm:-mx-4 -mt-[46px] max-sm:-mt-[42px] px-[26px] max-sm:px-4 pt-[46px] max-sm:pt-[42px] pb-3">

        {/* Monogram Stage Run Sheet Subtitle */}
        <div className="font-mono text-[10px] tracking-[0.22em] font-extrabold uppercase text-muted/70 pb-1.5 flex items-center justify-between">
          <span>{t("slips.stageSetlistRunSheet", "OFFICIAL HIGEDAN DISM // STAGE SETLIST RUN SHEET")}</span>
          {ud.unit.isTour && showList.length > 0 && (
            <span className="text-band font-bold">
              {locale === "en"
                ? `TOUR SHOW ${currentIdx + 1} / ${showList.length}`
                : locale === "ja"
                ? `第 ${currentIdx + 1} / ${showList.length} 公演`
                : locale === "ko"
                ? `제 ${currentIdx + 1} / ${showList.length} 회`
                : `第 ${currentIdx + 1} / ${showList.length} 場`}
            </span>
          )}
        </div>

        {/* Level 1: Artist branding & category badge */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 font-mono text-[12px] font-bold tracking-[0.2em] text-muted">
            <span className="inline-block h-2 w-2 rounded-full border border-ink bg-tape" aria-hidden="true" />
            Official 髭男 dism
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {ud.unit.officialUrl && (
              <a
                href={ud.unit.officialUrl}
                target="_blank"
                rel="noopener noreferrer"
                data-testid="official-tour-site-link"
                className="inline-flex items-center gap-1 rounded-[3px] border border-ink/30 bg-card hover:bg-band hover:text-band-ink hover:border-ink px-2 py-0.5 font-mono text-xs font-bold text-ink no-underline transition-colors touch-stamp"
              >
                <span>{t("slips.officialTourSite", "官方特設頁")}</span>
                <span aria-hidden="true">↗</span>
              </a>
            )}
            {showReleases.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  const el = document.getElementById("show-releases");
                  if (el) el.scrollIntoView({ behavior: "smooth" });
                }}
                className="inline-flex items-center gap-1 rounded-[3px] border border-ink/20 bg-paper hover:bg-tape-tint/50 hover:border-ink/50 px-2 py-0.5 font-mono text-xs font-medium text-ink transition-colors cursor-pointer select-none touch-stamp"
                title={t("view_releases_title", "檢視本場官方映像化與發行載體")}
              >
                <DiscIcon className="w-3.5 h-3.5 shrink-0" />
                <span>{t("official_release_badge", "官方映像化")}</span>
              </button>
            )}
            <span className="inline-flex items-center rounded-[3px] border border-ink/30 bg-band/15 px-2 py-0.5 font-mono text-xs font-bold text-ink">
              {t(`categories.${ud.unit.type}`, ud.unit.type)}
            </span>
          </div>
        </div>

        {/* Level 2: Tour / Event Name Headline */}
        <h2 className="mt-2 mb-2.5 font-display text-[20px] font-black leading-tight text-ink tracking-tight text-pretty">
          {displayTitle}
        </h2>
        {/* Level 3: Specific Show Details Ticket Stub Box (Clean & Focused) */}
        <ShowMetadataBox
          s={s}
          unitType={getUnitTypeLabel(ud.unit)}
          unitTitle={displayTitle}
          songCount={songCount}
          mainCount={mainCount}
          encCount={encCount}
          onSelectVenue={onSelectVenue}
          showList={showList}
          currentIdx={currentIdx}
          prevShow={prevShow}
          nextShow={nextShow}
          onSelectShow={onSelectShow}
          onOpenLeadModal={(type) => setLeadQuestModal({ questType: type || "time" })}
        />

        {/* Level 4: Action Toolbar (Two-Tier Clean Split: Primary Actions & Sources + Analysis Reel) */}
        <div className="mt-2.5 flex flex-col gap-2 border-t border-line-soft/80 pt-2.5 slip-ignore-export">
          {/* Concert Media Digest Stage */}
          {hasDigest && showDigestStage && (
            <SongMediaStage
              mediaOverride={digestMedia}
              titleOverride={s.title || ud.unit.title}
              onClose={() => setShowDigestStage(false)}
              autoMountOnOpen={true}
            />
          )}

          {/* Row 1: Primary Export Actions & Collapsible Tools Toggle */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            {/* Primary Action Buttons: 2-column Grid on Mobile, Flex on Desktop */}
            <div className="grid grid-cols-2 gap-1.5 sm:flex sm:flex-wrap sm:items-center">
              {!isUpcoming && (
              <button
                type="button"
                data-testid="generate-memorial-card-btn"
                onClick={() => setShowMemorialModal(true)}
                className="inline-flex items-center justify-center gap-1.5 rounded-[3px] bg-band px-3 py-1.5 min-h-[36px] sm:min-h-0 text-[11px] font-mono font-bold text-band-ink border border-ink/40 shadow-xs hover:brightness-105 transition-colors cursor-pointer select-none touch-stamp"
                title={t("showExtra.previewMemorialTitle", "預覽並自訂儲存本場巡演歌單紀念小卡")}
              >
                <CameraIcon className="w-3.5 h-3.5 shrink-0" />
                <span className="hidden sm:inline">{t("slips.generateMemorialCard", "產生紀念小卡")}</span>
                <span className="sm:hidden">{t("slips.memorialCardShort", "紀念小卡")}</span>
              </button>
              )}

              <button
                type="button"
                data-testid="ticket-book-toggle-btn"
                data-attended={attended ? "true" : "false"}
                aria-pressed={attended}
                onClick={toggleAttendance}
                className={`inline-flex items-center justify-center gap-1.5 rounded-[3px] px-3 py-1.5 min-h-[36px] sm:min-h-0 text-[11px] font-bold transition-colors cursor-pointer select-none border touch-stamp ${
                  attended
                    ? "bg-tape text-band-ink border-ink font-extrabold shadow-xs hover:brightness-95"
                    : "bg-paper text-ink border-line-soft hover:bg-tape-tint/50 hover:border-ink/60"
                }`}
                title={
                  attended
                    ? t("ticketBook.attendedTitle", "已記錄參加，點擊可取消打卡")
                    : t("ticketBook.checkinTitle", "記錄我參加過這場演出（登錄至巡演票夾）")
                }
              >
                {attended ? (
                  <CheckIcon className="w-3.5 h-3.5 shrink-0" />
                ) : (
                  <TicketIcon className="w-3.5 h-3.5 shrink-0" />
                )}
                <span>
                  {attended
                    ? t("ticketBook.attended", "已參加")
                    : t("ticketBook.markAttended", "我參加過")}
                </span>
              </button>

              {items.length > 0 && (
              <>
              <button
                type="button"
                onClick={handleCopySetlist}
                className={`inline-flex items-center justify-center gap-1.5 rounded-[3px] px-3 py-1.5 min-h-[36px] sm:min-h-0 text-[11px] font-mono font-bold transition-colors cursor-pointer select-none border touch-stamp ${
                  hasDigest ? "" : "col-span-2 sm:col-span-1"
                } ${
                  copyState === "copied"
                    ? "bg-band text-band-ink border-band shadow-xs"
                    : copyState === "error"
                    ? "bg-request-wash text-request border-request"
                    : "bg-paper text-ink border-line-soft hover:bg-tape-tint/50 hover:border-ink/60"
                }`}
                title={t("showExtra.copyPlainTitle", "複製標準歌單純文字")}
              >
                {copyState === "copied" ? (
                  <CheckIcon className="w-3.5 h-3.5 shrink-0" />
                ) : (
                  <CopyIcon className="w-3.5 h-3.5 shrink-0" />
                )}
                <span>
                  {copyState === "copied"
                    ? t("slips.copied", "已複製")
                    : copyState === "error"
                    ? t("slips.copyFailed", "複製失敗")
                    : t("slips.copySetlist", "複製歌單")}
                </span>
              </button>
              <span className="sr-only" aria-live="polite">
                {copyState === "copied"
                  ? t("slips.copied", "已複製")
                  : copyState === "error"
                  ? t("slips.copyFailed", "複製失敗，請手動選取")
                  : ""}
              </span>
              </>
              )}

              {hasDigest && (
                <button
                  type="button"
                  data-testid="show-digest-btn"
                  onClick={() => setShowDigestStage((v) => !v)}
                  className={`inline-flex items-center justify-center gap-1.5 rounded-[3px] px-3 py-1.5 min-h-[36px] sm:min-h-0 text-[11px] font-mono font-bold transition-colors cursor-pointer select-none border touch-stamp ${
                    showDigestStage
                      ? "bg-band text-band-ink border-ink font-extrabold shadow-xs hover:brightness-105"
                      : "bg-paper text-ink border-line-soft hover:bg-tape-tint/50 hover:border-ink/60"
                  }`}
                  title={t("showExtra.watchDigestTitle", "欣賞官方演出精華影片")}
                >
                  <FilmIcon className="w-3.5 h-3.5 shrink-0" />
                  <span>{t("showExtra.watchDigest", "演出精華")}</span>
                </button>
              )}
            </div>
          </div>
      </div>
    </div>

    <TicketPerforationDivider />

      {items.length === 0 ? (
        isUpcoming ? (
          <UpcomingNoticeCard scope="show" t={t} />
        ) : (
          <SetlistQuestCard
            show={s}
            unitTitle={displayTitle}
            onOpenLeadModal={(type) => setLeadQuestModal({ questType: type || "setlist" })}
          />
        )
      ) : spoilerActive && !isSpoilerRevealed ? (
        <SpoilerGuardCard
          scope="show"
          revealed={false}
          onToggle={toggleSpoilerReveal}
          t={t}
        />
      ) : (
        <div className="space-y-7 sm:space-y-8">
          {spoilerActive && isSpoilerRevealed && (
            <SpoilerGuardCard
              scope="show"
              revealed={true}
              onToggle={toggleSpoilerReveal}
              t={t}
            />
          )}
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs font-bold uppercase tracking-wider text-muted pb-2.5 mb-2 border-b border-line-soft">
              <span className="flex items-center gap-1.5 text-ink font-extrabold">
                <span className="text-band">◆</span> {t("slips.mainSetlist", "MAIN SETLIST // 本篇演奏曲目")}
              </span>
              <span className="tabular-nums text-xs font-mono shrink-0">{mainCount} SONGS</span>
            </div>
            <ol className="m-0 list-none p-0 divide-y divide-line-soft/60">
              {groupRuns(main).map((g, idx) => renderRun(g, `m-${idx}`))}
            </ol>
          </div>
          {enc.length > 0 && (
            <div className="rounded-[3px] px-2.5 py-3.5 sm:p-5 border border-line-soft bg-paper/50 space-y-3 mt-6">
              <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs font-extrabold uppercase tracking-wider text-band pb-2 border-b border-line-soft/70">
                <span className="flex items-center gap-1.5">
                  <span>◆</span> {t("slips.encore", "ENCORE // 安可曲目")}
                </span>
                <span className="tabular-nums text-xs text-muted font-mono shrink-0">{encCount} SONGS</span>
              </div>
              <ol className="m-0 list-none p-0 divide-y divide-line-soft/40">
                {groupRuns(enc).map((g, idx) => renderRun(g, `e-${idx}`))}
              </ol>
            </div>
          )}
          <details className="rounded-[3px] border border-line-soft bg-paper/40 px-3 py-2 text-[11px] font-mono text-muted">
            <summary className="cursor-pointer font-bold text-ink/80 select-none">
              {t("slips.legendTitle", "LEGEND // 曲序與色標說明")}
            </summary>
            <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1.5 leading-relaxed">
              <span><strong>M01</strong> {t("slips.legendMain", "本篇")} · <strong>EN1</strong> {t("slips.legendEncore", "安可")}</span>
              <span className="inline-flex items-center gap-1"><span className="inline-block w-2 h-2 bg-premiere" aria-hidden="true" /> {t("slips.legendPremiere", "新歌初披露")}</span>
              <span className="inline-flex items-center gap-1"><span className="inline-block w-2 h-2 bg-unreleased" aria-hidden="true" /> {t("slips.legendUnreleased", "未發行")}</span>
              <span className="inline-flex items-center gap-1"><span className="inline-block w-2 h-2 bg-solo" aria-hidden="true" /> {t("slips.legendSolo", "自彈自唱")}</span>
              <span className="inline-flex items-center gap-1"><span className="inline-block w-2 h-2 bg-request" aria-hidden="true" /> {t("slips.legendRequest", "現場點歌")}</span>
            </div>
          </details>
        </div>
      )}

      {/* Live Releases & Video Archive Mapping (ADR-0142) */}
      <LiveReleaseSection releases={showReleases} showId={showId} />

      {/* Bottom Show Navigation Footer */}
      {showList.length > 1 && (
        <div className="mt-7 pt-4 border-t border-line-soft grid grid-cols-1 sm:grid-cols-2 gap-2 font-mono text-[12px] slip-ignore-export">
          {prevShow ? (
            <button
              type="button"
              onClick={() => {
                onSelectShow(prevShow.id);
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              className="inline-flex min-h-[42px] sm:min-h-0 items-center justify-center sm:justify-start gap-1 rounded border border-line-soft bg-paper px-3 py-2 sm:py-1 text-ink hover:text-band-ink hover:bg-band hover:border-band active:bg-band active:text-band-ink transition-colors cursor-pointer truncate"
            >
              <span className="truncate">← {t("actions.prev", "上一場")}：{showDate(prevShow, locale)} {formatShowPlace(prevShow, t)}</span>
            </button>
          ) : <div className="hidden sm:block" />}
          {nextShow ? (
            <button
              type="button"
              onClick={() => {
                onSelectShow(nextShow.id);
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              className="inline-flex min-h-[42px] sm:min-h-0 items-center justify-center sm:justify-end gap-1 rounded border border-line-soft bg-paper px-3 py-2 sm:py-1 text-ink hover:text-band-ink hover:bg-band hover:border-band active:bg-band active:text-band-ink transition-colors cursor-pointer font-bold truncate"
            >
              <span className="truncate">{t("actions.next", "下一場")}：{showDate(nextShow, locale)} {formatShowPlace(nextShow, t)} →</span>
            </button>
          ) : null}
        </div>
      )}

      {/* Provenance Data Sources (Show-Level Verified Sources) */}
      <div className="mt-7 pt-4 border-t border-line-soft/80 flex flex-wrap items-center gap-1.5 text-[11px] font-mono slip-ignore-export">
        <span className="text-muted font-bold flex items-center gap-1 shrink-0">
          <SearchIcon className="w-3 h-3 shrink-0" /> {t("slips.panels.verifiedSources", "資料考證來源：")}
        </span>
        {s.sourceUrls && s.sourceUrls.length > 0 ? (
          s.sourceUrls.map((url, idx) => (
            <a
              key={idx}
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded-[3px] px-2 py-0.5 bg-paper text-ink border border-line-soft hover:border-ink hover:bg-band hover:text-band-ink transition-colors font-bold cursor-pointer"
              title={t("showExtra.sourceOpenTitle", `開啟一手來源：${url}`, { url })}
            >
              <ExternalLinkIcon className="w-3 h-3 shrink-0 opacity-75" />
              <span>{getSourceLabel(url, t)}</span>
            </a>
          ))
        ) : (
          <span className="inline-flex items-center gap-1 rounded-[3px] px-2 py-0.5 bg-paper text-muted border border-line-soft font-medium">
            {t("slips.panels.livefansVerified", "LiveFans 公開檔案庫查證")}
          </span>
        )}
      </div>

      {/* Soundboard Engineer Run Sheet Footer */}
      <TicketBarcodeFooter
        serial={`SN: HG-${(s.date || "").replace(/-/g, "")}-${showId.slice(-4).toUpperCase()}`}
        label="OFFICIAL HIGEDAN DISM // STAGE SETLIST RUN SHEET"
      />

      {/* Commemorative Setlist Card Preview Modal */}
      <MemorialCardModal
        isOpen={showMemorialModal}
        onClose={() => setShowMemorialModal(false)}
        show={s}
        unit={ud.unit}
        main={main}
        enc={enc}
        showIndex={currentIdx}
        totalShows={showList.length}
        storage={storage}
      />

      {/* Crowdsourced Lead Drop Modal */}
      {leadQuestModal && (
        <LeadDropModal
          isOpen={true}
          onClose={() => setLeadQuestModal(null)}
          show={s}
          unitTitle={displayTitle}
          questType={leadQuestModal.questType}
        />
      )}
    </article>
  );
}

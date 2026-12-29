import { useState, useMemo } from "react";
import { PaginationPills } from "./PaginationPills.jsx";
import { ALBUM_ORDER } from "../../lib/constants.js";
import { getSongAlbum } from "../../lib/domain.js";
import { compareSongsByReleaseOrder } from "../../lib/song-release.js";
import { trackKey } from "../../lib/track.js";
import { useI18n } from "../../lib/i18n.jsx";
import { SongCoverThumbnail } from "../slips/AlbumJacketCard.jsx";
import { DiscIcon, MusicNoteIcon, ChartBarsIcon } from "../common/ArchivalIcons.jsx";

export function SongNavigator({
  isDrawer = false,
  draftState,
  setDraftState,
  songSortMode = "album",
  setSongSortMode,
  selAlbum = ALBUM_ORDER[0],
  setSelAlbum,
  selSong,
  allUsedSongs = [],
  trackShows = new Map(),
  handleSelectSong,
}) {
  const { t } = useI18n();
  const [localQuery, setLocalQuery] = useState("");
  const [songPage, setSongPage] = useState(0);

  const curSortMode = isDrawer && draftState ? draftState.songSortMode : songSortMode;
  const curAlbum = isDrawer && draftState ? draftState.album : selAlbum;
  const curSongId = isDrawer && draftState ? draftState.songId : selSong;

  // Filter songs based on current album and search query
  // When searching by keyword, search across all albums so users never hit an unexpected empty album filter.
  const q = localQuery.trim().toLowerCase();
  const isSearching = q.length > 0;

  const displayedSongs = useMemo(() => {
    let list = allUsedSongs;

    if (!isSearching && curAlbum) {
      list = list.filter((s) => getSongAlbum(s) === curAlbum);
    }

    if (isSearching) {
      list = list.filter((s) => {
        const title = (s.title || "").toLowerCase();
        const id = (s.id || "").toLowerCase();
        return title.includes(q) || id.includes(q);
      });
    }

    // Sort order
    if (curSortMode === "count") {
      return [...list].sort((a, b) => {
        const cntA = trackShows.get(trackKey("song", a.id))?.length || 0;
        const cntB = trackShows.get(trackKey("song", b.id))?.length || 0;
        return cntB - cntA || String(a.title || a.id || "").localeCompare(String(b.title || b.id || ""));
      });
    }

    return [...list].sort((a, b) =>
      compareSongsByReleaseOrder(a, b, isSearching ? null : curAlbum)
    );
  }, [allUsedSongs, curAlbum, isSearching, q, curSortMode, trackShows]);

  const handleAlbumChange = (alb) => {
    if (isDrawer && setDraftState) {
      setDraftState((prev) => ({ ...prev, album: alb }));
    } else if (setSelAlbum) {
      setSelAlbum(alb);
    }
  };

  const handleSortChange = (mode) => {
    if (isDrawer && setDraftState) {
      setDraftState((prev) => ({ ...prev, songSortMode: mode }));
    } else if (setSongSortMode) {
      setSongSortMode(mode);
    }
  };

  const handleSongClick = (song) => {
    const songId = typeof song === "string" ? song : song.id;
    const songAlb = typeof song === "object" ? getSongAlbum(song) : null;
    if (isDrawer && setDraftState) {
      setDraftState((prev) => ({
        ...prev,
        songId,
        ...(songAlb ? { album: songAlb } : {}),
      }));
    } else {
      if (songAlb && setSelAlbum) setSelAlbum(songAlb);
      if (handleSelectSong) handleSelectSong(songId);
    }
  };

  return (
    <div
      className={`relative rounded-[3px] border-[1.5px] border-ink bg-card p-4 sm:p-5 shadow-sm space-y-4 ${
        isDrawer ? "border-0 shadow-none p-0 sm:p-0" : ""
      }`}
    >
      {/* Step 1: 選擇專輯世代 */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <span className="font-mono text-[11px] font-bold text-muted uppercase tracking-wider flex items-center gap-1.5">
            <DiscIcon className="w-3.5 h-3.5 shrink-0" />
            <span>{t("navigators.selectAlbum", "發行專輯")}</span>
          </span>
          <span className="font-mono text-[11px] text-muted tabular-nums">
            {t("navigators.songsCount", "共 {count} 首曲目").replace("{count}", String(allUsedSongs.length))}
          </span>
        </div>
        <div className="flex flex-wrap gap-1.5 sm:gap-2">
          {ALBUM_ORDER.map((alb) => {
            const isCur = !isSearching && curAlbum === alb;
            const sCount = allUsedSongs.filter(
              (s) => getSongAlbum(s) === alb
            ).length;
            if (sCount === 0) return null;
            return (
              <button
                key={alb}
                type="button"
                onClick={() => {
                  if (isSearching) setLocalQuery("");
                  handleAlbumChange(alb);
                }}
                className={`shrink-0 rounded-[3px] px-2.5 py-1 text-[12px] font-medium transition-colors motion-reduce:transition-none cursor-pointer inline-flex items-center gap-1.5 focus-visible:ring-2 focus-visible:ring-band focus-visible:outline-none ${
                  isCur
                    ? "bg-tape-tint text-ink font-bold border border-ink shadow-2xs"
                    : "bg-transparent text-ink/85 border border-line-soft hover:border-ink hover:text-ink"
                }`}
              >
                <span>{t("albumGroups." + alb, alb)}</span>
                <span className="font-mono text-[11px] opacity-75 tabular-nums">
                  ({sCount})
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Step 2: 排序與即時搜尋過濾 */}
      <div className="pt-2 border-t border-line-soft flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            className={`rounded-[3px] px-2.5 py-1 text-[12px] font-mono font-bold transition-colors cursor-pointer inline-flex items-center gap-1.5 focus-visible:ring-2 focus-visible:ring-band focus-visible:outline-none ${
              curSortMode === "album"
                ? "bg-tape-tint text-ink border border-ink shadow-2xs"
                : "bg-transparent text-ink/85 border border-line-soft hover:border-ink hover:text-ink"
            }`}
            onClick={() => handleSortChange("album")}
          >
            <DiscIcon className="w-3.5 h-3.5 shrink-0" />
            <span>{t("songNav.byTracklist", "依發行曲序")}</span>
          </button>
          <button
            type="button"
            className={`rounded-[3px] px-2.5 py-1 text-[12px] font-mono font-bold transition-colors cursor-pointer inline-flex items-center gap-1.5 focus-visible:ring-2 focus-visible:ring-band focus-visible:outline-none ${
              curSortMode === "count"
                ? "bg-tape-tint text-ink border border-ink shadow-2xs"
                : "bg-transparent text-ink/85 border border-line-soft hover:border-ink hover:text-ink"
            }`}
            onClick={() => handleSortChange("count")}
          >
            <ChartBarsIcon className="w-3.5 h-3.5 shrink-0" />
            <span>{t("songNav.bySongCount", "依演唱次數排行")}</span>
          </button>
        </div>

        {/* Search input filter */}
        <div className="relative w-full sm:w-48">
          <input
            type="text"
            value={localQuery}
            onChange={(e) => {
              setLocalQuery(e.target.value);
              setSongPage(0);
            }}
            onKeyDown={(e) => {
              if (e.key === "Escape" && localQuery) {
                e.stopPropagation();
                setLocalQuery("");
                setSongPage(0);
              }
            }}
            placeholder={t("songNav.searchPlaceholder", "搜尋歌名...")}
            className="w-full text-xs pl-2.5 pr-8 py-1 rounded-[3px] border border-line-soft bg-paper text-ink placeholder:text-muted focus:border-ink focus:outline-none"
          />
          {localQuery && (
            <button
              type="button"
              onClick={() => {
                setLocalQuery("");
                setSongPage(0);
              }}
              aria-label="clear"
              className="absolute right-1 top-1/2 -translate-y-1/2 inline-flex items-center justify-center min-w-[28px] min-h-[28px] text-muted hover:text-ink text-xs font-bold cursor-pointer"
            >
              ✕
            </button>
          )}
        </div>
      </div>

      {/* Step 3: 曲目清單 */}
      <div className="pt-2 border-t border-line-soft">
        <div className="flex items-center justify-between mb-2">
          <span className="font-mono text-[11px] font-bold text-muted uppercase tracking-wider flex items-center gap-1.5">
            <MusicNoteIcon className="w-3.5 h-3.5 shrink-0" />
            <span aria-live="polite">
              {isSearching
                ? t("songNav.crossAlbumSearching", "跨全專輯搜尋結果")
                : t("navigators.selectSong", "選擇歌曲")}
              <span className="opacity-75 font-normal ml-1">
                ({t("songNav.filteredCount", "共 {count} 首", { count: displayedSongs.length })})
              </span>
            </span>
          </span>
        </div>

        <PaginationPills
          total={displayedSongs.length}
          pageSize={24}
          page={songPage}
          onPageChange={setSongPage}
        />

        {displayedSongs.length === 0 ? (
          <div className="text-center py-6 text-muted text-xs font-mono space-y-2">
            <div>{t("songNav.noResults", "無相符歌曲")}</div>
            {localQuery && (
              <button
                type="button"
                onClick={() => {
                  setLocalQuery("");
                  setSongPage(0);
                }}
                className="inline-flex items-center gap-1 rounded-[3px] border border-ink/30 bg-paper px-2.5 py-1 text-[11px] font-bold text-ink hover:bg-tape-tint cursor-pointer"
              >
                {t("common.clear", "清除搜尋")}
              </button>
            )}
          </div>
        ) : (
          <div className="flex flex-wrap gap-1.5 sm:gap-2 mt-2">
            {displayedSongs
              .slice(
                Math.min(songPage, Math.max(0, Math.ceil(displayedSongs.length / 24) - 1)) * 24,
                (Math.min(songPage, Math.max(0, Math.ceil(displayedSongs.length / 24) - 1)) + 1) * 24
              )
              .map((s, idx) => {
              const isCur = s.id === curSongId;
              const cnt = (
                trackShows.get(trackKey("song", s.id)) ?? []
              ).length;
              const safePage = Math.min(songPage, Math.max(0, Math.ceil(displayedSongs.length / 24) - 1));
              const rankNum = safePage * 24 + idx + 1;

              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => handleSongClick(s)}
                  className={`rounded-[3px] pl-1.5 pr-3 py-1 text-[12px] sm:text-[13px] font-medium transition-colors motion-reduce:transition-none cursor-pointer inline-flex items-center gap-1.5 focus-visible:ring-2 focus-visible:ring-band focus-visible:outline-none ${
                    isCur
                      ? "bg-band text-band-ink font-bold shadow-xs border border-ink/40"
                      : "bg-paper text-ink border border-line-soft hover:bg-tape-tint/50 hover:border-ink/60"
                  }`}
                >
                  <SongCoverThumbnail songId={s.id} title={s.title} size={20} rounded="rounded-[2px]" />
                  {curSortMode === "count" && (
                    <span className="font-mono text-[10px] opacity-60 tabular-nums">
                      #{String(rankNum).padStart(2, "0")}
                    </span>
                  )}
                  <span className="font-bold">{s.title}</span>
                  <span className="font-mono text-[11px] opacity-75 tabular-nums">
                    ({cnt}{t("navigators.showsUnit", "場")})
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default SongNavigator;

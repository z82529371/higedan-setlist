import { useState, useEffect } from "react";
import { useI18n } from "../../lib/i18n.jsx";
import { routeHash, localeHref } from "../../lib/routes.js";
import {
  CheckIcon,
  DiscIcon,
  FilterIcon,
  MusicNoteIcon,
  SearchIcon,
} from "../common/ArchivalIcons.jsx";

export function LiveSongChecklistDrawer({
  isOpen,
  onClose,
  milestones,
  onFilterBySong,
  currentFilterSongId,
  initialFilter = "all",
}) {
  const { t, locale } = useI18n();
  const [activeFilter, setActiveFilter] = useState(initialFilter); // "all" | "unlocked" | "locked"
  const [searchQuery, setSearchQuery] = useState("");

  // Sync initialFilter when provided or when modal opens
  useEffect(() => {
    setActiveFilter(initialFilter);
    if (!isOpen) setSearchQuery("");
  }, [initialFilter, isOpen]);

  // Handle ESC key to close
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !milestones) return null;

  const albumGroups = milestones.albumGroups || [];
  const totalUnlocked = milestones.unlockedSongCount || 0;
  const totalCatalog = milestones.totalCatalogSongs || 0;
  const totalLocked = Math.max(0, totalCatalog - totalUnlocked);
  const overallPercentage = milestones.coveragePercentage || 0;

  return (
    <div
      data-testid="live-song-checklist-drawer"
      className="fixed inset-0 z-50 flex flex-col justify-end sm:justify-center items-center bg-ink/65 p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={t("ticketBook.checklistTitle", "現場曲庫解鎖成就圖鑑")}
    >
      {/* Click outside backdrop */}
      <div className="fixed inset-0 -z-10" onClick={onClose} aria-hidden="true" />

      {/* Drawer Container */}
      <div className="relative max-h-[90vh] sm:max-h-[85vh] w-full sm:max-w-[640px] rounded-t-[3px] sm:rounded-[3px] border-t-[2px] sm:border-[1.5px] border-x-[2px] sm:border-x-[1.5px] border-ink bg-card shadow-[6px_6px_0_rgba(0,0,0,0.22)] dark:shadow-none flex flex-col overflow-hidden animate-in slide-in-from-bottom duration-200">
        {/* Mobile Drag Indicator */}
        <div className="flex sm:hidden justify-center pt-2 pb-1" aria-hidden="true">
          <div className="h-1 w-10 rounded-[2px] bg-line-soft" />
        </div>

        {/* Header Bar */}
        <div className="flex items-center justify-between border-b border-line-soft px-4 sm:px-5 py-3 bg-paper/60">
          <div className="flex items-center gap-2">
            <span className="text-band font-bold" aria-hidden="true">
              ◆
            </span>
            <div>
              <h2 className="m-0 font-display text-[15px] sm:text-[16px] font-bold text-ink leading-tight">
                {t("ticketBook.checklistTitle", "現場曲庫解鎖成就圖鑑")}
              </h2>
              <p className="m-0 mt-0.5 font-mono text-[10px] font-bold text-muted uppercase tracking-wider">
                {t("ticketBook.checklistSubtitle", "LIVE SONG CHECKLIST // REPERTOIRE ARCHIVE")}
              </p>
            </div>
          </div>

          <button
            type="button"
            data-testid="song-checklist-close-btn"
            onClick={onClose}
            className="flex h-7 w-7 items-center justify-center rounded-full bg-paper border border-ink/20 text-ink hover:bg-tape-tint cursor-pointer font-bold text-xs transition-colors"
            aria-label={t("ticketBook.clearFilter", "關閉")}
          >
            ✕
          </button>
        </div>

        {/* Global Progress & Filter Tabs Toolbar */}
        <div className="border-b border-line-soft bg-paper/40 px-4 sm:px-5 py-2.5 space-y-2.5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 text-[11px] sm:text-[12px] font-bold text-ink">
            <span className="tabular-nums">
              {t("ticketBook.checklistProgress", "共已解鎖 {unlocked} / {total} 首（{percentage}%）", {
                unlocked: totalUnlocked,
                total: totalCatalog,
                percentage: overallPercentage,
              })}
            </span>
            <div className="h-2 w-full sm:w-36 bg-line-soft rounded-full overflow-hidden border border-ink/20">
              <div
                className="h-full bg-band transition-all duration-300"
                style={{ width: `${Math.min(100, overallPercentage)}%` }}
              />
            </div>
          </div>

          {/* Filter Pills & Quick Search */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                data-testid="checklist-filter-all"
                onClick={() => setActiveFilter("all")}
                className={`px-2.5 py-1 rounded-[3px] text-[11px] font-bold transition-colors cursor-pointer border ${
                  activeFilter === "all"
                    ? "bg-band text-band-ink border-ink shadow-2xs"
                    : "bg-card text-ink border-ink/25 hover:bg-tape-tint/50"
                }`}
              >
                {t("ticketBook.filterAll", "全部")} ({totalCatalog})
              </button>
              <button
                type="button"
                data-testid="checklist-filter-unlocked"
                onClick={() => setActiveFilter("unlocked")}
                className={`px-2.5 py-1 rounded-[3px] text-[11px] font-bold transition-colors cursor-pointer border ${
                  activeFilter === "unlocked"
                    ? "bg-band text-band-ink border-ink shadow-2xs"
                    : "bg-card text-ink border-ink/25 hover:bg-tape-tint/50"
                }`}
              >
                {t("ticketBook.filterUnlocked", "僅看已解鎖")} ({totalUnlocked})
              </button>
              <button
                type="button"
                data-testid="checklist-filter-locked"
                onClick={() => setActiveFilter("locked")}
                className={`px-2.5 py-1 rounded-[3px] text-[11px] font-bold transition-colors cursor-pointer border ${
                  activeFilter === "locked"
                    ? "bg-band text-band-ink border-ink shadow-2xs"
                    : "bg-card text-ink border-ink/25 hover:bg-tape-tint/50"
                }`}
              >
                {t("ticketBook.filterLocked", "尚未解鎖")} ({totalLocked})
              </button>
            </div>

            <div className="relative sm:w-44">
              <SearchIcon className="w-3.5 h-3.5 text-muted absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t("navigators.searchSongPlaceholder", "搜尋曲目...")}
                className="w-full rounded-[3px] border border-ink/25 bg-card pl-7 pr-6 py-1 text-[11px] text-ink placeholder:text-muted/60 focus:outline-none focus:ring-1 focus:ring-band"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-muted hover:text-ink font-bold text-[11px] cursor-pointer"
                  aria-label={t("ticketBook.clearFilter", "清除篩選")}
                >
                  ✕
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Scrollable Song Album Groups */}
        <div className="flex-1 overflow-y-auto px-4 sm:px-5 py-3 space-y-3">
          {(() => {
            const q = searchQuery.trim().toLowerCase();
            const groupsWithVisible = albumGroups.map((group) => {
              const visibleSongs = group.songs.filter((song) => {
                if (activeFilter === "unlocked" && !song.unlocked) return false;
                if (activeFilter === "locked" && song.unlocked) return false;
                if (q && !song.title?.toLowerCase().includes(q)) return false;
                return true;
              });
              return { group, visibleSongs };
            }).filter(({ visibleSongs }) => visibleSongs.length > 0);

            if (groupsWithVisible.length === 0) {
              return (
                <div
                  data-testid="checklist-empty-state"
                  className="py-12 text-center rounded-[3px] border border-dashed border-line-soft bg-paper/30"
                >
                  <p className="font-bold text-[13px] sm:text-[14px] text-ink m-0">
                    {t("ticketBook.noChecklistMatches", "目前篩選條件下無符合的曲目")}
                  </p>
                </div>
              );
            }

            return groupsWithVisible.map(({ group, visibleSongs }) => {
              const isAllComplete = group.completionPercentage >= 100;
              const albumTitle = t("albumGroups." + group.album, group.album);

              return (
                <section
                  key={group.album}
                  className="rounded-[3px] border border-line-soft bg-paper/30 p-3"
                >
                  {/* Album Header & Completion Bar */}
                  <div className="flex flex-col gap-1.5 border-b border-line-soft/80 pb-2 mb-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <DiscIcon className="w-4 h-4 text-muted shrink-0" />
                        <h3 className="m-0 font-display text-[13px] sm:text-[14px] font-bold text-ink truncate">
                          {albumTitle}
                        </h3>
                      </div>

                      <div className="shrink-0 flex items-center gap-1.5">
                        {isAllComplete && (
                          <span className="inline-flex items-center gap-0.5 rounded-[3px] bg-band text-band-ink font-mono text-[10px] font-black px-1.5 py-0.5 border border-ink/40">
                            <CheckIcon className="w-3 h-3 shrink-0" />
                            <span>{t("ticketBook.albumComplete", "COMPLETE")}</span>
                          </span>
                        )}
                        <span className="font-mono text-[11px] font-bold text-muted tabular-nums">
                          {group.unlockedCount} / {group.totalSongs} ({group.completionPercentage}%)
                        </span>
                      </div>
                    </div>

                    {/* Album Progress Bar */}
                    <div className="h-1.5 w-full bg-paper rounded-full overflow-hidden border border-ink/10">
                      <div
                        className="h-full bg-band transition-all duration-300"
                        style={{ width: `${Math.min(100, group.completionPercentage)}%` }}
                      />
                    </div>
                  </div>

                  {/* Song List */}
                  <div className="divide-y divide-line-soft/60">
                    {visibleSongs.map((song) => {
                      const isFiltered = currentFilterSongId === song.id;

                      if (song.unlocked) {
                        return (
                          <div
                            key={song.id}
                            onClick={() => onFilterBySong?.(song.id, song.title)}
                            className="flex items-center justify-between gap-2 py-2 group cursor-pointer hover:bg-tape-tint/30 rounded-[3px] px-1.5 -mx-1.5 transition-colors"
                          >
                            <div className="flex items-center gap-2 min-w-0 flex-1">
                              <MusicNoteIcon className="w-3.5 h-3.5 text-ink shrink-0" />
                              <span className="font-medium text-[13.5px] sm:text-[14px] text-ink truncate group-hover:text-pool transition-colors">
                                {song.title}
                              </span>
                            </div>

                            <div className="shrink-0 flex items-center gap-1.5">
                              {/* Unlocked Stamp Badge */}
                              <span className="inline-flex items-center gap-1 rounded-[3px] border border-ink/30 bg-tape px-1.5 sm:px-2 py-0.5 font-mono text-[10.5px] sm:text-[11px] font-bold text-band-ink">
                                <CheckIcon className="w-3 h-3 shrink-0" />
                                <span className="hidden sm:inline">{t("ticketBook.unlockedBadge", "已解鎖")}</span>
                                <span className="tabular-nums">
                                  <span className="hidden sm:inline">(</span>
                                  {t("ticketBook.timesUnit", "{count} 次", { count: song.count })}
                                  <span className="hidden sm:inline">)</span>
                                </span>
                              </span>

                              {/* Click to filter timeline */}
                              <button
                                type="button"
                                data-testid={`checklist-song-${song.id}`}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onFilterBySong?.(song.id, song.title);
                                }}
                                className={`inline-flex items-center gap-1 rounded-[3px] border px-1.5 sm:px-2 py-0.5 text-[10.5px] sm:text-[11px] font-bold transition-colors cursor-pointer touch-stamp ${
                                  isFiltered
                                    ? "bg-band text-band-ink border-ink"
                                    : "border-ink/25 bg-card text-ink hover:bg-tape-tint/60"
                                }`}
                                title={t("ticketBook.filterBySong", "篩選參戰場次 →")}
                                aria-label={t("ticketBook.filterBySong", "篩選參戰場次 →")}
                              >
                                <FilterIcon className="w-3.5 h-3.5 sm:hidden" />
                                <span className="hidden sm:inline">{t("ticketBook.filterBySong", "篩選參戰場次 →")}</span>
                              </button>
                            </div>
                          </div>
                        );
                      }

                      // Locked song
                      return (
                        <div
                          key={song.id}
                          className="flex items-center justify-between gap-2 py-2 group"
                        >
                          <a
                            href={localeHref(routeHash.song(song.id), locale)}
                            className="flex items-center gap-2 min-w-0 flex-1 no-underline text-inherit hover:underline"
                          >
                            <span
                              className="w-3 h-3 rounded-full border border-dashed border-muted shrink-0"
                              aria-hidden="true"
                            />
                            <span className="font-medium text-[13.5px] sm:text-[14px] text-muted group-hover:text-ink truncate transition-colors">
                              {song.title}
                            </span>
                          </a>

                          <div className="shrink-0 flex items-center gap-1.5">
                            {/* Locked Stamp Badge (AAA contrast with text-ink) */}
                            <span className="inline-flex items-center rounded-[3px] border border-dashed border-ink/30 bg-paper/60 px-1.5 sm:px-2 py-0.5 text-[10.5px] sm:text-[11px] font-bold text-muted">
                              <span className="hidden sm:inline">{t("ticketBook.lockedStamp", "尚未在現場解鎖")}</span>
                              <span className="sm:hidden">{t("ticketBook.filterLocked", "尚未解鎖")}</span>
                            </span>

                            {/* Link to song slip */}
                            <a
                              href={localeHref(routeHash.song(song.id), locale)}
                              data-testid={`checklist-song-${song.id}`}
                              className="inline-flex items-center gap-1 rounded-[3px] border border-ink/25 bg-paper px-2 py-0.5 text-[10.5px] sm:text-[11px] font-bold text-ink hover:bg-tape-tint/60 transition-colors no-underline"
                              title={t("ticketBook.jumpToSong", "查看歌曲歷史檔案 →")}
                              aria-label={t("ticketBook.jumpToSong", "查看歌曲歷史檔案 →")}
                            >
                              <span className="hidden sm:inline">{t("ticketBook.jumpToSong", "查看歌曲歷史檔案 →")}</span>
                              <span className="sm:hidden font-mono" aria-hidden="true">→</span>
                            </a>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>
              );
            });
          })()}
        </div>
      </div>
    </div>
  );
}

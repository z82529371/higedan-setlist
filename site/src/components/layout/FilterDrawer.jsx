import { useState, useEffect, useRef } from "react";
import { useI18n } from "../../lib/i18n.jsx";
import { useDialogFocus } from "../../hooks/useDialogFocus.js";
import { TicketIcon, MusicNoteIcon, VenuePinIcon } from "../common/ArchivalIcons.jsx";

export function FilterDrawer({
  isOpen,
  tab,
  draftTab,
  onSelectTab,
  onClose,
  onCommit,
  confirmButtonLabel,
  renderShowNavigator,
  renderSongNavigator,
  renderVenueNavigator,
}) {
  const { t } = useI18n();
  const [rendered, setRendered] = useState(isOpen);
  const [visible, setVisible] = useState(isOpen);
  const drawerRef = useRef(null);
  useDialogFocus(isOpen, drawerRef);

  useEffect(() => {
    if (isOpen) {
      setRendered(true);
      const raf = requestAnimationFrame(() => {
        requestAnimationFrame(() => setVisible(true));
      });
      return () => cancelAnimationFrame(raf);
    }
    setVisible(false);
    const timer = setTimeout(() => setRendered(false), 260);
    return () => clearTimeout(timer);
  }, [isOpen]);

  if (!rendered) return null;

  const currentTab = draftTab || tab;

  return (
    <div
      ref={drawerRef}
      className={`fixed inset-0 z-50 flex h-[100dvh] w-full flex-col bg-card sm:hidden transition-[transform,opacity] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none ${
        visible
          ? "translate-y-0 opacity-100"
          : "translate-y-full opacity-95 pointer-events-none"
      }`}
      role="dialog"
      aria-modal="true"
      aria-label={t("navigators.drawer.drawerAria", "篩選抽屜")}
    >
      <div className="flex h-full w-full flex-col overflow-hidden">
        {/* Sheet Header: Compact Segmented Tab Row + Close Button (ADR-0126) */}
        <div className="flex items-center justify-between border-b border-line-soft px-3 py-2 bg-paper/50 gap-2">
          {/* Segmented Tab Controls */}
          <div
            className="grid flex-1 grid-cols-3 divide-x-[1.5px] divide-ink overflow-hidden rounded-[3px] border-[1.5px] border-ink bg-card font-display text-[12px] font-black"
            role="tablist"
            aria-label={t("nav.directionLabel", "查詢維度切換")}
          >
            <button
              type="button"
              role="tab"
              data-testid="drawer-tab-show"
              aria-selected={currentTab === "show"}
              onClick={() => onSelectTab?.("show")}
              className={`flex items-center justify-center gap-1 py-2.5 min-h-[42px] px-1 cursor-pointer touch-stamp transition-colors ${
                currentTab === "show"
                  ? "bg-band text-band-ink font-black"
                  : "bg-card text-muted hover:text-ink hover:bg-tape-tint/40"
              }`}
            >
              <TicketIcon className="w-3.5 h-3.5 shrink-0" />
              <span>{t("nav.shows", "場次")}</span>
            </button>
            <button
              type="button"
              role="tab"
              data-testid="drawer-tab-song"
              aria-selected={currentTab === "song"}
              onClick={() => onSelectTab?.("song")}
              className={`flex items-center justify-center gap-1 py-2.5 min-h-[42px] px-1 cursor-pointer touch-stamp transition-colors border-l-[1.5px] border-ink ${
                currentTab === "song"
                  ? "bg-band text-band-ink font-black"
                  : "bg-card text-muted hover:text-ink hover:bg-tape-tint/40"
              }`}
            >
              <MusicNoteIcon className="w-3.5 h-3.5 shrink-0" />
              <span>{t("nav.songs", "歌曲")}</span>
            </button>
            <button
              type="button"
              role="tab"
              data-testid="drawer-tab-venue"
              aria-selected={currentTab === "venue"}
              onClick={() => onSelectTab?.("venue")}
              className={`flex items-center justify-center gap-1 py-2.5 min-h-[42px] px-1 cursor-pointer touch-stamp transition-colors border-l-[1.5px] border-ink ${
                currentTab === "venue"
                  ? "bg-band text-band-ink font-black"
                  : "bg-card text-muted hover:text-ink hover:bg-tape-tint/40"
              }`}
            >
              <VenuePinIcon className="w-3.5 h-3.5 shrink-0" />
              <span>{t("nav.venues", "場地")}</span>
            </button>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[3px] bg-paper border border-ink/40 text-muted hover:text-ink hover:bg-tape-tint cursor-pointer touch-stamp font-bold text-base"
            aria-label={t("navigators.drawer.closeAria", "關閉抽屜")}
          >
            ✕
          </button>
        </div>

        {/* Sheet Body (Scrollable) */}
        <div className="p-4 overflow-y-auto space-y-4 flex-1">
          {currentTab === "show" && renderShowNavigator(true)}
          {currentTab === "song" && renderSongNavigator(true)}
          {currentTab === "venue" && renderVenueNavigator(true)}
        </div>

        {/* Bottom Sticky Action Bar (Staged Commit: Cancel + Confirm Apply) */}
        <div className="border-t border-line-soft bg-paper p-3 flex items-center gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="w-1/3 rounded-[3px] bg-card py-2.5 font-mono text-[13px] font-bold text-ink border border-line-soft hover:bg-tape-tint/50 transition-colors cursor-pointer touch-stamp"
          >
            {t("navigators.drawer.cancel", "取消")}
          </button>
          <button
            type="button"
            onClick={onCommit}
            className="flex-1 rounded-[3px] bg-band py-2.5 px-3 font-display text-[13px] font-black text-band-ink border border-ink/40 hover:brightness-105 transition-colors cursor-pointer touch-stamp truncate"
          >
            {confirmButtonLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

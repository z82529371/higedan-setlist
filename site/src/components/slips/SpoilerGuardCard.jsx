/**
 * SpoilerGuardCard — Default-on spoiler shield for ongoing tours (ADR-0151).
 * Only rendered when setlist data exists and the tour has not yet passed its final show.
 */
export function SpoilerGuardCard({ scope = "show", revealed = false, onToggle, t }) {
  if (revealed) {
    return (
      <div
        data-testid="spoiler-guard-bar"
        className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-[3px] border border-line-soft bg-paper/70 px-3 py-2 text-[12px]"
      >
        <span className="font-mono font-bold text-muted">
          <span className="text-band mr-1.5">◆</span>
          {t("spoilerGuard.badge", "防爆雷模式已開啟")}
        </span>
        <button
          type="button"
          data-testid="spoiler-guard-hide-btn"
          onClick={onToggle}
          className="inline-flex items-center rounded-[3px] border border-line-soft bg-paper px-2.5 py-1 text-[11px] font-mono font-bold text-ink hover:border-ink/60 hover:bg-tape-tint/50 cursor-pointer transition-colors touch-stamp"
        >
          {t("spoilerGuard.hideBtn", "重新開啟防爆雷")}
        </button>
      </div>
    );
  }

  return (
    <div
      data-testid="spoiler-guard-shield"
      className="my-6 rounded-[3px] border border-dashed border-band/70 bg-paper px-5 py-8 text-center space-y-3"
    >
      <div className="font-mono text-[10.5px] font-extrabold uppercase tracking-[0.16em] text-band">
        ◆ {t("spoilerGuard.badge", "防爆雷模式已開啟")}
      </div>
      <p className="m-0 text-[15px] sm:text-[16px] font-bold text-ink">
        {t("spoilerGuard.title", "巡演尚未結束，曲目清單預設隱藏")}
      </p>
      <p className="m-0 mx-auto max-w-[460px] text-[12.5px] sm:text-[13px] text-muted leading-relaxed">
        {scope === "tour"
          ? t(
              "spoilerGuard.tourDesc",
              "為避免劇透後續場次，目前隱藏定番與輪換歌單。點擊下方按鈕即可展開檢視。"
            )
          : t(
              "spoilerGuard.showDesc",
              "為避免劇透後續場次，目前隱藏本場曲目清單。點擊下方按鈕即可展開檢視。"
            )}
      </p>
      <div className="pt-1">
        <button
          type="button"
          data-testid="spoiler-guard-reveal-btn"
          onClick={onToggle}
          className="inline-flex items-center justify-center rounded-[3px] border border-ink bg-band px-4 py-2 text-[12px] font-mono font-extrabold text-band-ink shadow-2xs hover:brightness-105 cursor-pointer transition-colors touch-stamp"
        >
          {t("spoilerGuard.revealBtn", "顯示歌單（解除防爆雷）")}
        </button>
      </div>
    </div>
  );
}

/**
 * UpcomingNoticeCard — Empty-state notice for upcoming shows/tours with no setlist yet.
 */
export function UpcomingNoticeCard({ scope = "show", t }) {
  const isTour = scope === "tour";
  return (
    <div
      id={isTour ? "consensus-template-section" : undefined}
      data-testid={isTour ? "upcoming-tour-notice" : "upcoming-show-notice"}
      className="my-6 rounded-[3px] border border-dashed border-line bg-paper px-6 py-8 text-center space-y-2"
    >
      <div className="font-mono text-[10.5px] font-extrabold uppercase tracking-[0.16em] text-band">
        ◆ {t("showExtra.upcomingBadge", "尚未演出")}
      </div>
      <p className="m-0 text-[16px] font-bold text-ink">
        {isTour
          ? t("showExtra.upcomingTourTitle", "尚未演出・尚無曲目清單")
          : t("showExtra.upcomingTitle", "尚未演出・尚無曲目清單")}
      </p>
      <p className="m-0 text-[13px] text-muted">
        {isTour
          ? t("showExtra.upcomingTourDesc", "本巡演尚未開演或尚無已公開之歌單紀錄。")
          : t("showExtra.upcomingDesc", "本場次尚未開演，待演出結束後將收錄完整曲目清單。")}
      </p>
    </div>
  );
}

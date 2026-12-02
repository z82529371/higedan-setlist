import { useI18n } from "../../lib/i18n.jsx";

const EQUALIZER_BARS = [
  { delay: "0ms", height: "h-3.5", tone: "bg-ink" },
  { delay: "160ms", height: "h-4", tone: "bg-band" },
  { delay: "320ms", height: "h-3", tone: "bg-ink" },
  { delay: "120ms", height: "h-4", tone: "bg-ink" },
];

const SETLIST_SKELETON_ROWS = [
  { num: "01", width: "w-[74%]", delay: "0ms" },
  { num: "02", width: "w-[56%]", delay: "180ms" },
  { num: "03", width: "w-[68%]", delay: "360ms" },
];

const BARCODE_WIDTHS = [2, 1, 3, 1, 2, 1, 1, 3, 2, 1, 2, 1, 3, 1];

/**
 * Soundcheck Setlist Slip loading indicator for lazy-loaded route transitions.
 * Matches DESIGN.md Stage Monitor Setlist tokens with a 150ms anti-flicker delay.
 */
export function SoundcheckLoadingSlip() {
  const { t } = useI18n();

  return (
    <div className="mx-auto flex max-w-[960px] justify-center px-4 py-12 sm:py-16">
      <div
        role="status"
        aria-live="polite"
        data-testid="route-loading-slip"
        className="animate-loading-reveal relative w-full max-w-[420px] rounded-[3px] border-[1.5px] border-ink bg-card px-6 pt-8 pb-5 shadow-[5px_5px_0_#000000] dark:shadow-none"
      >
        {/* Top Stage Gold Masking Tape */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-2.5 left-1/2 h-5 w-24 -translate-x-1/2 -rotate-[1.5deg] border border-ink/50 bg-tape/90 shadow-2xs"
        />

        {/* Header: Soundcheck Equalizer + Localized Loading Status */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div aria-hidden="true" className="flex h-4 items-end gap-[3px]">
              {EQUALIZER_BARS.map((bar, idx) => (
                <span
                  key={idx}
                  style={{ animationDelay: bar.delay }}
                  className={`animate-soundcheck-bar inline-block w-[3px] rounded-[1px] ${bar.height} ${bar.tone}`}
                />
              ))}
            </div>
            <span className="font-mono text-[11px] font-semibold tracking-[0.14em] text-muted uppercase">
              SOUNDCHECK
            </span>
          </div>
          <span className="font-mono text-xs font-semibold text-ink">
            {t("common.loading", "載入中…")}
          </span>
        </div>

        {/* Perforation Divider */}
        <div aria-hidden="true" className="my-4 border-t border-dashed border-line" />

        {/* Setlist Skeleton Rows */}
        <div aria-hidden="true" className="space-y-3">
          {SETLIST_SKELETON_ROWS.map((row) => (
            <div key={row.num} className="flex items-center gap-3">
              <span className="w-5 shrink-0 font-mono text-[11px] font-semibold tabular-nums text-muted/70">
                {row.num}
              </span>
              <span
                style={{ animationDelay: row.delay }}
                className={`animate-soundcheck-scan h-3 rounded-[2px] bg-line-soft ${row.width}`}
              />
            </div>
          ))}
        </div>

        {/* Barcode Footer */}
        <div
          aria-hidden="true"
          className="mt-5 flex items-center justify-between border-t border-dashed border-line pt-3"
        >
          <div className="flex h-4 items-stretch gap-[2px] opacity-65">
            {BARCODE_WIDTHS.map((w, idx) => (
              <span
                key={idx}
                style={{ width: `${w}px` }}
                className="inline-block bg-ink"
              />
            ))}
          </div>
          <span className="font-mono text-[10px] font-semibold tracking-[0.12em] text-muted uppercase">
            LIVE ARCHIVE
          </span>
        </div>
      </div>
    </div>
  );
}

export default SoundcheckLoadingSlip;

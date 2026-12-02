import { Component } from "react";
import { useI18n } from "../../lib/i18n.jsx";

function ErrorFallbackCard({ onReturnHome, onRetry }) {
  const { t } = useI18n();

  return (
    <div
      role="alert"
      data-testid="app-error-boundary"
      className="mx-auto max-w-[960px] px-4 py-12 sm:py-16 flex justify-center"
    >
      <div className="relative w-full max-w-[440px] rounded-[3px] border-[1.5px] border-ink bg-card px-6 pt-8 pb-6 shadow-[5px_5px_0_#000000] dark:shadow-none">
        <div
          aria-hidden="true"
          className="absolute -top-2.5 left-1/2 -translate-x-1/2 -rotate-[1.5deg] h-5 w-24 border border-ink/50 bg-tape/90 shadow-2xs"
        />

        <div className="flex items-center justify-between gap-3">
          <span className="font-mono text-[11px] font-bold tracking-[0.14em] text-request uppercase">
            STAGE NOTICE
          </span>
          <span className="font-mono text-[11px] font-bold text-muted">
            LIVE ARCHIVE
          </span>
        </div>

        <div className="my-4 border-t border-dashed border-line" aria-hidden="true" />

        <h2 className="m-0 font-display text-lg font-extrabold text-ink">
          {t("common.errorTitle", "畫面暫時中斷")}
        </h2>
        <p className="mt-2 mb-0 font-body text-sm leading-relaxed text-muted">
          {t("common.errorDesc", "這個頁面剛才遇到了一點小狀況，請試著重新整理或回到首頁。")}
        </p>

        <div className="mt-5 pt-4 border-t border-dashed border-line flex flex-wrap items-center gap-2.5">
          {onReturnHome && (
            <button
              type="button"
              data-testid="error-boundary-home-btn"
              onClick={onReturnHome}
              className="inline-flex items-center justify-center rounded-[3px] border-[1.5px] border-ink bg-tape px-4 py-2 font-mono text-xs font-bold text-band-ink shadow-xs hover:brightness-95 cursor-pointer touch-stamp"
            >
              {t("common.returnHome", "回首頁")}
            </button>
          )}
          <button
            type="button"
            data-testid="error-boundary-reload-btn"
            onClick={onRetry}
            className="inline-flex items-center justify-center rounded-[3px] border-[1.5px] border-ink bg-paper px-4 py-2 font-mono text-xs font-bold text-ink hover:bg-tape-tint cursor-pointer touch-stamp"
          >
            {t("common.reload", "重新整理")}
          </button>
        </div>
      </div>
    </div>
  );
}

export class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidUpdate(prevProps) {
    if (this.state.hasError && prevProps.resetKey !== this.props.resetKey) {
      this.setState({ hasError: false });
    }
  }

  handleReturnHome = () => {
    this.setState({ hasError: false });
    if (typeof this.props.onReturnHome === "function") {
      this.props.onReturnHome();
    } else if (typeof window !== "undefined") {
      window.location.hash = "";
    }
  };

  handleRetry = () => {
    if (typeof window !== "undefined" && typeof window.location?.reload === "function") {
      window.location.reload();
    } else {
      this.setState({ hasError: false });
    }
  };

  render() {
    if (this.state.hasError) {
      return (
        <ErrorFallbackCard
          onReturnHome={this.handleReturnHome}
          onRetry={this.handleRetry}
        />
      );
    }
    return this.props.children;
  }
}

export default ErrorBoundary;

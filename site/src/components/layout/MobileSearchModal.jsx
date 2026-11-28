import { useState, useEffect } from "react";
import SearchBox from "../SearchBox.jsx";
import { useI18n } from "../../lib/i18n.jsx";

export function MobileSearchModal({
  isOpen,
  q,
  setQ,
  allUsedSongs,
  allUnits,
  allVenues,
  onClose,
  onSelectSong,
  onSelectUnit,
  onSelectVenue,
  onSelectShow,
  onOpenCalendar,
}) {
  const { t } = useI18n();
  const [visualViewportStyle, setVisualViewportStyle] = useState({
    height: "100dvh",
    top: 0,
  });

  useEffect(() => {
    if (!isOpen || typeof window === "undefined") return;

    const updateViewport = () => {
      if (window.visualViewport) {
        setVisualViewportStyle({
          height: `${window.visualViewport.height}px`,
          top: `${window.visualViewport.offsetTop}px`,
        });
      } else {
        setVisualViewportStyle({
          height: `${window.innerHeight}px`,
          top: 0,
        });
      }
    };

    updateViewport();

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    window.addEventListener("keydown", onKeyDown);

    if (window.visualViewport) {
      window.visualViewport.addEventListener("resize", updateViewport);
      window.visualViewport.addEventListener("scroll", updateViewport);
      return () => {
        document.body.style.overflow = prevOverflow;
        window.removeEventListener("keydown", onKeyDown);
        window.visualViewport.removeEventListener("resize", updateViewport);
        window.visualViewport.removeEventListener("scroll", updateViewport);
      };
    }

    window.addEventListener("resize", updateViewport);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("resize", updateViewport);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-x-0 z-50 flex flex-col bg-card sm:hidden overflow-hidden"
      style={{
        height: visualViewportStyle.height,
        top: visualViewportStyle.top,
      }}
      role="dialog"
      aria-modal="true"
      aria-label={t("mobile.globalSearchAria", "全域搜尋")}
    >
      <SearchBox
        q={q}
        setQ={setQ}
        allUsedSongs={allUsedSongs}
        allUnits={allUnits}
        allVenues={allVenues}
        autoFocus={true}
        isMobileModal={true}
        onCloseModal={onClose}
        onSelectSong={onSelectSong}
        onSelectUnit={onSelectUnit}
        onSelectVenue={onSelectVenue}
        onSelectShow={onSelectShow}
        onOpenCalendar={onOpenCalendar}
      />
    </div>
  );
}

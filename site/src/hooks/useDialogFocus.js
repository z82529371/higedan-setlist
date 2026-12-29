import { useEffect } from "react";

const FOCUSABLE_SELECTOR = [
  "a[href]",
  "button:not([disabled])",
  "input:not([disabled]):not([type='hidden'])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  "[tabindex]:not([tabindex='-1'])",
].join(", ");

/**
 * Shared accessible dialog focus hook:
 * - Saves previously focused trigger element when opened
 * - Moves focus into the dialog container
 * - Traps Tab / Shift+Tab within focusable elements inside containerRef
 * - Restores focus to the previously active element when closed
 */
export function useDialogFocus(isOpen, containerRef) {
  useEffect(() => {
    if (!isOpen || typeof document === "undefined") return;
    const prevFocused = document.activeElement;
    const container = containerRef?.current;
    if (!container) return;

    const getFocusable = () =>
      Array.from(container.querySelectorAll(FOCUSABLE_SELECTOR)).filter(
        (el) => !el.hasAttribute("disabled") && el.getAttribute("aria-hidden") !== "true"
      );

    // Move focus into dialog on next frame so initial mount settles
    const rafId = requestAnimationFrame(() => {
      if (container.contains(document.activeElement)) return;
      const focusable = getFocusable();
      if (focusable.length > 0) {
        focusable[0].focus();
      } else {
        if (!container.hasAttribute("tabindex")) {
          container.setAttribute("tabindex", "-1");
        }
        container.focus();
      }
    });

    const onKeyDown = (e) => {
      if (e.key !== "Tab") return;
      const focusable = getFocusable();
      if (focusable.length === 0) {
        e.preventDefault();
        return;
      }
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey) {
        if (document.activeElement === first || !container.contains(document.activeElement)) {
          e.preventDefault();
          last.focus();
        }
      } else {
        if (document.activeElement === last || !container.contains(document.activeElement)) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => {
      cancelAnimationFrame(rafId);
      document.removeEventListener("keydown", onKeyDown);
      if (prevFocused && typeof prevFocused.focus === "function" && document.contains(prevFocused)) {
        prevFocused.focus();
      }
    };
  }, [isOpen, containerRef]);
}

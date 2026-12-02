"use client";

import { useEffect, useRef } from "react";

// The editor's pop-up for decisions ("Delete this post?") and short
// questions (an image's alt text): a bold title with a divider, the page
// dimmed most strongly behind it because it asks for a decision. Escape
// or clicking the dimmed page cancels.
export default function Popup({
  title,
  children,
  confirmLabel,
  cancelLabel = "Cancel",
  destructive = false,
  busy = false,
  onConfirm,
  onCancel,
}: {
  title: string;
  children?: React.ReactNode;
  confirmLabel: string;
  cancelLabel?: string;
  destructive?: boolean;
  busy?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  const panelRef = useRef<HTMLDivElement>(null);
  // Keep the latest onCancel without re-running the effect below.
  const cancelRef = useRef(onCancel);
  cancelRef.current = onCancel;

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    // Focus the first field if there is one, otherwise the main button,
    // so the keyboard is already where it's needed.
    const first = panelRef.current?.querySelector<HTMLElement>("input, textarea") ??
      panelRef.current?.querySelector<HTMLElement>("[data-confirm]");
    first?.focus();

    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") cancelRef.current();
      // Keep Tab inside the pop-up while it's open.
      if (event.key === "Tab" && panelRef.current) {
        const focusable = panelRef.current.querySelectorAll<HTMLElement>("button, input, textarea, a[href]");
        const firstEl = focusable[0];
        const lastEl = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === firstEl) {
          event.preventDefault();
          lastEl?.focus();
        } else if (!event.shiftKey && document.activeElement === lastEl) {
          event.preventDefault();
          firstEl?.focus();
        }
      }
    }
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      previous?.focus?.();
    };
  }, []);

  return (
    <div className="popup-dim" onMouseDown={(event) => event.target === event.currentTarget && onCancel()}>
      <div className="popup" role="dialog" aria-modal="true" aria-labelledby="popup-title" ref={panelRef}>
        <h2 id="popup-title" className="popup-title">
          {title}
        </h2>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            if (!busy) onConfirm();
          }}
        >
          {children && <div className="popup-body">{children}</div>}
          <div className="popup-actions">
            <button type="button" className="button quiet small" onClick={onCancel}>
              {cancelLabel}
            </button>
            <button
              type="submit"
              data-confirm
              className={`button small ${destructive ? "danger" : "primary"}`}
              disabled={busy}
            >
              {confirmLabel}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

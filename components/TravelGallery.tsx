"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

// `thumb` is the small copy shown in the mosaic; `src` is the full photo,
// loaded only when it's opened large.
export type TravelPhoto = { src: string; thumb?: string; caption: string; width?: number; height?: number };

// The travel photos as a mosaic that keeps each photo's own shape (no
// cropping). Clicking one opens it large with its caption; the arrow
// keys or buttons move between photos, Escape or the dimmed page closes.
export default function TravelGallery({ photos }: { photos: TravelPhoto[] }) {
  const [open, setOpen] = useState<number | null>(null);
  const opener = useRef<HTMLButtonElement | null>(null);
  const closeButton = useRef<HTMLButtonElement>(null);

  function close() {
    setOpen(null);
    // Back to the photo that was opened, so keyboard users don't lose
    // their place.
    opener.current?.focus();
  }

  const step = (by: number) => setOpen((index) => (index === null ? null : (index + by + photos.length) % photos.length));

  useEffect(() => {
    if (open === null) return;
    closeButton.current?.focus();
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") close();
      if (event.key === "ArrowRight") step(1);
      if (event.key === "ArrowLeft") step(-1);
    }
    document.addEventListener("keydown", onKey);
    // The page behind shouldn't scroll while a photo is open.
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
    };
    // close and step only use state setters and refs.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open === null]);

  const current = open === null ? null : photos[open];

  return (
    <>
      <ul className="travel-mosaic">
        {photos.map((photo, index) => (
          <li key={photo.src}>
            <button
              type="button"
              className="travel-tile"
              onClick={(event) => {
                opener.current = event.currentTarget;
                setOpen(index);
              }}
              aria-label={`${photo.caption}: view larger`}
            >
              <img src={photo.thumb ?? photo.src} alt={photo.caption} width={photo.width} height={photo.height} loading="lazy" decoding="async" />
            </button>
          </li>
        ))}
      </ul>

      {/* Rendered into <body>, not inside the section: while the section
          fades in it's moved with a transform, which would trap a fixed
          overlay inside it instead of covering the window. */}
      {current &&
        open !== null &&
        createPortal(
        <div
          className="lightbox-dim"
          onMouseDown={(event) => event.target === event.currentTarget && close()}
          role="dialog"
          aria-modal="true"
          aria-label={current.caption}
        >
          <figure className="lightbox">
            <img src={current.src} alt={current.caption} width={current.width} height={current.height} />
            <figcaption>
              <span>{current.caption}</span>
              <span className="lightbox-count">
                {open + 1} of {photos.length}
              </span>
            </figcaption>
          </figure>
          <div className="lightbox-controls">
            <button type="button" className="lightbox-button" onClick={() => step(-1)} aria-label="Previous photo" title="Previous photo">
              ‹
            </button>
            <button type="button" className="lightbox-button" onClick={() => step(1)} aria-label="Next photo" title="Next photo">
              ›
            </button>
            <button type="button" className="lightbox-button" onClick={close} ref={closeButton} aria-label="Close" title="Close">
              ×
            </button>
          </div>
        </div>,
          document.body,
        )}
    </>
  );
}

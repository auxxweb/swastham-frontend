import { useCallback, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { imageInfo } from "../../lib/images.js";
import Picture from "./Picture.jsx";
import { ArrowLeft, ArrowRight, CloseIcon } from "./Icons.jsx";

/** Full-screen image viewer: Esc closes, ←/→ navigate, focus is trapped. */
export default function Lightbox({ items, index, onClose, onIndex }) {
  const ref = useRef(null);
  const closeRef = useRef(null);
  const prev = useCallback(() => onIndex((index - 1 + items.length) % items.length), [index, items.length, onIndex]);
  const next = useCallback(() => onIndex((index + 1) % items.length), [index, items.length, onIndex]);

  useEffect(() => {
    const last = document.activeElement;
    closeRef.current?.focus();
    const prevOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = prevOverflow;
      last?.focus?.();
    };
  }, []);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowLeft") prev();
      else if (e.key === "ArrowRight") next();
      else if (e.key === "Tab") {
        const f = ref.current.querySelectorAll("button");
        const first = f[0];
        const lastEl = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          lastEl.focus();
        } else if (!e.shiftKey && document.activeElement === lastEl) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose, prev, next]);

  // Touch swipe
  const touch = useRef(null);
  const item = items[index];
  const imgRef = item && typeof item === "object" && "image" in item ? item.image : item;
  const caption = (item && typeof item === "object" && item.caption) || imageInfo(imgRef)?.caption || "";


  return createPortal(
    <div
      className="lightbox"
      role="dialog"
      aria-modal="true"
      aria-label="Image viewer"
      ref={ref}
      onTouchStart={(e) => (touch.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touch.current == null) return;
        const dx = e.changedTouches[0].clientX - touch.current;
        if (Math.abs(dx) > 50) (dx > 0 ? prev : next)();
        touch.current = null;
      }}
    >
      <div className="lightbox__bar">
        <span aria-live="polite">
          {index + 1} / {items.length}
        </span>
        <button ref={closeRef} className="icon-btn" onClick={onClose} aria-label="Close image viewer">
          <CloseIcon />
        </button>
      </div>
      <div className="lightbox__stage" onClick={(e) => e.target === e.currentTarget && onClose()}>
        <Picture key={index} name={imgRef} sizes="(min-width: 1200px) 1200px, 100vw" priority />
        {items.length > 1 && (
          <>
            <button className="icon-btn lightbox__nav lightbox__nav--prev" onClick={prev} aria-label="Previous image">
              <ArrowLeft />
            </button>
            <button className="icon-btn lightbox__nav lightbox__nav--next" onClick={next} aria-label="Next image">
              <ArrowRight />
            </button>
          </>
        )}
      </div>
      <p className="lightbox__caption">{caption}</p>
    </div>,
    document.body
  );
}

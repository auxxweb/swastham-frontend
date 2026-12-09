import { useMemo, useState } from "react";
import { useContent } from "../../hooks/useContent.js";
import Lightbox from "../ui/Lightbox.jsx";
import Picture from "../ui/Picture.jsx";

/** Filterable gallery grid with a keyboard-accessible lightbox. */
export default function Gallery({ limit, featuredOnly = false }) {
  const { gallery } = useContent();
  const [cat, setCat] = useState("all");
  const [open, setOpen] = useState(-1);
  const all = useMemo(() => {
    const f = featuredOnly ? gallery.items.filter((x) => x.featured) : gallery.items;
    return f.length ? f : gallery.items;
  }, [gallery.items, featuredOnly]);
  const list = useMemo(() => {
    const l = cat === "all" ? all : all.filter((x) => x.category === cat);
    return limit ? l.slice(0, limit) : l;
  }, [cat, limit, all]);
  const cats = gallery.categories.filter((c) => c.id === "all" || all.some((x) => x.category === c.id));
  if (!all.length) return null;

  return (
    <>
      {cats.length > 2 && (
        <div className="filters" role="group" aria-label="Filter gallery by room">
          {cats.map((c) => (
            <button key={c.id} className="filter-btn" aria-pressed={cat === c.id} onClick={() => setCat(c.id)}>
              {c.label}
            </button>
          ))}
        </div>
      )}
      <ul className="gallery" role="list">
        {list.map((im, i) => (
          <li key={im.id || i} className="gallery__item" style={{ animationDelay: `${(i % 6) * 60}ms` }}>
            <button className="gallery__btn" onClick={() => setOpen(i)} aria-label={`View larger: ${im.caption}`}>
              <Picture name={im.image} hover sizes="(min-width: 1100px) 33vw, (min-width: 640px) 50vw, 100vw" />
              <span className="gallery__cap">
                <span className="tag">{gallery.categories.find((c) => c.id === im.category)?.label}</span>
                <span className="gallery__title">{im.caption}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
      <p className="sr-only" aria-live="polite">
        Showing {list.length} images
      </p>
      {open >= 0 && <Lightbox items={list.map((x) => ({ image: x.image, caption: x.caption }))} index={open} onIndex={setOpen} onClose={() => setOpen(-1)} />}
    </>
  );
}

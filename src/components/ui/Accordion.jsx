import { useId, useState } from "react";

/** Accessible accordion (button + region, aria-expanded/controls). */
export default function Accordion({ items, numbered = true, defaultOpen = 0 }) {
  const [open, setOpen] = useState(defaultOpen);
  const uid = useId();
  return (
    <div className="accordion">
      {items.map((it, i) => {
        const isOpen = open === i;
        const bid = `${uid}-b${i}`;
        const pid = `${uid}-p${i}`;
        return (
          <div className="accordion__item" key={it.q}>
            <h3 style={{ margin: 0, font: "inherit" }}>
              <button
                id={bid}
                className="accordion__trigger"
                aria-expanded={isOpen}
                aria-controls={pid}
                onClick={() => setOpen(isOpen ? -1 : i)}
              >
                {numbered && <span className="accordion__n">{String(i + 1).padStart(2, "0")}</span>}
                <span className="accordion__q">{it.q}</span>
                <span className="accordion__icon" aria-hidden="true" />
              </button>
            </h3>
            <div id={pid} role="region" aria-labelledby={bid} className="accordion__panel" data-open={isOpen} inert={!isOpen ? true : undefined}>
              <div>
                <p className="accordion__answer">{it.a}</p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

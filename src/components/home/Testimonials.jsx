import { useState } from "react";
import { useContent } from "../../hooks/useContent.js";
import { ArrowLeft, ArrowRight } from "../ui/Icons.jsx";
import { Reveal } from "../ui/Reveal.jsx";

/** Editorial quote carousel. Only real testimonials, exactly as customers gave them. */
export default function Testimonials({ title }) {
  const { home, homeTestimonials } = useContent();
  const list = homeTestimonials();
  const [i, setI] = useState(0);
  const n = list.length;
  if (!n) return null;
  const at = i % n;
  const go = (d) => setI((x) => (x + d + n) % n);
  return (
    <section className="section quotes" aria-roledescription="carousel" aria-labelledby="quotes-title">
      <div className="container quotes__grid">
        <div className="quotes__head">
          <Reveal>
            <p className="eyebrow">{home.testimonials.eyebrow}</p>
          </Reveal>
          <Reveal delay={80}>
            <h2 id="quotes-title" className="h3" style={{ marginTop: "1.25rem" }}>
              {title ?? home.testimonials.heading}
            </h2>
          </Reveal>
          {n > 1 && (
            <Reveal delay={160} className="quotes__controls">
              <button className="icon-btn" onClick={() => go(-1)} aria-label="Previous testimonial">
                <ArrowLeft />
              </button>
              <span className="quotes__count" aria-hidden="true">
                <span>{String(at + 1).padStart(2, "0")}</span> / {String(n).padStart(2, "0")}
              </span>
              <button className="icon-btn" onClick={() => go(1)} aria-label="Next testimonial">
                <ArrowRight />
              </button>
            </Reveal>
          )}
        </div>
        <Reveal delay={120} className="quotes__stage" aria-live="polite">
          {list.map((t, k) => (
            <figure key={t.id || t.name} className={`quote${k === at ? " is-active" : ""}`} aria-hidden={k !== at} role="group" aria-roledescription="slide" aria-label={`${k + 1} of ${n}`}>
              <span className="quote__mark" aria-hidden="true">
                “
              </span>
              <blockquote>
                <p>{t.quote}</p>
              </blockquote>
              <figcaption>
                <strong>{t.name}</strong>
                <span>{t.role}</span>
              </figcaption>
            </figure>
          ))}
        </Reveal>
      </div>
    </section>
  );
}

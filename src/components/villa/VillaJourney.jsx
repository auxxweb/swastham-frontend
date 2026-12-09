import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { sceneAt, villaJourney } from "../../config/villaJourney.js";
import { useContent } from "../../hooks/useContent.js";
import { loadGsap, useReducedMotion } from "../../lib/motion.js";

/**
 * The villa journey is fixed in code (config/villaJourney.js): text, timings,
 * frames and buttons are not managed in Swastam Studio.
 */
function useVilla() {
  const { linkProps } = useContent();
  return {
    scenes: villaJourney.scenes,
    primary: { label: "Explore Our Projects", link: "/projects/" },
    secondary: { label: "Start Your Project", link: "/contact/" },
    linkProps,
  };
}

function CtaLink({ b, className, tabIndex, linkProps, children }) {
  const p = linkProps(b.link);
  return p.to ? (
    <Link to={p.to} className={className} tabIndex={tabIndex}>
      {children}
    </Link>
  ) : (
    <a href={p.href} className={className} tabIndex={tabIndex} target="_blank" rel="noopener noreferrer">
      {children}
    </a>
  );
}

function isLowPower() {
  if (typeof navigator === "undefined") return false;
  const conn = navigator.connection;
  return !!(conn && (conn.saveData || /(^|-)2g$/.test(conn.effectiveType || ""))) || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2);
}

/**
 * "From Structure to Soul" — scroll-controlled villa journey.
 * Pins a full-screen canvas while the visitor scrolls through ten chapters.
 */
export default function VillaJourney() {
  const reduced = useReducedMotion();
  const [lite, setLite] = useState(false);
  const villa = useVilla();
  useEffect(() => setLite(reduced || isLowPower()), [reduced]);
  return lite ? <LiteJourney villa={villa} /> : <PinnedJourney villa={villa} />;
}

function PinnedJourney({ villa }) {
  const { scenes } = villa;
  const sectionRef = useRef(null);
  const canvasRef = useRef(null);
  const railRef = useRef(null);
  const [active, setActive] = useState(0);
  const [load, setLoad] = useState(null); // null = not started, 0..1
  const [mode, setMode] = useState(null);
  const [failed, setFailed] = useState(false);
  const activeRef = useRef(0);

  useEffect(() => {
    const section = sectionRef.current;
    let renderer;
    let tween;
    let ro;
    let disposed = false;

    async function start() {
      setLoad(0);
      try {
        const [{ createJourneyRenderer }, { gsap }] = await Promise.all([import("../../animation/villa/renderer.js"), loadGsap()]);
        if (disposed) return;
        renderer = createJourneyRenderer(canvasRef.current, { onProgress: setLoad, onModeChange: setMode });
        renderer.resize();
        ro = new ResizeObserver(() => renderer.resize());
        ro.observe(canvasRef.current);

        const proxy = { p: 0 };
        tween = gsap.to(proxy, {
          p: 1,
          ease: "none",
          scrollTrigger: {
            trigger: section,
            start: "top top",
            end: "bottom bottom",
            scrub: villaJourney.scrub,
            invalidateOnRefresh: true,
            onToggle: (self) => window.dispatchEvent(new CustomEvent("villa:active", { detail: self.isActive })),
          },
          onUpdate: () => {
            const p = proxy.p;
            renderer.render(p);
            if (railRef.current) railRef.current.style.transform = `scaleY(${p})`;
            const i = sceneAt(p);
            if (i !== activeRef.current) {
              activeRef.current = i;
              setActive(i);
            }
          },
        });
        renderer.render(0);
      } catch (e) {
        console.error("Villa journey failed to start", e);
        setFailed(true);
      }
    }

    // Only boot when the section approaches the viewport.
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          io.disconnect();
          start();
        }
      },
      { rootMargin: "150% 0px" }
    );
    io.observe(section);

    return () => {
      disposed = true;
      io.disconnect();
      ro?.disconnect();
      tween?.scrollTrigger?.kill();
      tween?.kill();
      renderer?.dispose();
      window.dispatchEvent(new CustomEvent("villa:active", { detail: false }));
    };
  }, []);

  function jumpTo(i) {
    const s = sectionRef.current;
    const top = s.getBoundingClientRect().top + window.scrollY;
    const dist = s.offsetHeight - window.innerHeight;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: top + dist * (scenes[i].start + 0.004), behavior: reduce ? "auto" : "smooth" });
  }

  function skip() {
    const next = document.getElementById("after-journey");
    next?.scrollIntoView({ behavior: "auto" });
    next?.focus({ preventScroll: true });
  }

  if (failed) return <LiteJourney villa={villa} />;

  const scene = scenes[active];
  return (
    <section
      ref={sectionRef}
      className="villa"
      style={{ "--len-d": villaJourney.scrollLength.desktop, "--len-m": villaJourney.scrollLength.mobile }}
      aria-labelledby="villa-title"
    >
      <div className="villa__sticky">
        <canvas ref={canvasRef} className="villa__canvas" role="img" aria-label={`Illustrated villa journey, chapter ${active + 1} of ${scenes.length}: ${scene.describe}`} />

        <div className={`villa__shade${scene.final ? " is-final" : ""}`} aria-hidden="true" />

        <h2 id="villa-title" className="sr-only">
          From structure to soul — a journey through a home, from construction to completion
        </h2>

        <div className="villa__captions container">
          {scenes.map((s, i) => (
            <div
              key={s.id}
              className={`villa__caption${i === active ? " is-active" : ""}${s.final ? " villa__caption--final" : ""}`}
              aria-hidden={s.final ? i !== active : true}
            >
              {s.final ? (
                <>
                  <p className="villa__brand">Swastam Interiors</p>
                  <p className="villa__title villa__title--final">{s.title}</p>
                  <p className="villa__text">{s.text}</p>
                  <div className="btn-row villa__ctas">
                    <CtaLink b={villa.primary} linkProps={villa.linkProps} className="btn btn--light" tabIndex={i === active ? 0 : -1}>
                      <span>{villa.primary.label}</span>
                      <span className="btn__arrow" />
                    </CtaLink>
                    <CtaLink b={villa.secondary} linkProps={villa.linkProps} className="btn btn--outline-light" tabIndex={i === active ? 0 : -1}>
                      <span>{villa.secondary.label}</span>
                    </CtaLink>
                  </div>
                </>
              ) : (
                <>
                  {s.kicker && <p className="villa__kicker">{s.kicker}</p>}
                  {s.title && <p className="villa__title">{s.title}</p>}
                  {s.text && <p className="villa__text">{s.text}</p>}
                  {s.id === "kitchen" && (
                    <ul className="villa__parts">
                      <li>Carcass</li>
                      <li>Drawer</li>
                      <li>Shutter</li>
                      <li>Hardware</li>
                    </ul>
                  )}
                </>
              )}
            </div>
          ))}
          {active === 0 && (
            <p className="villa__hint" aria-hidden="true">
              <span className="villa__hint-line" />
              Scroll to build the home
            </p>
          )}
        </div>

        <nav className="villa__rail" aria-label="Villa journey chapters">
          <div className="villa__rail-track" aria-hidden="true">
            <div ref={railRef} className="villa__rail-fill" />
          </div>
          <ol>
            {scenes.map((s, i) => (
              <li key={s.id}>
                <button type="button" className={i === active ? "is-active" : i < active ? "is-done" : ""} onClick={() => jumpTo(i)} aria-current={i === active ? "step" : undefined}>
                  <span className="villa__rail-n">{String(i + 1).padStart(2, "0")}</span>
                  <span className="villa__rail-label">{s.label}</span>
                </button>
              </li>
            ))}
          </ol>
        </nav>

        <div className="villa__meta">
          {load !== null && load < 1 && (
            <p className="villa__loading" role="status">
              Preparing the journey… {Math.round(load * 100)}%
            </p>
          )}
          {mode === "procedural" && <p className="villa__note">Illustrative visualisation</p>}
          <button type="button" className="villa__skip" onClick={skip}>
            Skip the journey
          </button>
        </div>

        <p className="sr-only" aria-live="polite">
          Chapter {active + 1} of {scenes.length}: {scene.label}. {scene.title}
        </p>
      </div>
      <ChapterList scenes={scenes} />
    </section>
  );
}

/** Text version of every chapter — visible without JS, read by assistive tech. */
function ChapterList({ scenes }) {
  return (
    <ol className="villa__chapters">
      {scenes.map((s, i) => (
        <li key={s.id}>
          <span className="num">{String(i + 1).padStart(2, "0")}</span> <strong>{s.label}.</strong> {s.title} {s.describe}
        </li>
      ))}
    </ol>
  );
}

/** Reduced-motion / low-power alternative: four still moments, no pinning. */
function LiteJourney({ villa }) {
  const refs = useRef([]);
  const moments = [
    { p: 0.02, label: "Structure", text: "Every beautiful home begins with a vision." },
    { p: 0.337, label: "Living", text: "Designed around the way you live." },
    { p: 0.49, label: "Kitchen", text: "Crafted with precision. Designed for everyday living." },
    { p: 0.985, label: "Home", text: "A house becomes a home." },
  ];
  useEffect(() => {
    let cancelled = false;
    import("../../animation/villa/renderer.js").then(({ createJourneyRenderer }) => {
      if (cancelled) return;
      refs.current.forEach((c, i) => {
        if (!c) return;
        const r = createJourneyRenderer(c);
        r.resize();
        r.render(moments[i].p);
      });
    });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <section className="section section--dark villa-lite" aria-labelledby="villa-lite-title">
      <div className="container">
        <p className="eyebrow">From structure to soul</p>
        <h2 id="villa-lite-title" className="h2" style={{ marginTop: "1.25rem", maxWidth: "18ch" }}>
          A house becomes a home.
        </h2>
        <p className="lead" style={{ marginTop: "1.25rem" }}>
          Thoughtfully designed. Precisely crafted. Beautifully lived.
        </p>
        <div className="villa-lite__grid">
          {moments.map((m, i) => (
            <figure key={m.label}>
              <canvas ref={(el) => (refs.current[i] = el)} role="img" aria-label={`Illustration: ${m.label} — ${m.text}`} />
              <figcaption>
                <span className="num">{String(i + 1).padStart(2, "0")}</span> {m.label} — {m.text}
              </figcaption>
            </figure>
          ))}
        </div>
        <div className="btn-row" style={{ marginTop: "2.5rem" }}>
          <CtaLink b={villa.primary} linkProps={villa.linkProps} className="btn btn--light">
            <span>{villa.primary.label}</span>
            <span className="btn__arrow" />
          </CtaLink>
          <CtaLink b={villa.secondary} linkProps={villa.linkProps} className="btn btn--outline-light">
            <span>{villa.secondary.label}</span>
          </CtaLink>
        </div>
      </div>
    </section>
  );
}

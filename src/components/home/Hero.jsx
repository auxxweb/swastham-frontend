import { useEffect, useRef } from "react";
import { useContent } from "../../hooks/useContent.js";
import { loadGsap } from "../../lib/motion.js";
import Button from "../ui/Button.jsx";
import Picture from "../ui/Picture.jsx";
import { Reveal, SplitText } from "../ui/Reveal.jsx";

export default function Hero() {
  const { home, company, linkProps } = useContent();
  const h = home.hero;
  const mediaRef = useRef(null);
  const sectionRef = useRef(null);

  // Gentle parallax + fade as the hero scrolls away.
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let ctx;
    loadGsap().then(({ gsap }) => {
      if (!sectionRef.current) return;
      ctx = gsap.context(() => {
        gsap.to(mediaRef.current, {
          yPercent: 14,
          ease: "none",
          scrollTrigger: { trigger: sectionRef.current, start: "top top", end: "bottom top", scrub: true },
        });
        gsap.to(".hero__content", {
          opacity: 0,
          y: -40,
          ease: "none",
          scrollTrigger: { trigger: sectionRef.current, start: "35% top", end: "85% top", scrub: true },
        });
      }, sectionRef);
    });
    return () => ctx?.revert();
  }, []);

  return (
    <section id="home-hero" ref={sectionRef} className={`hero on-dark${h.align === "center" ? " hero--center" : ""}`} aria-labelledby="hero-title">
      <div className="hero__media" ref={mediaRef}>
        <Picture name={h.image} priority sizes="100vw" alt="" className="hero__pic" position="62% 50%" />
        {h.video && <video className="hero__video" src={h.video} autoPlay muted loop playsInline preload="none" aria-hidden="true" />}
      </div>
      <div className="hero__veil" aria-hidden="true" />
      <div className="container hero__content">
        <SplitText as="h1" id="hero-title" text={h.heading} className="hero__title" italic={h.italic} delay={150} />
        {h.description && (
          <Reveal delay={550}>
            <p className="hero__lead">{h.description}</p>
          </Reveal>
        )}
        <Reveal delay={750} className="btn-row hero__ctas">
          {h.primary && (
            <Button {...linkProps(h.primary.link)} variant="light">
              {h.primary.label}
            </Button>
          )}
          {h.secondary && (
            <Button {...linkProps(h.secondary.link)} variant="outline-light" arrow={false}>
              {h.secondary.label}
            </Button>
          )}
        </Reveal>
      </div>
      <div className="container hero__foot" aria-hidden="true">
        <span>{company.legalName}</span>
        <span className="hero__steps">
          Design <i /> Manufacture <i /> Install
        </span>
        <span className="hero__scroll">
          Scroll <span className="hero__scroll-line" />
        </span>
      </div>
    </section>
  );
}

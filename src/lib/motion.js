import { useEffect, useRef, useState, useSyncExternalStore } from "react";

/** Shared IntersectionObserver: adds `.is-in` once an element enters view. */
let io = null;
const callbacks = new WeakMap();

function getIO() {
  if (io || typeof window === "undefined") return io;
  io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        // Also reveal anything already above the viewport (jumped past via a
        // hash link or fast scroll) so it is never left invisible.
        if (e.isIntersecting || e.boundingClientRect.bottom < 0) {
          const cb = callbacks.get(e.target);
          cb?.();
          io.unobserve(e.target);
          callbacks.delete(e.target);
        }
      }
    },
    { rootMargin: "0px 0px -12% 0px", threshold: 0.01 }
  );
  return io;
}

export function useInView(ref, enabled = true) {
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || !enabled) return;
    const o = getIO();
    callbacks.set(el, () => setInView(true));
    o.observe(el);
    return () => {
      o.unobserve(el);
      callbacks.delete(el);
    };
  }, [ref, enabled]);
  return inView;
}

/** Applies a reveal class pair to any element. */
export function useReveal() {
  const ref = useRef(null);
  const inView = useInView(ref);
  return [ref, inView ? " is-in" : ""];
}

function subscribeRM(cb) {
  const m = window.matchMedia("(prefers-reduced-motion: reduce)");
  m.addEventListener("change", cb);
  return () => m.removeEventListener("change", cb);
}

export function useReducedMotion() {
  return useSyncExternalStore(
    subscribeRM,
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false
  );
}

export function useMediaQuery(q) {
  return useSyncExternalStore(
    (cb) => {
      const m = window.matchMedia(q);
      m.addEventListener("change", cb);
      return () => m.removeEventListener("change", cb);
    },
    () => window.matchMedia(q).matches,
    () => false
  );
}

/** Lazy GSAP + ScrollTrigger (client only, loaded on first use). */
let gsapPromise = null;
export function loadGsap() {
  gsapPromise ??= Promise.all([import("gsap"), import("gsap/ScrollTrigger")]).then(([g, st]) => {
    const gsap = g.gsap || g.default;
    const ScrollTrigger = st.ScrollTrigger || st.default;
    gsap.registerPlugin(ScrollTrigger);
    gsap.defaults({ ease: "power3.out" });
    return { gsap, ScrollTrigger };
  });
  return gsapPromise;
}

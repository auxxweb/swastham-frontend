/**
 * Journey renderer (lazy-loaded chunk).
 * Chooses the rendered image sequence when frames exist for this device class,
 * otherwise the procedural illustration. Same interface either way.
 */
import { villaJourney } from "../../config/villaJourney.js";
import { FrameSequence } from "./FrameSequence.js";
import { VillaScene } from "./villaScene.js";

export function createJourneyRenderer(canvas, { onProgress, onModeChange } = {}) {
  const ctx = canvas.getContext("2d", { alpha: false });
  const cfg = villaJourney.frames;
  const isMobile = () => window.innerWidth < cfg.mobileBreakpoint;
  // A CMS frame manifest (bulk-uploaded to Cloudinary) wins over the bundled set.
  const set = isMobile() ? cfg.mobile : cfg.desktop;

  let W = 1;
  let H = 1;
  let dpr = 1;
  let lastP = 0;
  let mode = set.count > 0 ? "frames" : "procedural";
  let seq = null;
  const scene = new VillaScene(ctx, villaJourney.scenes);

  if (mode === "frames") {
    seq = new FrameSequence({
      count: set.count,
      path: set.path,
      preloadAhead: cfg.preloadAhead,
      preloadBehind: cfg.preloadBehind,
      concurrency: cfg.concurrency,
      onProgress: (v) => {
        onProgress?.(v);
        render(lastP);
      },
      onFatal: () => {
        // Graceful failover to the illustration.
        seq.dispose();
        seq = null;
        mode = "procedural";
        onModeChange?.(mode);
        onProgress?.(1);
        render(lastP);
      },
    });
    seq.prime();
  } else {
    onProgress?.(1);
  }
  onModeChange?.(mode);

  function resize() {
    const rect = canvas.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, isMobile() ? 1.5 : 2);
    W = Math.max(1, rect.width);
    H = Math.max(1, rect.height);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    scene.resize(W, H);
    render(lastP);
  }

  function render(p) {
    lastP = p;
    if (mode === "frames" && seq) {
      const idx = Math.min(set.count - 1, Math.max(0, Math.round(p * (set.count - 1))));
      seq.seek(idx);
      ctx.fillStyle = "#1f1c19";
      ctx.fillRect(0, 0, W, H);
      seq.draw(ctx, idx, W, H);
    } else {
      scene.render(p);
    }
  }

  return {
    get mode() {
      return mode;
    },
    resize,
    render,
    dispose() {
      seq?.dispose();
    },
  };
}

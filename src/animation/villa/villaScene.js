/**
 * Procedural "From Structure to Soul" illustration.
 *
 * A continuous, single-geometry villa: the facade at z = 0, then an enfilade of
 * rooms (entrance → foyer → living → dining → kitchen → corridor → bedroom →
 * bath). Every room exists in a raw construction state and a finished state.
 *
 * Camera choreography per room (see PLAN):
 *   1. walk in through the doorway,
 *   2. "build" view — stand just inside and pan left → right while the room is
 *      finished, so every wall's transformation is in frame,
 *   3. "tour" — move to a good vantage point and turn a full 360° around the
 *      finished room, then walk on to the next doorway.
 *
 * This is a stylised architectural illustration — the final photoreal Blender
 * frames replace it via config/villaJourney.js.
 */
import { Engine, cameraAt, clamp01, lerp, mix, rgba, shade, smooth, win } from "./engine.js";

// ── Palette ────────────────────────────────────────────────────────────────
const C = {
  concrete: [156, 152, 146],
  concreteD: [132, 128, 122],
  screed: [138, 134, 127],
  slab: [124, 121, 116],
  block: [170, 120, 96], // laterite blockwork (raw)
  wall: [239, 233, 223],
  wallWarm: [232, 222, 207],
  ceil: [246, 242, 235],
  marble: [234, 228, 218],
  vein: [214, 206, 194],
  oak: [178, 136, 96],
  walnut: [116, 82, 56],
  walnutD: [86, 60, 42],
  charcoal: [48, 46, 43],
  stone: [150, 146, 140],
  champagne: [200, 182, 159],
  sand: [226, 214, 196],
  fabric: [210, 202, 190],
  fabricD: [168, 158, 145],
  sage: [160, 174, 152],
  olive: [176, 170, 128],
  brass: [196, 164, 112],
  glass: [176, 196, 204],
  ivory: [246, 242, 235],
  tile: [222, 214, 202],
  white: [250, 249, 246],
  leaf: [92, 118, 80],
  leafD: [66, 90, 58],
  leafL: [122, 148, 98],
  terracotta: [168, 98, 70],
  rust: [184, 120, 84],
  ink: [62, 74, 84],
  soil: [138, 116, 92],
  grass: [126, 146, 96],
  path: [206, 196, 182],
  sky: [204, 220, 230],
  warm: [255, 196, 128],
  warmSoft: [255, 222, 176],
  rawLight: [214, 224, 236],
};

const LINE_RAW = "rgba(58,52,46,0.55)";
const TAU = Math.PI * 2;

// ── Rooms (world coordinates, metres) ─────────────────────────────────────
// hole = opening in the back wall leading to the next room: [x0, x1, height].
const ROOMS = [
  { id: "entrance", x0: -2, x1: 2, z0: 0, z1: 3.6, h: 3.2, hole: [-0.9, 0.9, 2.7], floor: "marble" },
  { id: "foyer", x0: -1.6, x1: 1.6, z0: 3.6, z1: 10, h: 3.2, hole: [-1.1, 1.1, 2.8], floor: "marble" },
  { id: "living", x0: -4.5, x1: 4.5, z0: 10, z1: 19, h: 3.4, hole: [0.2, 2.8, 2.8], floor: "marble", falseCeiling: true },
  { id: "dining", x0: -2, x1: 5, z0: 19, z1: 25, h: 3.4, hole: [0.7, 2.3, 2.8], floor: "marble", falseCeiling: true },
  { id: "kitchen", x0: -1.5, x1: 4.5, z0: 25, z1: 31.5, h: 3.2, hole: [2.5, 3.9, 2.6], floor: "tile" },
  { id: "corridor", x0: 2, x1: 4.4, z0: 31.5, z1: 37, h: 3.1, hole: [2.6, 3.8, 2.6], floor: "oak" },
  { id: "bedroom", x0: -1, x1: 7, z0: 37, z1: 45, h: 3.3, hole: [5.3, 6.5, 2.5], floor: "oak", falseCeiling: true },
  { id: "bathroom", x0: 4.2, x1: 7.8, z0: 45, z1: 49.5, h: 3, hole: null, floor: "stone" },
];
const FRONT_DOOR = [-0.8, 0.8, 2.8];
const frontHole = (i) => (i === 0 ? FRONT_DOOR : ROOMS[i - 1].hole);

// ── Camera choreography ───────────────────────────────────────────────────
// Fractions are of each room's chapter (config/villaJourney.js).
//   walkIn   — arrive at the build viewpoint
//   buildEnd — room fully finished (camera pans `pan` [from, to] radians)
//   spin     — vantage point for the 360° tour (null = no tour, walk on)
const PLAN_DEFAULT = { walkIn: 0.1, buildEnd: 0.45, spinEnd: 0.93, pan: [-0.55, 0.55], spin: null };
const PLAN = {
  entrance: { walkIn: 0.3, buildEnd: 0.82, pan: [-0.75, 0.6] },
  foyer: { buildEnd: 0.8, pan: [-0.8, 0.8] },
  living: { pan: [-0.75, 0.55], spin: { x: 2.2, z: 14.4 } },
  dining: { pan: [-0.45, 0.6], spin: { x: 0.9, z: 22.1 } },
  kitchen: { pan: [-0.8, -0.05], spin: { x: 2.75, z: 28.4 } },
  corridor: { buildEnd: 0.78, pan: [-0.5, 0.5] },
  bedroom: { pan: [-0.6, 0.55], spin: { x: 4.7, z: 40.3 } },
  bathroom: { walkIn: 0.12, buildEnd: 0.5, spinEnd: 0.97, pan: [-0.45, 0.55], spin: { x: 5.8, z: 46.9 } },
};

const EYE = 1.6;
const PITCH_IN = -0.05;

function buildPlan(scenes) {
  const by = Object.fromEntries(scenes.map((s) => [s.id, s]));
  const keys = [
    { p: 0.0, x: 0.6, y: 1.9, z: -19, yaw: 0, pitch: 0.06 },
    { p: 0.05, x: 0.3, y: 1.75, z: -12, yaw: 0, pitch: 0.03 },
  ];
  const windows = {
    exterior: [by.exterior.start + 0.005, by.entrance.start + 0.02],
    final: [by.final.start, by.final.end],
  };
  const tours = {};
  let Y = 0;
  ROOMS.forEach((R, i) => {
    const sc = by[R.id];
    const L = sc.end - sc.start;
    const P = (f) => sc.start + f * L;
    const cfg = { ...PLAN_DEFAULT, ...PLAN[R.id] };
    const fh = frontHole(i);
    const doorX = (fh[0] + fh[1]) / 2;
    const vz = R.z0 + Math.min(0.75, (R.z1 - R.z0) * 0.16);
    const [a0, a1] = cfg.pan;

    if (i === 0) {
      keys.push({ p: sc.start, x: 0, y: 1.65, z: -4.6, yaw: 0, pitch: 0 });
      keys.push({ p: P(0.18), x: 0, y: 1.62, z: -0.9, yaw: 0, pitch: -0.02 });
    } else {
      keys.push({ p: sc.start, x: doorX, y: EYE, z: R.z0 + 0.02, yaw: Y, pitch: PITCH_IN });
    }
    keys.push({ p: P(cfg.walkIn), x: doorX, y: EYE, z: vz, yaw: Y + a0, pitch: PITCH_IN });
    keys.push({ p: P((cfg.walkIn + cfg.buildEnd) / 2), x: doorX, y: EYE, z: vz + 0.15, yaw: Y + (a0 + a1) / 2, pitch: PITCH_IN });
    keys.push({ p: P(cfg.buildEnd), x: doorX, y: EYE, z: vz + 0.3, yaw: Y + a1, pitch: PITCH_IN });
    windows[R.id] = [P(i === 0 ? 0.2 : cfg.walkIn * 0.4), P(cfg.buildEnd)];

    if (cfg.spin) {
      const t0 = cfg.buildEnd + 0.06;
      const t1 = cfg.spinEnd;
      const turn = TAU - a1; // finish facing forward (towards the next doorway)
      const N = 10;
      for (let k = 0; k <= N; k++) {
        const f = k / N;
        keys.push({ p: P(t0 + (t1 - t0) * f), x: cfg.spin.x, y: EYE, z: cfg.spin.z, yaw: Y + a1 + turn * f, pitch: PITCH_IN });
      }
      tours[R.id] = [P(t0), P(t1)];
      Y += TAU;
    }
    if (i === ROOMS.length - 1) {
      const last = keys[keys.length - 1];
      keys.push({ ...last, p: sc.end });
    }
  });
  return { keys, windows, tours };
}

const FINAL_KEYS = [
  { p: 0.87, x: 0, y: 1.65, z: -4.5, yaw: 0, pitch: 0 },
  { p: 0.94, x: 0.6, y: 2.2, z: -12, yaw: 0, pitch: 0.05 },
  { p: 1.0, x: 1, y: 2.6, z: -19.5, yaw: 0, pitch: 0.07 },
];

/** Keeps the interpolated camera inside rooms / doorways (spline overshoot guard). */
function clampCamera(cam) {
  if (cam.z < 0.05) return;
  const i = ROOMS.findIndex((r) => cam.z >= r.z0 && cam.z < r.z1);
  const R = ROOMS[i < 0 ? ROOMS.length - 1 : i];
  const m = 0.3;
  if (cam.z - R.z0 < 0.35) {
    const h = frontHole(ROOMS.indexOf(R));
    cam.x = Math.min(Math.max(cam.x, h[0] + 0.15), h[1] - 0.15);
  } else if (R.hole && R.z1 - cam.z < 0.35) {
    cam.x = Math.min(Math.max(cam.x, R.hole[0] + 0.15), R.hole[1] - 0.15);
  } else {
    cam.x = Math.min(Math.max(cam.x, R.x0 + m), R.x1 - m);
  }
  cam.z = Math.min(cam.z, ROOMS[ROOMS.length - 1].z1 - m);
}

// ── Geometry helpers ──────────────────────────────────────────────────────
function quadX(x, y0, y1, z0, z1) {
  return [[x, y0, z0], [x, y0, z1], [x, y1, z1], [x, y1, z0]];
}
function quadZ(z, x0, x1, y0, y1) {
  return [[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]];
}
function quadY(y, x0, x1, z0, z1) {
  return [[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]];
}

/**
 * A rectangle on a wall. `w` = { axis: "x" | "z", at, dir, a0, a1, b0, b1 }
 * where dir is +1 / −1 towards the room interior, a = along the wall, b = height.
 */
function wallRect(w, u0, u1, v0, v1, off = 0) {
  const a = lerp(w.a0, w.a1, u0);
  const b = lerp(w.a0, w.a1, u1);
  const y0 = lerp(w.b0, w.b1, v0);
  const y1 = lerp(w.b0, w.b1, v1);
  return w.axis === "z" ? quadZ(w.at + w.dir * off, a, b, y0, y1) : quadX(w.at + w.dir * off, y0, y1, a, b);
}
function wallCentre(w) {
  const a = (w.a0 + w.a1) / 2;
  const y = (w.b0 + w.b1) / 2;
  return w.axis === "z" ? [a, y, w.at] : [w.at, y, a];
}

export class VillaScene {
  constructor(ctx, scenes) {
    this.e = new Engine(ctx);
    this.ctx = ctx;
    const plan = buildPlan(scenes);
    this.keys = plan.keys;
    this.windows = plan.windows;
    this.tours = plan.tours;
  }

  resize(W, H) {
    this.W = W;
    this.H = H;
    this.e.setViewport(W, H);
    this.baseF = this.e.F;
  }

  /** Room finish progress (0 raw → 1 complete). */
  t(id, p) {
    const [a, b] = this.windows[id];
    return clamp01((p - a) / (b - a));
  }

  render(p) {
    const { e, ctx, W, H } = this;
    ctx.clearRect(0, 0, W, H);
    const finalMode = p >= this.windows.final[0];
    if (finalMode) {
      e.F = this.baseF;
      Object.assign(e.cam, cameraAt(FINAL_KEYS, p));
      this.drawExterior(p, 1, true);
      // Dip from the bathroom into the dusk exterior.
      const dip = 1 - win(p, this.windows.final[0], this.windows.final[0] + 0.025);
      if (dip > 0) {
        ctx.fillStyle = rgba(C.ivory, dip);
        ctx.fillRect(0, 0, W, H);
      }
    } else {
      Object.assign(e.cam, { pitch: 0, yaw: 0 }, cameraAt(this.keys, p));
      clampCamera(e.cam);
      if (e.cam.z < 0) {
        e.F = this.baseF;
        this.drawExterior(p, this.t("exterior", p), false);
      } else {
        // Wider lens indoors so a whole wall reads at once.
        e.F = this.baseF * 0.8;
        this.drawInterior(p);
      }
      const out = win(p, this.windows.final[0] - 0.018, this.windows.final[0]);
      if (out > 0) {
        ctx.fillStyle = rgba(C.ivory, out);
        ctx.fillRect(0, 0, W, H);
      }
    }
    this.grade(p, finalMode);
  }

  /** Global colour grade: cool & flat while raw, warm when finished. */
  grade(p, finalMode) {
    const { ctx, W, H } = this;
    const warmth = finalMode ? 0.5 : clamp01((p - 0.1) / 0.7) * 0.35;
    if (warmth > 0) {
      ctx.globalCompositeOperation = "soft-light";
      ctx.fillStyle = rgba([255, 200, 140], warmth);
      ctx.fillRect(0, 0, W, H);
      ctx.globalCompositeOperation = "source-over";
    }
    const v = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.35, W / 2, H / 2, Math.max(W, H) * 0.8);
    v.addColorStop(0, "rgba(20,16,12,0)");
    v.addColorStop(1, `rgba(20,16,12,${finalMode ? 0.5 : 0.28})`);
    ctx.fillStyle = v;
    ctx.fillRect(0, 0, W, H);
  }

  // ── Exterior ─────────────────────────────────────────────────────────────
  drawExterior(p, t, dusk) {
    const { e, ctx, W, H } = this;
    const sky = ctx.createLinearGradient(0, 0, 0, H);
    if (dusk) {
      sky.addColorStop(0, "#26304a");
      sky.addColorStop(0.45, "#6a6178");
      sky.addColorStop(0.75, "#d79c74");
      sky.addColorStop(1, "#f0c79a");
    } else {
      sky.addColorStop(0, "#b9cad6");
      sky.addColorStop(0.6, "#e4e6e2");
      sky.addColorStop(1, "#f1ebe1");
    }
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);
    e.fog = dusk ? [120, 112, 128] : [226, 228, 226];
    e.fogAmount = 0.5;
    e.fogDist = 120;

    const land = win(t, 0.45, 0.95);
    e.poly(quadY(0, -200, 200, -200, 200), mix(C.soil, C.grass, land), 1);
    e.poly(quadY(0.01, -1, 1, -60, 0), mix(C.soil, C.path, win(t, 0.35, 0.7)), 1);
    for (let i = -6; i <= 6; i++) {
      const x = i * 9 + (i % 2) * 3;
      e.disc([x, 3.2 + (i % 3) * 0.6, 60 + (i % 2) * 8], 5 + (i % 3), dusk ? [58, 66, 62] : [138, 156, 128], 1);
    }

    // Through the doorway: the interior (only when the door is open)
    const es = this.windows.exterior[1] - 0.02;
    const door = win(p, es + 0.004, es + 0.03);
    if (door > 0.01 || dusk) this.drawChainFrom(0, p, 3);

    // Door leaf (hinged on the left, swings inward)
    const ang = (dusk ? 0.35 : door) * 1.7;
    const hx = -0.8;
    const leafW = 1.6;
    const leaf = [
      [hx, 0, 0.02],
      [hx + leafW * Math.cos(ang), 0, 0.02 + leafW * Math.sin(ang)],
      [hx + leafW * Math.cos(ang), 2.8, 0.02 + leafW * Math.sin(ang)],
      [hx, 2.8, 0.02],
    ];
    e.poly(leaf, mix(C.concreteD, C.walnut, win(t, 0.4, 0.8)), 1);
    if (t > 0.5) e.line([hx + leafW * Math.cos(ang) - 0.12, 0.9, 0.02 + leafW * Math.sin(ang)], [hx + leafW * Math.cos(ang) - 0.12, 1.7, 0.02 + leafW * Math.sin(ang)], rgba(C.brass), 2, win(t, 0.6, 0.9));

    // Facade
    const fin = win(t, 0.1, 0.55);
    const wallC = mix(C.concrete, C.ivory, fin);
    const doorHole = quadZ(0, -0.8, 0.8, 0, 2.8);
    const glassR = quadZ(0, 2, 7.5, 0.25, 3.0);
    const glassL = quadZ(0, -7.2, -3.2, 0.9, 2.6);
    e.polyHoles(quadZ(0, -9.5, 9.5, 0, 3.4), [doorHole], wallC, 1);
    const glassC = dusk ? [60, 52, 46] : mix([58, 56, 54], C.glass, win(t, 0.45, 0.8));
    e.poly(glassR, glassC, 1);
    e.poly(glassL, glassC, 1);
    if (dusk) {
      e.poly(quadZ(-0.01, 2.1, 7.4, 0.3, 2.95), C.warm, 0.55);
      e.poly(quadZ(-0.01, -7.1, -3.3, 0.95, 2.55), C.warm, 0.5);
    } else if (t > 0.45) {
      e.poly([[2, 1.4, -0.01], [3.6, 3, -0.01], [4.6, 3, -0.01], [3, 1.4, -0.01]], C.white, 0.25 * win(t, 0.5, 0.8));
    }
    for (const x of [3.8, 5.6]) e.box([x - 0.04, x + 0.04, 0.25, 3, -0.06, 0], mix(C.concreteD, C.charcoal, fin));
    e.poly(quadZ(-0.02, -2.6, -1.2, 0, 3.4), mix(C.concrete, C.stone, win(t, 0.3, 0.6)), 1);
    for (let y = 0.4; y < 3.4; y += 0.4) e.line([-2.6, y, -0.03], [-1.2, y, -0.03], "rgba(90,84,76,0.35)", 1, win(t, 0.3, 0.6));

    const upC = mix(C.concreteD, C.white, fin);
    e.box([-10, 4.2, 3.4, 6.6, -1.4, 0], upC, 1, { topLight: 1 });
    e.poly(quadZ(-1.42, 0.6, 3.6, 4.0, 6.0), dusk ? [70, 60, 50] : mix([60, 58, 55], C.glass, win(t, 0.5, 0.85)), 1);
    if (dusk) e.poly(quadZ(-1.43, 0.7, 3.5, 4.1, 5.9), C.warm, 0.5);
    const louv = win(t, 0.45, 0.85);
    for (let x = -8.6; x < -1.6; x += 0.32) {
      e.box([x, x + 0.12, 3.8, 6.2 * louv + 3.8 * (1 - louv), -1.6, -1.42], C.walnut, louv);
    }
    e.box([4.2, 9.8, 3.15, 3.45, -1.8, 0], mix(C.concreteD, C.white, fin));
    e.box([4.2, 9.5, 3.45, 4.3, -0.4, 0], mix(C.concrete, C.white, fin));

    const roofC = mix(C.slab, C.terracotta, win(t, 0.5, 0.9));
    e.poly([[-10.8, 6.6, -1.9], [4.9, 6.6, -1.9], [3.4, 9.6, 1.6], [-9.3, 9.6, 1.6]], roofC, 1);
    if (t > 0.5) {
      for (let i = 1; i < 8; i++) {
        const u = i / 8;
        e.line([lerp(-10.8, -9.3, u), lerp(6.6, 9.6, u), lerp(-1.9, 1.6, u)], [lerp(4.9, 3.4, u), lerp(6.6, 9.6, u), lerp(-1.9, 1.6, u)], "rgba(90,40,24,0.35)", 1, win(t, 0.6, 0.9));
      }
    }
    e.box([-10.9, 5, 6.5, 6.66, -2, -1.4], mix(C.concreteD, C.charcoal, fin));

    const scaf = 1 - win(t, 0.0, 0.4);
    if (scaf > 0.01) {
      for (let x = -9; x <= 9.5; x += 1.9) e.line([x, 0, -2.2], [x, 7, -2.2], "rgba(92,84,74,0.9)", 1.5, scaf);
      for (let y = 1.2; y <= 7; y += 1.6) e.line([-9, y, -2.2], [9.5, y, -2.2], "rgba(92,84,74,0.9)", 1.5, scaf);
      e.box([-3, -1.6, 0, 0.6, -4, -3.2], C.concreteD, scaf);
      e.box([5, 6.8, 0, 0.9, -5, -4], [170, 150, 120], scaf);
    }

    if (land > 0.01) {
      for (const [x, z, r] of [[-4, -1.2, 0.7], [-6, -1.3, 0.9], [-8.4, -1.1, 0.8], [8.3, -2.4, 0.8], [2.4, -0.8, 0.45], [-1.8, -0.7, 0.45]]) {
        e.disc([x, r * 0.8 * land, z], r * land, C.leafD, land);
        e.disc([x - r * 0.3, r * land, z - 0.1], r * 0.7 * land, C.leaf, land);
      }
      this.palm(12.5, -4, land, dusk);
      this.palm(-13.5, -6, land, dusk);
    }

    if (dusk) {
      for (const z of [-3, -7, -11, -15]) {
        e.glow([-1.4, 0.4, z], 1.2, C.warm, 0.9);
        e.glow([1.4, 0.4, z], 1.2, C.warm, 0.9);
      }
      e.glow([0, 2.6, -0.4], 3, C.warm, 1);
      for (const x of [-6, -2, 2, 6]) e.glow([x, 3.1, -1.5], 1.6, C.warmSoft, 0.9);
    }
  }

  palm(x, z, s, dusk) {
    const { e } = this;
    const top = [x - 0.6, 9 * s, z];
    e.line([x, 0, z], top, dusk ? "rgba(60,48,40,1)" : "rgba(120,100,80,1)", 5, s);
    const fr = dusk ? [44, 56, 46] : [96, 122, 80];
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * TAU;
      const tip = [top[0] + Math.cos(a) * 3 * s, top[1] - 1.4 * s + Math.sin(a) * 0.6 * s, top[2] + Math.sin(a) * 1.4];
      const mid = [(top[0] + tip[0]) / 2, top[1] + 0.25 * s, (top[2] + tip[2]) / 2];
      // A frond as a thin leaf-shaped polygon rather than a hairline stroke.
      const nx = -Math.sin(a) * 0.35 * s;
      const nz = Math.cos(a) * 0.35 * s;
      e.poly([top, [mid[0] + nx, mid[1], mid[2] + nz], tip, [mid[0] - nx, mid[1] - 0.1, mid[2] - nz]], fr, s);
    }
  }

  // ── Interior ─────────────────────────────────────────────────────────────
  roomIndexAt(z) {
    const i = ROOMS.findIndex((r) => z >= r.z0 && z < r.z1);
    return i < 0 ? ROOMS.length - 1 : i;
  }

  drawInterior(p) {
    const { e, ctx, W, H } = this;
    ctx.fillStyle = "#d8cdbd";
    ctx.fillRect(0, 0, W, H);
    const idx = this.roomIndexAt(e.cam.z);
    // Outdoors, seen back through the front door.
    if (idx <= 1) this.drawOutdoorBackdrop();
    // Neighbours first (only visible through the doorways), current room last.
    const order = [idx + 2, idx + 1, idx - 1].filter((i) => i >= 0 && i < ROOMS.length);
    for (const i of order) this.drawRoom(i, p, { fillBack: i === idx + 2 || i === ROOMS.length - 1, fillFront: i === idx - 1 && i > 0 });
    this.drawRoom(idx, p, {});
  }

  /** Rooms start…start+count−1, farthest first (exterior view through the door). */
  drawChainFrom(start, p, count) {
    const end = Math.min(ROOMS.length - 1, start + count - 1);
    for (let i = end; i >= start; i--) this.drawRoom(i, p, { fillBack: i === end });
  }

  drawOutdoorBackdrop() {
    const { e } = this;
    e.fog = [220, 226, 226];
    e.fogAmount = 0.2;
    e.fogDist = 40;
    e.poly(quadZ(-0.6, -4, 4, 1.1, 5), C.sky);
    e.poly(quadZ(-0.59, -4, 4, -1, 1.1), C.grass);
    e.poly(quadZ(-0.58, -4, 4, -1, 0.02), C.path);
    for (const [x, r] of [[-1.6, 0.9], [1.4, 1.1], [0.2, 0.7]]) e.disc([x, 1.4, -0.55], r, C.leaf, 1);
  }

  drawRoom(i, p, { fillBack = false, fillFront = false }) {
    const { e } = this;
    const R = ROOMS[i];
    const t = this.t(R.id, p);
    const fin = (a, b) => win(t, a, b);
    const lit = fin(0.78, 0.98);
    e.fog = mix([150, 148, 145], [96, 80, 66], lit);
    e.fogAmount = 0.22;
    e.fogDist = 30;

    const { x0, x1, z0, z1, h } = R;
    const fh = frontHole(i);

    // ── Floor: screed, then finish laid from the far wall towards you
    e.poly(quadY(0, x0, x1, z0, z1), C.screed);
    const fl = fin(0.04, 0.3);
    const floorC = { marble: C.marble, tile: C.tile, oak: C.oak, stone: [206, 198, 186] }[R.floor];
    if (fl > 0) {
      const ze = lerp(z1, z0, fl);
      e.poly(quadY(0.002, x0, x1, ze, z1), floorC);
      const step = R.floor === "oak" ? 0.22 : 0.8;
      const lc = R.floor === "oak" ? "rgba(120,84,52,0.35)" : "rgba(160,150,136,0.35)";
      for (let x = x0 + step; x < x1; x += step) e.line([x, 0.003, ze], [x, 0.003, z1], lc, 1, fl);
      if (R.floor !== "oak") for (let z = z1 - step; z > ze; z -= step) e.line([x0, 0.003, z], [x1, 0.003, z], lc, 1, fl);
      if (R.floor === "marble" && fl > 0.6) {
        // soft veining
        for (let k = 0; k < 5; k++) {
          const xa = lerp(x0, x1, (k * 0.23 + 0.1) % 1);
          e.line([xa, 0.004, Math.max(ze, z0 + 0.5)], [xa + 1.2, 0.004, Math.max(ze, z0 + 0.5) + 2.6], "rgba(196,186,172,0.4)", 1, fl);
        }
      }
    } else {
      e.line([x0 + 0.6, 0.003, z0 + 1], [x0 + 1.6, 0.003, z0 + 1.6], "rgba(90,86,80,0.4)", 1);
    }

    // ── Ceiling
    const ce = fin(0.18, 0.42);
    e.poly(quadY(h, x0, x1, z0, z1), mix(C.slab, C.ceil, ce));

    // ── Walls: blockwork → plastered & painted, bottom up (all four walls)
    const wp = fin(0.1, 0.38);
    const yy = lerp(0, h, wp);
    const courses = (a, b) => {
      if (wp >= 1) return;
      for (let y = Math.max(0.2, yy); y < h; y += 0.2) e.line(a(y), b(y), "rgba(222,200,180,0.42)", 1, 1 - wp);
    };
    for (const [x, s] of [[x0, 0.9], [x1, 0.86]]) {
      e.poly(quadX(x, 0, h, z0, z1), shade(C.block, s));
      if (wp > 0) e.poly(quadX(x, 0, yy, z0, z1), shade(C.wall, s));
      courses((y) => [x, y, z0], (y) => [x, y, z1]);
    }
    const backHoles = R.hole ? [quadZ(z1, R.hole[0], R.hole[1], 0, R.hole[2])] : [];
    const frontHoles = [quadZ(z0, fh[0], fh[1], 0, fh[2])];
    if (fillBack && R.hole) e.poly(backHoles[0], mix([150, 140, 128], [222, 204, 178], fin(0.5, 1)));
    if (fillFront) e.poly(frontHoles[0], [214, 202, 186]);
    for (const [z, holes, hole, s] of [[z1, backHoles, R.hole, 1], [z0, frontHoles, fh, 0.95]]) {
      e.polyHoles(quadZ(z, x0, x1, 0, h), holes, shade(C.block, s));
      if (wp > 0) {
        const hh = hole ? [quadZ(z, hole[0], hole[1], 0, Math.min(yy, hole[2]))] : [];
        e.polyHoles(quadZ(z, x0, x1, 0, yy), hh, shade(C.wall, s));
      }
      courses((y) => [x0, y, z], (y) => [x1, y, z]);
    }

    // Door frames (timber) on both openings, room side
    const frame = fin(0.3, 0.5);
    if (frame > 0) {
      const fr = (hole, za, zb) => {
        const [hx0, hx1, hh] = hole;
        e.box([hx0 - 0.08, hx0, 0, hh + 0.08, za, zb], C.walnut, frame);
        e.box([hx1, hx1 + 0.08, 0, hh + 0.08, za, zb], C.walnut, frame);
        e.box([hx0 - 0.08, hx1 + 0.08, hh, hh + 0.08, za, zb], C.walnut, frame);
      };
      if (R.hole) fr(R.hole, z1 - 0.06, z1);
      fr(fh, z0, z0 + 0.06);
    }
    // Skirting on all walls
    const sk = fin(0.32, 0.45);
    if (sk > 0) {
      e.poly(quadX(x0 + 0.005, 0, 0.1, z0, z1), shade(C.wallWarm, 0.8), sk);
      e.poly(quadX(x1 - 0.005, 0, 0.1, z0, z1), shade(C.wallWarm, 0.76), sk);
      e.poly(quadZ(z1 - 0.005, x0, x1, 0, 0.1), shade(C.wallWarm, 0.84), sk);
      e.poly(quadZ(z0 + 0.005, x0, x1, 0, 0.1), shade(C.wallWarm, 0.8), sk);
    }

    // Raw-state structure lines
    const raw = 1 - fin(0.0, 0.35);
    if (raw > 0.01) {
      const corners = [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
      for (let k = 0; k < 4; k++) {
        const [ax, az] = corners[k];
        const [bx, bz] = corners[(k + 1) % 4];
        e.line([ax, 0, az], [bx, 0, bz], LINE_RAW, 1.2, raw);
        e.line([ax, h, az], [bx, h, bz], LINE_RAW, 1.2, raw);
        e.line([ax, 0, az], [ax, h, az], LINE_RAW, 1.2, raw);
      }
      const cx = (x0 + x1) / 2;
      const cz = (z0 + z1) / 2;
      e.line([cx, h, cz], [cx, h - 0.7, cz], "rgba(40,36,32,0.8)", 1, raw);
      e.disc([cx, h - 0.75, cz], 0.06, [250, 240, 220], raw);
      e.glow([cx, h - 0.75, cz], 1.4, C.rawLight, raw * 0.8);
    }

    // False ceiling + cove (before contents so tall furniture stays in front)
    if (R.falseCeiling) {
      const fc = fin(0.42, 0.6);
      const inset = 0.8;
      if (fc > 0) {
        const y = h - 0.002;
        const c = shade(C.ceil, 0.94);
        e.poly(quadY(y, x0, x1, z0, z0 + inset), c, fc);
        e.poly(quadY(y, x0, x1, z1 - inset, z1), c, fc);
        e.poly(quadY(y, x0, x0 + inset, z0, z1), c, fc);
        e.poly(quadY(y, x1 - inset, x1, z0, z1), c, fc);
        const cc = `rgba(255,200,140,${0.85 * lit})`;
        e.line([x0 + inset, y, z0 + inset], [x1 - inset, y, z0 + inset], cc, 3, fc);
        e.line([x0 + inset, y, z1 - inset], [x1 - inset, y, z1 - inset], cc, 3, fc);
        e.line([x0 + inset, y, z0 + inset], [x0 + inset, y, z1 - inset], cc, 3, fc);
        e.line([x1 - inset, y, z0 + inset], [x1 - inset, y, z1 - inset], cc, 3, fc);
      }
    }
    // Recessed downlights (discs now, glow after contents)
    const dl = fin(0.5, 0.62);
    const lights = [];
    if (dl > 0) {
      const span = x1 - x0;
      const n = Math.max(1, Math.round(span / 2.4));
      for (let z = z0 + 1.2; z < z1 - 0.6; z += 2.2) {
        for (let k = 0; k < n; k++) {
          const x = x0 + (span * (k + 0.5)) / n;
          e.disc([x, h - 0.01, z], 0.06, mix([180, 176, 170], [255, 246, 228], lit), dl);
          lights.push([x, h - 0.05, z]);
        }
      }
    }

    // ── Room contents: floor layer, wall layer, then furniture by depth
    const items = ROOM_ITEMS[R.id] ? ROOM_ITEMS[R.id](t, fin, R, this) : [];
    items.sort((a, b) => a.l - b.l || (a.l === 0 ? b.d - a.d : 0));
    for (const it of items) it.draw();

    // ── Light
    for (const L of lights) e.glow(L, 1.5, C.warm, lit * 0.8);
    if (lit > 0) {
      e.glow([(x0 + x1) / 2, 0.05, (z0 + z1) / 2], Math.max(x1 - x0, 3) * 0.6, [255, 190, 120], lit * 0.32);
      // warm wash high on the walls
      e.glow([x0 + 0.2, h - 0.4, (z0 + z1) / 2], (z1 - z0) * 0.45, C.warmSoft, lit * 0.18);
      e.glow([x1 - 0.2, h - 0.4, (z0 + z1) / 2], (z1 - z0) * 0.45, C.warmSoft, lit * 0.18);
    }
  }
}

// ── Item helpers ─────────────────────────────────────────────────────────────
// Layers: −1 floor coverings, −0.5 wall-flush decor (authoring order), 0 furniture (depth-sorted).
function item(scene, centre, draw, layer = 0) {
  return { d: scene.e.depthOf(centre), l: layer, draw };
}

/** Box that slides in from `from` (offset) while fading in, with a soft contact shadow. */
function piece(scene, b, color, k, from = [0, 0.6, 0], opts) {
  const o = 1 - k;
  const bb = [b[0] + from[0] * o, b[1] + from[0] * o, b[2] + from[1] * o, b[3] + from[1] * o, b[4] + from[2] * o, b[5] + from[2] * o];
  const c = [(bb[0] + bb[1]) / 2, (bb[2] + bb[3]) / 2, (bb[4] + bb[5]) / 2];
  const a = Math.min(1, k * 4);
  const grounded = b[2] <= 0.12 && !opts?.noShadow;
  return item(scene, c, () => {
    if (grounded && k > 0.6) {
      const s = 0.07;
      scene.e.poly(quadY(0.006, b[0] - s, b[1] + s, b[4] - s, b[5] + s), [70, 54, 40], 0.16 * win(k, 0.6, 1));
    }
    scene.e.box(bb, color, a, opts);
  });
}

function panel(scene, pts, color, k, centre, layer = -0.5) {
  return item(scene, centre, () => scene.e.poly(pts, color, k), layer);
}

function rug(scene, x0, x1, z0, z1, k, color, border = C.sand) {
  const e = scene.e;
  return item(
    scene,
    [(x0 + x1) / 2, 0, (z0 + z1) / 2],
    () => {
      e.poly(quadY(0.008, x0, x1, z0, z1), color, k);
      const i = 0.18;
      const pts = [[x0 + i, 0.009, z0 + i], [x1 - i, 0.009, z0 + i], [x1 - i, 0.009, z1 - i], [x0 + i, 0.009, z1 - i]];
      for (let n = 0; n < 4; n++) e.line(pts[n], pts[(n + 1) % 4], rgba(border, 0.8), 2, k);
    },
    -1
  );
}

function plant(scene, x, z, s, k, tall = false) {
  const e = scene.e;
  return item(scene, [x, 0.6, z], () => {
    const ph = tall ? 0.55 : 0.42;
    e.poly(quadY(0.006, x - 0.3, x + 0.3, z - 0.3, z + 0.3), [70, 54, 40], 0.14 * k);
    e.box([x - 0.2, x + 0.2, 0, ph, z - 0.2, z + 0.2], C.terracotta, k);
    e.box([x - 0.21, x + 0.21, ph - 0.05, ph, z - 0.21, z + 0.21], shade(C.terracotta, 0.85), k);
    if (tall) e.line([x, ph, z], [x, 1.5 * s, z], "rgba(90,70,50,0.9)", 2, k);
    const top = tall ? 1.55 * s : 0.95 * s;
    const leaves = [[0, 0, 0.42, C.leafD], [0.18, 0.15, 0.32, C.leaf], [-0.16, 0.22, 0.3, C.leaf], [0.05, 0.36, 0.26, C.leafL], [-0.08, -0.12, 0.28, C.leafD]];
    for (const [dx, dy, r, c] of leaves) e.disc([x + dx * s, top + dy * s, z], r * s, c, k);
  });
}

function curtain(scene, x, z0, z1, h, k, side) {
  const e = scene.e;
  const d = side === "r" ? -0.12 : 0.12;
  return item(scene, [x + d, 1.5, (z0 + z1) / 2], () => {
    const zz = lerp(z0, z1, 0.3 + 0.7 * k);
    e.poly(quadX(x + d, 0.05, h - 0.1, z0, zz), C.sand, k);
    for (let z = z0 + 0.12; z < zz; z += 0.18) e.line([x + d, 0.05, z], [x + d, h - 0.1, z], "rgba(150,132,110,0.35)", 1, k);
  });
}

/** Window with a garden view, on a side wall (x plane). */
function windowOn(scene, x, z0, z1, y0, y1, k, side) {
  const e = scene.e;
  const d = side === "r" ? -1 : 1;
  return item(
    scene,
    [x, (y0 + y1) / 2, (z0 + z1) / 2],
    () => {
      const o = (n) => x + d * 0.002 * n;
      e.poly(quadX(o(1), y0 - 0.06, y1 + 0.06, z0 - 0.06, z1 + 0.06), C.walnut, k);
      const hz = lerp(y0, y1, 0.42);
      e.poly(quadX(o(2), hz, y1, z0, z1), C.sky, 1);
      e.poly(quadX(o(2), y0, hz, z0, z1), mix(C.grass, C.leaf, 0.4), 1);
      // tree canopy silhouettes
      const span = z1 - z0;
      for (const [u, r] of [[0.2, 0.42], [0.55, 0.55], [0.85, 0.35]]) {
        const zc = z0 + span * u;
        const top = hz + r * 1.6;
        e.poly([[o(3), hz, zc - r], [o(3), Math.min(top, y1), zc - r * 0.4], [o(3), Math.min(top + 0.1, y1), zc + r * 0.3], [o(3), hz, zc + r]], C.leaf, 0.9);
      }
      e.poly(quadX(o(4), y1 - 0.5, y1, z0, z1), [255, 255, 255], 0.18);
      e.box([d > 0 ? x : x - 0.05, d > 0 ? x + 0.05 : x, y0, y1, (z0 + z1) / 2 - 0.03, (z0 + z1) / 2 + 0.03], C.walnut, k);
      e.box([d > 0 ? x : x - 0.16, d > 0 ? x + 0.16 : x, y0 - 0.06, y0, z0 - 0.08, z1 + 0.08], C.marble, k);
    },
    -0.5
  );
}

/** Framed abstract artwork on a wall. palette: 0 terracotta/sage, 1 ink/sand, 2 rust/olive */
function art(scene, w, k, palette = 0) {
  const e = scene.e;
  const pals = [
    [C.terracotta, C.sage, C.charcoal],
    [C.ink, C.champagne, C.rust],
    [C.rust, C.olive, C.walnutD],
  ];
  const [p1, p2, p3] = pals[palette % 3];
  return item(
    scene,
    wallCentre(w),
    () => {
      e.poly(wallRect(w, 0, 1, 0, 1, 0.004), C.walnutD, k);
      e.poly(wallRect(w, 0.03, 0.97, 0.04, 0.96, 0.008), C.ivory, k);
      e.poly(wallRect(w, 0.12, 0.88, 0.14, 0.86, 0.012), [236, 226, 210], k);
      e.poly(wallRect(w, 0.18, 0.55, 0.22, 0.7, 0.016), p1, k);
      e.poly(wallRect(w, 0.45, 0.82, 0.38, 0.8, 0.02), p2, k * 0.9);
      e.poly(wallRect(w, 0.2, 0.8, 0.3, 0.33, 0.024), p3, k);
    },
    -0.5
  );
}

function pendant(scene, x, y, z, k, lit, ceil = 3.4) {
  const e = scene.e;
  return item(scene, [x, y, z], () => {
    const drop = lerp(y + 0.8, y, k);
    e.line([x, ceil, z], [x, drop + 0.2, z], "rgba(40,36,32,0.8)", 1, k);
    e.box([x - 0.2, x + 0.2, drop, drop + 0.22, z - 0.2, z + 0.2], C.charcoal, k);
    e.disc([x, drop, z], 0.14, mix([200, 196, 190], [255, 236, 200], lit), k);
    e.glow([x, drop - 0.1, z], 1.6, C.warm, lit);
  });
}

function floorLamp(scene, x, z, k, lit) {
  const e = scene.e;
  return item(scene, [x, 0.9, z], () => {
    e.box([x - 0.16, x + 0.16, 0, 0.03, z - 0.16, z + 0.16], C.charcoal, k);
    e.line([x, 0.03, z], [x, 1.35, z], rgba(C.charcoal), 2, k);
    e.box([x - 0.2, x + 0.2, 1.3, 1.62, z - 0.2, z + 0.2], C.sand, k);
    e.glow([x, 1.45, z], 1.3, C.warm, lit * 0.9);
  });
}

function sconce(scene, pos, lit, k) {
  const e = scene.e;
  return item(scene, pos, () => {
    e.disc(pos, 0.07, mix(C.brass, C.warmSoft, lit), k);
    e.glow([pos[0], pos[1] + 0.25, pos[2]], 0.9, C.warm, lit * 0.8);
    e.glow([pos[0], pos[1] - 0.25, pos[2]], 0.9, C.warm, lit * 0.6);
  });
}

/** Open shelf unit against a front wall (z plane), with books and objects. */
function bookshelf(scene, xa, xb, z, depth, y1, k, seed = 1) {
  const out = [];
  const zb = z + depth;
  out.push(piece(scene, [xa, xb, 0, y1, z, z + 0.02], C.walnutD, k, [0, 0, -0.3]));
  out.push(piece(scene, [xa, xa + 0.04, 0, y1, z, zb], C.walnut, k, [0, 0, -0.3]));
  out.push(piece(scene, [xb - 0.04, xb, 0, y1, z, zb], C.walnut, k, [0, 0, -0.3]));
  const shelves = [];
  for (let y = 0.05; y < y1; y += 0.55) shelves.push(y);
  shelves.push(y1 - 0.04);
  for (const y of shelves) out.push(piece(scene, [xa, xb, y, y + 0.04, z, zb], C.walnut, k, [0, 0, -0.3]));
  const cols = [C.terracotta, C.sage, C.sand, C.ink, C.champagne, C.olive, C.rust];
  let r = seed * 9301;
  const rnd = () => ((r = (r * 9301 + 49297) % 233280) / 233280);
  const kk = win(k, 0.5, 1);
  shelves.slice(0, -1).forEach((y, si) => {
    let x = xa + 0.08;
    while (x < xb - 0.25) {
      if (rnd() < 0.18) {
        // vase / object
        out.push(piece(scene, [x, x + 0.14, y + 0.04, y + 0.3, zb - 0.22, zb - 0.08], si % 2 ? C.ivory : C.terracotta, kk, [0, 0.2, 0]));
        x += 0.3;
        continue;
      }
      const w = 0.04 + rnd() * 0.04;
      const hgt = 0.22 + rnd() * 0.16;
      out.push(piece(scene, [x, x + w, y + 0.04, y + 0.04 + hgt, zb - 0.26, zb - 0.04], cols[(rnd() * cols.length) | 0], kk, [0, 0.2, 0], { noShadow: true }));
      x += w + 0.008;
      if (rnd() < 0.12) x += 0.25;
    }
  });
  return out;
}

// ── Room contents (each receives room progress t and a window helper) ─────
const ROOM_ITEMS = {
  entrance(t, fin, R, s) {
    const out = [];
    const pan = fin(0.4, 0.62);
    out.push(panel(s, quadX(R.x0 + 0.01, 0, lerp(0, 3.2, pan), 0.4, 3.2), C.walnut, pan, [R.x0, 1.6, 1.8]));
    for (let k = 0; k < 6; k++) out.push(panel(s, quadX(R.x0 + 0.014, 0.2, lerp(0.2, 3.0, pan), 0.6 + k * 0.45, 0.62 + k * 0.45), C.walnutD, pan, [R.x0, 1.6, 1.8]));
    for (let x = -1.8; x < 1.9; x += 0.3) {
      const k = fin(0.45 + (x + 1.8) * 0.03, 0.62 + (x + 1.8) * 0.03);
      out.push(piece(s, [x, x + 0.1, 3.05, 3.15, 0.3, 3.4], C.walnut, k, [0, -0.4, 0], { noShadow: true }));
    }
    // Shoe cabinet / bench + mirror above
    out.push(piece(s, [1.4, 2, 0, 0.9, 0.6, 2.4], C.sand, fin(0.5, 0.68), [0.8, 0, 0]));
    out.push(piece(s, [1.38, 2, 0.9, 0.94, 0.6, 2.4], C.walnut, fin(0.55, 0.7), [0.8, 0, 0]));
    const m = fin(0.62, 0.76);
    out.push(panel(s, quadX(R.x1 - 0.01, 1.2, lerp(1.2, 2.4, m), 0.9, 2.1), [214, 222, 224], m, [R.x1, 1.8, 1.5]));
    out.push(plant(s, 1.6, 3.1, 1, fin(0.66, 0.8)));
    // Front wall (inside the main door): art on either side
    out.push(art(s, { axis: "z", at: R.z0, dir: 1, a0: -1.8, a1: -1.05, b0: 1.2, b1: 2.2 }, fin(0.7, 0.84), 1));
    out.push(sconce(s, [1.3, 2.1, R.z0 + 0.05], fin(0.8, 0.98), fin(0.6, 0.72)));
    return out;
  },

  foyer(t, fin, R, s) {
    const out = [];
    for (let i = 0; i < 18; i++) {
      const z = 4 + i * 0.3;
      const k = fin(0.35 + i * 0.008, 0.5 + i * 0.008);
      out.push(piece(s, [R.x0, R.x0 + 0.05, 0, 3.0, z, z + 0.22], C.walnut, k, [0, -3, 0], { noShadow: true }));
    }
    const cons = fin(0.5, 0.66);
    out.push(piece(s, [1.15, 1.6, 0.75, 0.85, 5.6, 7.4], C.walnut, cons, [0.6, 0, 0]));
    out.push(piece(s, [1.2, 1.55, 0.1, 0.75, 5.7, 5.8], C.walnutD, cons, [0.6, 0, 0]));
    out.push(piece(s, [1.2, 1.55, 0.1, 0.75, 7.2, 7.3], C.walnutD, cons, [0.6, 0, 0]));
    const mir = fin(0.6, 0.74);
    out.push(panel(s, quadX(1.585, 1.05, lerp(1.05, 2.45, mir), 5.85, 7.15), C.brass, mir * 0.9, [1.61, 1.8, 6.5]));
    out.push(panel(s, quadX(1.58, 1.1, lerp(1.1, 2.4, mir), 5.9, 7.1), [214, 222, 224], mir, [1.6, 1.8, 6.5]));
    out.push(piece(s, [1.25, 1.4, 0.85, 1.15, 6.7, 6.85], C.sand, fin(0.68, 0.8), [0, 0.3, 0]));
    out.push(piece(s, [1.3, 1.5, 0.85, 0.95, 6.0, 6.3], C.terracotta, fin(0.7, 0.82), [0, 0.3, 0]));
    out.push(plant(s, -1.2, 9.5, 1.1, fin(0.7, 0.82), true));
    out.push(art(s, { axis: "x", at: R.x1, dir: -1, a0: 8.2, a1: 9.4, b0: 1.1, b1: 2.3 }, fin(0.72, 0.86), 0));
    out.push(sconce(s, [R.x1 - 0.05, 2.2, 4.6], fin(0.8, 0.98), fin(0.6, 0.72)));
    out.push(rug(s, -0.9, 0.9, 4.4, 9.2, fin(0.62, 0.72), [196, 176, 150]));
    return out;
  },

  living(t, fin, R, s) {
    const out = [];
    const e = s.e;
    const lit = fin(0.78, 0.98);
    // TV feature wall (left wall)
    const fw = fin(0.32, 0.46);
    out.push(panel(s, quadX(R.x0 + 0.01, 0, lerp(0, 3.4, fw), 12, 17), [150, 148, 144], fw, [R.x0, 1.7, 14.5]));
    if (fw > 0.5) {
      out.push(item(s, [R.x0, 1.7, 14.5], () => {
        for (let z = 12; z <= 17; z += 1.25) e.line([R.x0 + 0.02, 0, z], [R.x0 + 0.02, 3.4, z], "rgba(110,108,104,0.6)", 1, fw);
        for (let y = 1.15; y < 3.4; y += 1.15) e.line([R.x0 + 0.02, y, 12], [R.x0 + 0.02, y, 17], "rgba(110,108,104,0.6)", 1, fw);
      }, -0.5));
    }
    const wpn = fin(0.36, 0.5);
    out.push(panel(s, quadX(R.x0 + 0.012, 0, lerp(0, 3.4, wpn), 10.2, 11.8), C.walnut, wpn, [R.x0, 1.7, 11]));
    out.push(panel(s, quadX(R.x0 + 0.012, 0, lerp(0, 3.4, wpn), 17.2, 18.8), C.walnut, wpn, [R.x0, 1.7, 18]));
    const tv = fin(0.5, 0.6);
    out.push(piece(s, [R.x0 + 0.02, R.x0 + 0.08, 1.15, 2.15, 13.4, 15.2], C.charcoal, tv, [0, 0, 0.4]));
    out.push(piece(s, [R.x0, R.x0 + 0.45, 0.4, 0.75, 12.6, 16.2], C.walnut, fin(0.44, 0.56), [0.8, 0, 0]));
    out.push(piece(s, [R.x0, R.x0 + 0.35, 0, 2.8, 16.3, 16.75], C.walnut, fin(0.47, 0.58), [0, -2.8, 0]));
    out.push(item(s, [R.x0 + 0.1, 2.4, 14.3], () => e.line([R.x0 + 0.05, 2.35, 12.2], [R.x0 + 0.05, 2.35, 16.2], `rgba(255,206,150,${0.9 * lit})`, 3, 1)));
    // Window + curtains (right wall) and art beyond it
    out.push(windowOn(s, R.x1, 11, 13.6, 0.2, 2.8, fin(0.3, 0.45), "r"));
    out.push(curtain(s, R.x1, 10.8, 11.8, 3.3, fin(0.74, 0.86), "r"));
    out.push(curtain(s, R.x1, 12.8, 13.8, 3.3, fin(0.74, 0.86), "r"));
    out.push(art(s, { axis: "x", at: R.x1, dir: -1, a0: 15, a1: 17.4, b0: 1.1, b1: 2.6 }, fin(0.7, 0.84), 2));
    // Rug, sofa, coffee table
    out.push(rug(s, -3.4, lerp(-3.4, 1.2, fin(0.62, 0.72)), 12.6, 16, fin(0.62, 0.72), C.fabricD, C.champagne));
    const sofa = fin(0.55, 0.7);
    out.push(piece(s, [0.6, 1.5, 0, 0.45, 12.6, 16], C.fabric, sofa, [1.4, 0, 0]));
    out.push(piece(s, [1.2, 1.55, 0, 0.92, 12.6, 16], C.fabric, sofa, [1.4, 0, 0]));
    out.push(piece(s, [0.6, 1.55, 0, 0.62, 12.35, 12.65], C.fabricD, sofa, [1.4, 0, 0]));
    out.push(piece(s, [0.6, 1.55, 0, 0.62, 15.95, 16.25], C.fabricD, sofa, [1.4, 0, 0]));
    out.push(piece(s, [0.9, 1.15, 0.45, 0.78, 13.1, 13.5], C.olive, fin(0.82, 0.9), [0, 0.5, 0]));
    out.push(piece(s, [0.9, 1.15, 0.45, 0.78, 15.1, 15.5], C.champagne, fin(0.84, 0.92), [0, 0.5, 0]));
    out.push(piece(s, [0.9, 1.15, 0.45, 0.74, 14.1, 14.5], C.terracotta, fin(0.85, 0.93), [0, 0.5, 0]));
    out.push(piece(s, [-1.8, -0.5, 0.32, 0.4, 13.6, 15], C.marble, fin(0.6, 0.72), [0, 0.8, 0]));
    out.push(piece(s, [-1.7, -0.6, 0, 0.32, 13.7, 14.9], C.brass, fin(0.6, 0.72), [0, 0.8, 0]));
    out.push(piece(s, [-1.3, -1.15, 0.4, 0.6, 14.1, 14.25], C.sand, fin(0.85, 0.94), [0, 0.3, 0]));
    out.push(piece(s, [-0.95, -0.7, 0.4, 0.46, 14.3, 14.6], C.ink, fin(0.86, 0.95), [0, 0.3, 0]));
    // Lounge chairs
    out.push(piece(s, [-3.4, -2.6, 0, 0.45, 17.2, 18], C.sage, fin(0.66, 0.78), [-0.8, 0, 0]));
    out.push(piece(s, [-3.4, -3.2, 0.45, 0.85, 17.2, 18], C.sage, fin(0.66, 0.78), [-0.8, 0, 0]));
    out.push(floorLamp(s, -1.7, 18.4, fin(0.7, 0.82), lit));
    out.push(plant(s, 3.8, 18.2, 1.3, fin(0.8, 0.9), true));
    out.push(plant(s, -3.9, 11.4, 1, fin(0.82, 0.92)));
    // Back wall (towards dining): large artwork left of the opening
    out.push(art(s, { axis: "z", at: R.z1, dir: -1, a0: -3.8, a1: -1.4, b0: 1.2, b1: 2.6 }, fin(0.68, 0.82), 0));
    // Front wall (behind you as you enter): library wall + credenza & art
    out.push(...bookshelf(s, -4.3, -1.6, R.z0, 0.36, 2.75, fin(0.5, 0.66), 3));
    out.push(piece(s, [1.7, 4.1, 0.1, 0.62, R.z0, R.z0 + 0.45], C.walnut, fin(0.52, 0.64), [0, 0, -0.6]));
    out.push(piece(s, [1.72, 4.08, 0.62, 0.65, R.z0, R.z0 + 0.46], C.marble, fin(0.55, 0.66), [0, 0.3, 0]));
    out.push(piece(s, [2.1, 2.3, 0.65, 1.0, R.z0 + 0.15, R.z0 + 0.3], C.terracotta, fin(0.8, 0.9), [0, 0.3, 0]));
    out.push(piece(s, [3.5, 3.62, 0.65, 0.9, R.z0 + 0.18, R.z0 + 0.3], C.ivory, fin(0.82, 0.92), [0, 0.3, 0]));
    out.push(art(s, { axis: "z", at: R.z0, dir: 1, a0: 1.9, a1: 3.9, b0: 1.15, b1: 2.55 }, fin(0.7, 0.84), 1));
    return out;
  },

  dining(t, fin, R, s) {
    const out = [];
    for (let i = 0; i < 14; i++) {
      const z = 19.6 + i * 0.36;
      out.push(piece(s, [R.x1 - 0.05, R.x1, 0, 3.4, z, z + 0.16], C.walnut, fin(0.3 + i * 0.01, 0.45 + i * 0.01), [0, -3.4, 0], { noShadow: true }));
    }
    const tb = fin(0.42, 0.56);
    const TX = 3.4;
    out.push(rug(s, TX - 1.5, TX + 1.5, 20.1, 23.7, fin(0.4, 0.5), [190, 170, 146], C.walnut));
    out.push(piece(s, [TX - 0.6, TX + 0.6, 0.72, 0.78, 20.6, 23.2], C.marble, tb, [0, 0.9, 0]));
    out.push(piece(s, [TX - 0.1, TX + 0.1, 0, 0.72, 21.2, 22.6], C.charcoal, tb, [0, 0.9, 0]));
    out.push(piece(s, [TX - 0.12, TX + 0.12, 0.78, 1.05, 21.8, 22.0], C.terracotta, fin(0.8, 0.9), [0, 0.3, 0]));
    const chairs = [[TX - 0.95, 21.2], [TX - 0.95, 22.4], [TX + 0.95, 21.2], [TX + 0.95, 22.4]];
    chairs.forEach(([x, z], i) => {
      const k = fin(0.52 + i * 0.03, 0.66 + i * 0.03);
      const left = x < TX;
      const dx = left ? -0.7 : 0.7;
      out.push(piece(s, [x - 0.22, x + 0.22, 0, 0.46, z - 0.22, z + 0.22], C.fabric, k, [dx, 0, 0]));
      const bx = left ? [x - 0.24, x - 0.18] : [x + 0.18, x + 0.24];
      out.push(piece(s, [bx[0], bx[1], 0.46, 0.92, z - 0.22, z + 0.22], C.walnut, k, [dx, 0, 0], { noShadow: true }));
    });
    const lit = fin(0.78, 0.98);
    for (const z of [21.3, 22.5]) out.push(pendant(s, TX, 1.75, z, fin(0.62, 0.74), lit));
    // Sideboard + mirror + objects on the left wall
    const sb = fin(0.58, 0.72);
    out.push(piece(s, [R.x0, R.x0 + 0.45, 0.1, 0.85, 20.2, 23.2], C.walnut, sb, [-0.7, 0, 0]));
    out.push(piece(s, [R.x0 + 0.44, R.x0 + 0.46, 0.15, 0.8, 20.3, 23.1], C.sand, sb, [-0.7, 0, 0], { noShadow: true }));
    out.push(art(s, { axis: "x", at: R.x0, dir: 1, a0: 20.6, a1: 22.8, b0: 1.25, b1: 2.45 }, fin(0.72, 0.84), 1));
    out.push(piece(s, [R.x0 + 0.1, R.x0 + 0.3, 0.85, 1.25, 21.1, 21.3], C.sand, fin(0.84, 0.94), [0, 0.3, 0]));
    out.push(piece(s, [R.x0 + 0.12, R.x0 + 0.26, 0.85, 1.05, 22.4, 22.54], C.terracotta, fin(0.85, 0.95), [0, 0.3, 0]));
    out.push(plant(s, 4.4, 24.3, 1.2, fin(0.8, 0.9), true));
    // Front wall: glass-fronted crockery unit + art
    const cu = fin(0.5, 0.66);
    out.push(piece(s, [-1.9, -0.1, 0, 2.3, R.z0, R.z0 + 0.42], C.walnut, cu, [0, 0, -0.6]));
    out.push(panel(s, quadZ(R.z0 + 0.425, -1.8, -0.2, 0.95, 2.2), [206, 214, 212], cu * 0.55, [-1, 1.6, R.z0 + 0.43], 0));
    out.push(item(s, [-1, 1.6, R.z0 + 0.43], () => {
      for (const y of [1.35, 1.78]) s.e.line([-1.8, y, R.z0 + 0.43], [-0.2, y, R.z0 + 0.43], rgba(C.walnutD), 2, cu);
      s.e.line([-1.0, 0.95, R.z0 + 0.43], [-1.0, 2.2, R.z0 + 0.43], rgba(C.walnutD), 2, cu);
      for (let k = 0; k < 4; k++) s.e.glow([-1.6 + k * 0.42, 1.6, R.z0 + 0.3], 0.35, C.warmSoft, lit * 0.7);
    }));
    out.push(art(s, { axis: "z", at: R.z0, dir: 1, a0: 3.2, a1: 4.7, b0: 1.2, b1: 2.4 }, fin(0.7, 0.84), 2));
    out.push(art(s, { axis: "z", at: R.z1, dir: -1, a0: -1.6, a1: 0.2, b0: 1.2, b1: 2.4 }, fin(0.7, 0.84), 0));
    return out;
  },

  kitchen(t, fin, R, s) {
    const out = [];
    const e = s.e;
    const lx = R.x0;
    const hero = [28, 28.6];
    for (let z = 25.4; z < 31; z += 0.6) {
      if (Math.abs(z - hero[0]) < 0.01) continue;
      const k = fin(0.12 + (z - 25.4) * 0.02, 0.26 + (z - 25.4) * 0.02);
      out.push(piece(s, [lx, lx + 0.6, 0.1, 0.86, z, z + 0.58], C.sand, k, [0.9, 0, 0]));
      const sh = fin(0.3, 0.42);
      out.push(panel(s, quadX(lx + 0.605, 0.12, 0.84, z + 0.01, z + 0.57), C.ivory, sh, [lx + 0.6, 0.5, z + 0.3], 0));
      if (sh > 0.5) out.push(item(s, [lx + 0.61, 0.6, z + 0.3], () => e.line([lx + 0.612, 0.8, z + 0.1], [lx + 0.612, 0.8, z + 0.48], rgba(C.charcoal), 2, fin(0.42, 0.5))));
    }
    // Exploded cabinet assembly
    const ex = fin(0.3, 0.37);
    const asm = (a, b) => fin(a, b);
    const parts = [
      { b: [lx, lx + 0.6, 0.1, 0.86, hero[0], hero[0] + 0.018], c: C.sand, o: [1.2, 0.5, -0.5], k: asm(0.42, 0.54) },
      { b: [lx, lx + 0.6, 0.1, 0.86, hero[1] - 0.018, hero[1]], c: C.sand, o: [1.2, 0.5, 0.5], k: asm(0.43, 0.55) },
      { b: [lx, lx + 0.6, 0.1, 0.118, hero[0], hero[1]], c: C.sand, o: [1.2, -0.05, 0], k: asm(0.45, 0.57) },
      { b: [lx, lx + 0.012, 0.1, 0.86, hero[0], hero[1]], c: shade(C.sand, 0.9), o: [0.6, 0.5, 0], k: asm(0.46, 0.58) },
      { b: [lx + 0.05, lx + 0.56, 0.6, 0.8, hero[0] + 0.03, hero[1] - 0.03], c: C.oak, o: [1.8, 0.9, 0], k: asm(0.5, 0.62) },
      { b: [lx + 0.6, lx + 0.618, 0.12, 0.58, hero[0] + 0.01, hero[1] - 0.01], c: C.ivory, o: [2.2, 0.5, 0], k: asm(0.54, 0.66) },
      { b: [lx + 0.6, lx + 0.618, 0.6, 0.84, hero[0] + 0.01, hero[1] - 0.01], c: C.ivory, o: [2.2, 0.9, 0], k: asm(0.56, 0.67) },
      { b: [lx + 0.618, lx + 0.64, 0.7, 0.72, hero[0] + 0.12, hero[1] - 0.12], c: C.charcoal, o: [2.6, 1.0, 0], k: asm(0.6, 0.7) },
    ];
    const highlight = ex * (1 - fin(0.68, 0.76));
    for (const pt of parts) {
      const o = 1 - pt.k;
      const b = pt.b;
      const bb = [b[0] + pt.o[0] * o, b[1] + pt.o[0] * o, b[2] + pt.o[1] * o, b[3] + pt.o[1] * o, b[4] + pt.o[2] * o, b[5] + pt.o[2] * o];
      out.push(item(s, [(bb[0] + bb[1]) / 2, (bb[2] + bb[3]) / 2, (bb[4] + bb[5]) / 2], () => {
        e.box(bb, pt.c, ex, highlight > 0.05 ? { edge: `rgba(176,140,96,${0.9 * highlight})` } : undefined);
      }));
    }
    // Countertop + backsplash
    const ct = fin(0.5, 0.6);
    out.push(piece(s, [lx, lx + 0.64, 0.86, 0.9, 25.4, 31], [236, 232, 226], ct, [0, 0.5, 0]));
    const bs = fin(0.55, 0.68);
    out.push(panel(s, quadX(lx + 0.008, 0.9, lerp(0.9, 1.5, bs), 25.4, 31), C.oak, bs, [lx, 1.2, 28.2]));
    if (bs > 0.5) {
      out.push(item(s, [lx, 1.2, 28.2], () => {
        for (let z = 25.5; z < 31; z += 0.08) e.line([lx + 0.01, 0.9, z], [lx + 0.01, 1.5, z], "rgba(110,76,48,0.35)", 1, bs);
      }, -0.5));
    }
    for (let z = 25.4; z < 31; z += 0.75) {
      const k = fin(0.34 + (z - 25.4) * 0.015, 0.48 + (z - 25.4) * 0.015);
      out.push(piece(s, [lx, lx + 0.35, 1.5 + 0.05, 2.3, z, z + 0.73], C.walnut, k, [0, 0.8, 0]));
    }
    const fx = fin(0.62, 0.72);
    out.push(piece(s, [lx + 0.12, lx + 0.5, 0.86, 0.91, 26.2, 26.9], [196, 198, 198], fx, [0, 0.3, 0]));
    out.push(item(s, [lx + 0.1, 1.1, 26.55], () => e.line([lx + 0.08, 0.9, 26.55], [lx + 0.08, 1.2, 26.55], rgba([170, 172, 172]), 3, fx)));
    out.push(piece(s, [lx + 0.1, lx + 0.52, 0.9, 0.92, 29.4, 30.2], C.charcoal, fin(0.64, 0.74), [0, 0.3, 0]));
    // Tall unit with fridge on the back wall
    const tall = fin(0.18, 0.4);
    out.push(piece(s, [R.x0, 0.6, 0, 2.4, R.z1 - 0.62, R.z1], C.sand, tall, [0, 0, 1]));
    out.push(piece(s, [0.7, 1.6, 0, 1.9, R.z1 - 0.65, R.z1 - 0.02], [184, 186, 186], fin(0.6, 0.7), [0, 0, 1]));
    out.push(piece(s, [0.6, 2.3, 2, 2.4, R.z1 - 0.62, R.z1], C.walnut, fin(0.4, 0.5), [0, 0, 1]));
    out.push(windowOn(s, R.x1, 26.5, 29.5, 1.0, 2.4, fin(0.3, 0.42), "r"));
    // Island with marble top + stools
    const isl = fin(0.46, 0.6);
    out.push(piece(s, [0.4, 1.4, 0, 0.86, 27.0, 29.8], C.walnut, isl, [0, 0, -1]));
    out.push(piece(s, [0.32, 1.62, 0.86, 0.92, 26.9, 29.9], C.marble, fin(0.52, 0.64), [0, 0.4, 0]));
    for (const z of [27.5, 28.4, 29.3]) {
      const k = fin(0.6, 0.72);
      out.push(piece(s, [1.72, 2.06, 0.62, 0.68, z - 0.17, z + 0.17], C.fabricD, k, [0.6, 0, 0], { noShadow: true }));
      out.push(piece(s, [1.86, 1.92, 0, 0.62, z - 0.03, z + 0.03], C.brass, k, [0.6, 0, 0]));
    }
    out.push(piece(s, [0.7, 0.9, 0.92, 1.12, 28.0, 28.2], C.sage, fin(0.82, 0.92), [0, 0.3, 0]));
    // Pantry wall (front, right of the opening) + open shelves (front, left)
    out.push(piece(s, [2.5, 4.4, 0, 2.4, R.z0, R.z0 + 0.6], C.sand, fin(0.36, 0.5), [0, 0, -0.8]));
    out.push(item(s, [3.45, 1.2, R.z0 + 0.61], () => {
      const k = fin(0.42, 0.52);
      for (const x of [2.5, 3.13, 3.77, 4.4]) e.line([x, 0.02, R.z0 + 0.61], [x, 2.38, R.z0 + 0.61], "rgba(150,136,116,0.6)", 1, k);
      for (const x of [3.05, 3.2, 3.7, 3.85]) e.line([x, 0.9, R.z0 + 0.612], [x, 1.5, R.z0 + 0.612], rgba(C.charcoal), 2, k);
    }));
    for (const y of [1.55, 2.0]) {
      out.push(piece(s, [-1.4, 0.5, y, y + 0.04, R.z0, R.z0 + 0.3], C.walnut, fin(0.5, 0.62), [0, 0, -0.4], { noShadow: true }));
      [-1.2, -0.85, -0.5, -0.1, 0.25].forEach((x, k) => {
        out.push(piece(s, [x, x + 0.14, y + 0.04, y + 0.2 + (k % 2) * 0.06, R.z0 + 0.08, R.z0 + 0.22], [C.ivory, C.terracotta, C.sage, C.sand, C.ink][(k + (y > 1.8 ? 2 : 0)) % 5], fin(0.7, 0.82), [0, 0.2, 0], { noShadow: true }));
      });
    }
    // Pendants over the island
    const lit = fin(0.78, 0.98);
    for (const z of [27.6, 29.2]) out.push(pendant(s, 0.9, 1.9, z, fin(0.62, 0.74), lit, 3.2));
    if (lit > 0) {
      out.push(item(s, [lx + 0.3, 1.45, 28], () => {
        e.line([lx + 0.3, 1.52, 25.5], [lx + 0.3, 1.52, 31], `rgba(255,214,160,${0.95 * lit})`, 3, 1);
        for (let z = 26; z < 31; z += 1) e.glow([lx + 0.15, 1.2, z], 1, C.warm, lit * 0.9);
      }));
    }
    return out;
  },

  corridor(t, fin, R, s) {
    const out = [];
    const e = s.e;
    for (const [x, z, side] of [[R.x0, 33, "l"], [R.x1, 34.4, "r"]]) {
      const k = fin(0.4, 0.58);
      const d = side === "l" ? 0.012 : -0.012;
      out.push(panel(s, quadX(x + d * 0.5, 0, 2.5, z - 0.06, z + 1.06), shade(C.wallWarm, 0.82), k, [x, 1.2, z + 0.5]));
      out.push(panel(s, quadX(x + d, 0, lerp(0, 2.4, k), z, z + 1), C.walnut, k, [x, 1.2, z + 0.5]));
      out.push(item(s, [x + d * 2, 1.05, z + 0.85], () => e.line([x + d * 2, 1.05, z + 0.82], [x + d * 2, 1.05, z + 0.7], rgba(C.brass), 3, fin(0.6, 0.7)), -0.5));
    }
    const lit = fin(0.78, 0.98);
    for (const z of [32.4, 35.9]) out.push(sconce(s, [R.x1 - 0.05, 2.0, z], lit, fin(0.6, 0.72)));
    for (const z of [32.4, 35.9]) out.push(sconce(s, [R.x0 + 0.05, 2.0, z], lit, fin(0.6, 0.72)));
    out.push(art(s, { axis: "x", at: R.x0, dir: 1, a0: 34.5, a1: 35.6, b0: 1.2, b1: 2.2 }, fin(0.7, 0.82), 2));
    out.push(art(s, { axis: "x", at: R.x1, dir: -1, a0: 32.0, a1: 33.2, b0: 1.2, b1: 2.2 }, fin(0.72, 0.84), 1));
    out.push(rug(s, 2.5, 3.9, 32, 36.6, fin(0.62, 0.72), [182, 160, 134], C.walnut));
    return out;
  },

  bedroom(t, fin, R, s) {
    const out = [];
    const e = s.e;
    const lit = fin(0.78, 0.98);
    // Headboard wall (back wall, left of the bath door)
    const hb = fin(0.3, 0.44);
    out.push(panel(s, quadZ(R.z1 - 0.01, 0, 4.4, 0, lerp(0, 3.3, hb)), C.walnut, hb, [2.2, 1.6, R.z1]));
    if (hb > 0.5) {
      out.push(item(s, [2.2, 1.6, R.z1], () => {
        for (let x = 0.4; x < 4.4; x += 0.4) e.line([x, 0, R.z1 - 0.012], [x, 3.3, R.z1 - 0.012], "rgba(70,48,32,0.5)", 1, hb);
      }, -0.5));
    }
    out.push(piece(s, [0.6, 3.8, 0.4, 1.4, R.z1 - 0.12, R.z1 - 0.02], C.fabricD, fin(0.44, 0.54), [0, 0, 0.4], { noShadow: true }));
    out.push(item(s, [2.2, 2.6, R.z1 - 0.02], () => e.line([0.4, 1.55, R.z1 - 0.03], [4.0, 1.55, R.z1 - 0.03], `rgba(255,206,150,${0.9 * lit})`, 3, 1)));
    // Bed
    out.push(rug(s, 0.2, 4.2, lerp(42.6, 40.4, fin(0.6, 0.7)), 42.8, fin(0.6, 0.7), C.sand, C.walnut));
    const bed = fin(0.48, 0.62);
    out.push(piece(s, [0.8, 3.6, 0, 0.4, 42.6, 44.9], C.walnut, bed, [0, 0, -1.2]));
    out.push(piece(s, [0.85, 3.55, 0.4, 0.62, 42.7, 44.85], C.white, fin(0.55, 0.66), [0, 0.5, 0]));
    out.push(piece(s, [0.8, 3.6, 0.6, 0.66, 42.6, 43.8], C.sand, fin(0.62, 0.72), [0, 0.4, -0.3]));
    out.push(piece(s, [0.8, 3.6, 0.66, 0.68, 42.6, 42.9], C.terracotta, fin(0.66, 0.74), [0, 0.4, -0.3], { noShadow: true }));
    out.push(piece(s, [1.1, 2.0, 0.62, 0.86, 44.4, 44.8], C.ivory, fin(0.66, 0.74), [0, 0.4, 0]));
    out.push(piece(s, [2.4, 3.3, 0.62, 0.86, 44.4, 44.8], C.ivory, fin(0.68, 0.76), [0, 0.4, 0]));
    out.push(piece(s, [1.9, 2.5, 0.62, 0.82, 44.2, 44.45], C.sage, fin(0.7, 0.78), [0, 0.4, 0]));
    for (const x of [0.1, 3.8]) {
      out.push(piece(s, [x, x + 0.6, 0, 0.55, 44.4, 44.95], C.walnut, fin(0.58, 0.68), [0, 0, -0.6]));
      out.push(item(s, [x + 0.3, 0.9, 44.7], () => {
        const k = fin(0.7, 0.8);
        e.box([x + 0.22, x + 0.38, 0.55, 0.9, 44.6, 44.76], C.sand, k);
        e.glow([x + 0.3, 0.85, 44.65], 1, C.warm, lit);
      }));
    }
    for (const x of [0.4, 4.1]) out.push(pendant(s, x, 1.6, 44.55, fin(0.66, 0.76), lit, 3.3));
    // Wardrobes along the left wall
    for (let i = 0; i < 5; i++) {
      const z = 37.4 + i * 0.9;
      const k = fin(0.36 + i * 0.03, 0.5 + i * 0.03);
      out.push(piece(s, [R.x0, R.x0 + 0.62, 0, 2.6, z, z + 0.88], i % 2 ? C.sage : shade(C.sage, 1.04), k, [-0.8, 0, 0]));
      out.push(item(s, [R.x0 + 0.63, 1.2, z + 0.44], () => e.line([R.x0 + 0.632, 0.9, z + 0.8], [R.x0 + 0.632, 1.6, z + 0.8], rgba(C.brass), 2, k)));
    }
    out.push(piece(s, [R.x0, R.x0 + 0.62, 2.6, 3.3, 37.4, 41.9], C.walnut, fin(0.42, 0.56), [0, 0.7, 0], { noShadow: true }));
    // Dressing unit + mirror on the right wall
    const dr = fin(0.56, 0.7);
    out.push(piece(s, [R.x1 - 0.5, R.x1, 0.7, 0.78, 40.4, 41.8], C.walnut, dr, [0.6, 0, 0]));
    out.push(panel(s, quadX(R.x1 - 0.01, 0.95, lerp(0.95, 2.4, fin(0.64, 0.76)), 40.6, 41.6), [212, 220, 222], fin(0.64, 0.76), [R.x1, 1.7, 41.1]));
    out.push(piece(s, [R.x1 - 0.9, R.x1 - 0.5, 0, 0.45, 40.9, 41.3], C.fabricD, fin(0.66, 0.76), [0.6, 0, 0]));
    out.push(windowOn(s, R.x1, 37.6, 39.6, 0.5, 2.7, fin(0.3, 0.45), "r"));
    out.push(curtain(s, R.x1, 37.3, 38.2, 3.3, fin(0.72, 0.84), "r"));
    out.push(curtain(s, R.x1, 39, 39.9, 3.3, fin(0.72, 0.84), "r"));
    out.push(art(s, { axis: "x", at: R.x1, dir: -1, a0: 42.4, a1: 44.2, b0: 1.2, b1: 2.4 }, fin(0.72, 0.84), 0));
    out.push(plant(s, 6.5, 44.4, 1.2, fin(0.82, 0.92), true));
    // Front wall: study desk + shelf to the right of the door, art to the left
    const dk = fin(0.5, 0.64);
    out.push(piece(s, [4.4, 6.4, 0.72, 0.76, R.z0, R.z0 + 0.6], C.walnut, dk, [0, 0, -0.6]));
    out.push(piece(s, [4.4, 4.46, 0, 0.72, R.z0, R.z0 + 0.6], C.walnutD, dk, [0, 0, -0.6]));
    out.push(piece(s, [6.34, 6.4, 0, 0.72, R.z0, R.z0 + 0.6], C.walnutD, dk, [0, 0, -0.6]));
    out.push(piece(s, [4.4, 6.4, 1.6, 1.64, R.z0, R.z0 + 0.28], C.walnut, fin(0.56, 0.68), [0, 0, -0.4], { noShadow: true }));
    out.push(piece(s, [4.6, 5.0, 1.64, 1.9, R.z0 + 0.06, R.z0 + 0.24], C.ink, fin(0.7, 0.8), [0, 0.2, 0], { noShadow: true }));
    out.push(piece(s, [5.6, 5.75, 1.64, 1.95, R.z0 + 0.08, R.z0 + 0.22], C.terracotta, fin(0.72, 0.82), [0, 0.2, 0], { noShadow: true }));
    out.push(piece(s, [5.1, 5.7, 0, 0.48, R.z0 + 0.75, R.z0 + 1.2], C.fabric, fin(0.62, 0.72), [0, 0, 0.6]));
    out.push(piece(s, [5.1, 5.7, 0.48, 0.95, R.z0 + 1.14, R.z0 + 1.2], C.fabric, fin(0.62, 0.72), [0, 0, 0.6], { noShadow: true }));
    out.push(item(s, [6.0, 0.95, R.z0 + 0.2], () => {
      const k = fin(0.7, 0.8);
      e.box([5.95, 6.05, 0.76, 1.2, R.z0 + 0.15, R.z0 + 0.25], C.brass, k);
      e.glow([6.0, 1.15, R.z0 + 0.25], 0.8, C.warm, lit);
    }));
    out.push(art(s, { axis: "z", at: R.z0, dir: 1, a0: 0.2, a1: 2.2, b0: 1.15, b1: 2.45 }, fin(0.7, 0.84), 1));
    return out;
  },

  bathroom(t, fin, R, s) {
    const out = [];
    const e = s.e;
    const wt = fin(0.18, 0.4);
    const tileC = [206, 196, 182];
    const tiled = [
      { pts: quadZ(R.z1 - 0.01, R.x0, R.x1, 0, lerp(0, 3, wt)), c: [6, 1.5, R.z1], grid: (y) => [[R.x0, y, R.z1 - 0.02], [R.x1, y, R.z1 - 0.02]], cols: (x) => [[x, 0, R.z1 - 0.02], [x, lerp(0, 3, wt), R.z1 - 0.02]], a: [R.x0, R.x1] },
      { pts: quadX(R.x1 - 0.01, 0, lerp(0, 3, wt), R.z0, R.z1), c: [R.x1, 1.5, 47], grid: (y) => [[R.x1 - 0.02, y, R.z0], [R.x1 - 0.02, y, R.z1]], cols: (z) => [[R.x1 - 0.02, 0, z], [R.x1 - 0.02, lerp(0, 3, wt), z]], a: [R.z0, R.z1] },
      { pts: quadX(R.x0 + 0.01, 0, lerp(0, 1.4, wt), R.z0, R.z1), c: [R.x0, 0.7, 47], grid: (y) => [[R.x0 + 0.02, y, R.z0], [R.x0 + 0.02, y, R.z1]], cols: (z) => [[R.x0 + 0.02, 0, z], [R.x0 + 0.02, lerp(0, 1.4, wt), z]], a: [R.z0, R.z1] },
    ];
    for (const T of tiled) {
      out.push(panel(s, T.pts, tileC, wt, T.c));
      if (wt > 0.3) {
        out.push(item(s, T.c, () => {
          for (let u = T.a[0] + 0.6; u < T.a[1]; u += 0.6) { const [a, b] = T.cols(u); e.line(a, b, "rgba(170,160,146,0.5)", 1, wt); }
          for (let y = 1.2; y < lerp(0, 3, wt); y += 1.2) { const [a, b] = T.grid(y); e.line(a, b, "rgba(170,160,146,0.5)", 1, wt); }
        }, -0.5));
      }
    }
    // Feature stone niche on the back wall
    const ni = fin(0.5, 0.62);
    out.push(panel(s, quadZ(R.z1 - 0.02, 6.6, 7.6, 1.1, 1.7), C.walnut, ni, [7.1, 1.4, R.z1]));
    // Floating vanity, basin, round mirror
    const v = fin(0.42, 0.56);
    out.push(piece(s, [4.6, 6.4, 0.45, 0.88, R.z1 - 0.55, R.z1 - 0.02], C.walnut, v, [0, 0, -0.8], { noShadow: true }));
    out.push(piece(s, [4.58, 6.42, 0.88, 0.92, R.z1 - 0.57, R.z1 - 0.02], C.white, fin(0.5, 0.6), [0, 0.3, 0]));
    out.push(piece(s, [5.2, 5.8, 0.92, 1.06, R.z1 - 0.45, R.z1 - 0.12], C.white, fin(0.56, 0.66), [0, 0.4, 0]));
    out.push(item(s, [5.5, 1.1, R.z1 - 0.08], () => e.line([5.5, 1.0, R.z1 - 0.05], [5.5, 1.22, R.z1 - 0.05], rgba(C.brass), 3, fin(0.62, 0.7))));
    const m = fin(0.6, 0.72);
    out.push(item(s, [5.5, 1.75, R.z1 - 0.015], () => {
      e.disc([5.5, 1.75, R.z1 - 0.015], 0.48 * m, C.brass, m);
      e.disc([5.5, 1.75, R.z1 - 0.02], 0.45 * m, [214, 222, 224], m);
    }, -0.5));
    // Glass shower enclosure (right)
    const gl = fin(0.6, 0.74);
    out.push(item(s, [7, 1.2, 47.2], () => {
      e.poly(quadX(6.9, 0, lerp(0, 2.2, gl), 46, 48.4), [200, 216, 220], gl * 0.35);
      e.line([6.9, 0, 46], [6.9, 2.2 * gl, 46], rgba(C.charcoal), 2, gl);
      e.line([6.9, 2.2 * gl, 46], [6.9, 2.2 * gl, 48.4], rgba(C.charcoal), 2, gl);
      e.line([7.6, 2.3, 47.3], [7.6, 2.0, 47.3], rgba(C.brass), 3, fin(0.7, 0.78));
      e.disc([7.55, 2.0, 47.3], 0.1, C.brass, fin(0.7, 0.78));
    }));
    // Wall-hung WC on the left wall
    const wc = fin(0.5, 0.64);
    out.push(piece(s, [R.x0, R.x0 + 0.55, 0.35, 0.75, 46.6, 47.1], C.white, wc, [-0.6, 0, 0], { noShadow: true }));
    out.push(panel(s, quadX(R.x0 + 0.02, 0.9, 1.4, 46.6, 47.1), C.walnut, wc, [R.x0, 1.1, 46.85]));
    // Towel ladder + plant on the front wall
    const tl = fin(0.66, 0.78);
    out.push(item(s, [4.7, 1.0, R.z0 + 0.1], () => {
      e.line([4.45, 0.1, R.z0 + 0.12], [4.45, 1.8, R.z0 + 0.12], rgba(C.walnut), 3, tl);
      e.line([4.95, 0.1, R.z0 + 0.12], [4.95, 1.8, R.z0 + 0.12], rgba(C.walnut), 3, tl);
      e.poly(quadZ(R.z0 + 0.13, 4.47, 4.93, 0.9, 1.45), C.sand, tl);
    }));
    out.push(plant(s, 7.3, R.z0 + 0.4, 1.0, fin(0.8, 0.9)));
    const lit = fin(0.78, 0.98);
    out.push(item(s, [5.5, 1.75, R.z1 - 0.01], () => e.glow([5.5, 1.75, R.z1 - 0.03], 1.1, C.warmSoft, lit)));
    return out;
  },
};

export { ROOMS, smooth };

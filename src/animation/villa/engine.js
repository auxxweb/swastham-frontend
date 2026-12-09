/**
 * Minimal 3D → 2D canvas engine used by the procedural villa illustration.
 * Right-handed: x → right, y → up, z → forward (into the screen).
 */

export const clamp01 = (t) => (t < 0 ? 0 : t > 1 ? 1 : t);
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (t) => {
  t = clamp01(t);
  return t * t * (3 - 2 * t);
};
/** Eased 0→1 progress of `t` within window [a, b]. */
export const win = (t, a, b) => smooth((t - a) / (b - a));
export const mix = (c1, c2, t) => [lerp(c1[0], c2[0], t), lerp(c1[1], c2[1], t), lerp(c1[2], c2[2], t)];
export const shade = (c, f) => [c[0] * f, c[1] * f, c[2] * f];
export const rgba = (c, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;

const NEAR = 0.08;

export class Engine {
  constructor(ctx) {
    this.ctx = ctx;
    this.cam = { x: 0, y: 1.6, z: 0, yaw: 0, pitch: 0 };
    this.W = 1;
    this.H = 1;
    this.F = 1;
    this.fog = [200, 194, 186];
    this.fogAmount = 0.35;
    this.fogDist = 26;
  }

  setViewport(W, H) {
    this.W = W;
    this.H = H;
    // Wide lens on landscape, slightly tighter on portrait so rooms still read.
    this.F = Math.max(W * 0.6, H * 0.44);
  }

  /** World point → camera space. */
  toCam(p) {
    const { cam } = this;
    const dx = p[0] - cam.x;
    const dy = p[1] - cam.y;
    const dz = p[2] - cam.z;
    const c = Math.cos(cam.yaw);
    const s = Math.sin(cam.yaw);
    const x = dx * c - dz * s;
    let z = dx * s + dz * c;
    const cp = Math.cos(cam.pitch);
    const sp = Math.sin(cam.pitch);
    const y = dy * cp - z * sp;
    z = dy * sp + z * cp;
    return [x, y, z];
  }

  proj(c) {
    return [this.W / 2 + (c[0] * this.F) / c[2], this.H / 2 - (c[1] * this.F) / c[2]];
  }

  /** Sutherland–Hodgman clip against the near plane (camera space). */
  clip(poly) {
    const out = [];
    for (let i = 0; i < poly.length; i++) {
      const a = poly[i];
      const b = poly[(i + 1) % poly.length];
      const ain = a[2] >= NEAR;
      const bin = b[2] >= NEAR;
      if (ain) out.push(a);
      if (ain !== bin) {
        const t = (NEAR - a[2]) / (b[2] - a[2]);
        out.push([lerp(a[0], b[0], t), lerp(a[1], b[1], t), NEAR]);
      }
    }
    return out;
  }

  /** Projects a world polygon; returns screen points and mean depth, or null. */
  screen(pts) {
    const cam = this.clip(pts.map((p) => this.toCam(p)));
    if (cam.length < 2) return null;
    let depth = 0;
    for (const c of cam) depth += c[2];
    return { pts: cam.map((c) => this.proj(c)), depth: depth / cam.length };
  }

  fogged(color, depth) {
    const f = clamp01(depth / this.fogDist) * this.fogAmount;
    return mix(color, this.fog, f);
  }

  path(pts) {
    const { ctx } = this;
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.closePath();
  }

  /** Filled polygon, optionally stroked. */
  poly(pts, color, alpha = 1, stroke = null) {
    if (alpha <= 0.002) return;
    const s = this.screen(pts);
    if (!s || s.pts.length < 3) return;
    const { ctx } = this;
    ctx.globalAlpha = alpha;
    ctx.beginPath();
    this.path(s.pts);
    ctx.fillStyle = rgba(this.fogged(color, s.depth));
    ctx.fill();
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 1;
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }

  /** Polygon with rectangular holes (even-odd), e.g. a wall with a doorway. */
  polyHoles(outer, holes, color, alpha = 1) {
    if (alpha <= 0.002) return;
    const s = this.screen(outer);
    if (!s || s.pts.length < 3) return;
    const { ctx } = this;
    ctx.globalAlpha = alpha;
    ctx.beginPath();
    this.path(s.pts);
    for (const h of holes) {
      const hs = this.screen(h);
      if (hs && hs.pts.length >= 3) this.path(hs.pts);
    }
    ctx.fillStyle = rgba(this.fogged(color, s.depth));
    ctx.fill("evenodd");
    ctx.globalAlpha = 1;
  }

  line(a, b, color, width = 1, alpha = 1) {
    if (alpha <= 0.002) return;
    const s = this.screen([a, b]);
    if (!s || s.pts.length < 2) return;
    const { ctx } = this;
    ctx.globalAlpha = alpha;
    ctx.beginPath();
    ctx.moveTo(s.pts[0][0], s.pts[0][1]);
    ctx.lineTo(s.pts[1][0], s.pts[1][1]);
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.stroke();
    ctx.globalAlpha = 1;
  }

  /** Axis-aligned box: draws only the faces turned towards the camera. */
  box(b, color, alpha = 1, opts = {}) {
    if (alpha <= 0.002) return;
    const [x0, x1, y0, y1, z0, z1] = b;
    const { cam } = this;
    const edge = opts.edge;
    const faces = [];
    if (cam.z < z0) faces.push([[[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0]], 1]);
    if (cam.z > z1) faces.push([[[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], 0.92]);
    if (cam.x < x0) faces.push([[[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]], 0.84]);
    if (cam.x > x1) faces.push([[[x1, y0, z0], [x1, y0, z1], [x1, y1, z1], [x1, y1, z0]], 0.84]);
    if (cam.y > y1) faces.push([[[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]], opts.topLight ?? 1.07]);
    if (cam.y < y0) faces.push([[[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]], 0.7]);
    for (const [pts, f] of faces) {
      this.poly(pts, shade(color, f), alpha, edge);
    }
  }

  /** Camera-facing disc (foliage, pendant shades, glow cores). */
  disc(p, r, color, alpha = 1) {
    const c = this.toCam(p);
    if (c[2] < NEAR) return;
    const s = this.proj(c);
    const rr = (r * this.F) / c[2];
    if (rr < 0.3) return;
    const { ctx } = this;
    ctx.globalAlpha = alpha;
    ctx.beginPath();
    ctx.arc(s[0], s[1], rr, 0, Math.PI * 2);
    ctx.fillStyle = rgba(this.fogged(color, c[2]));
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  /** Additive radial light. */
  glow(p, r, color, alpha = 1) {
    if (alpha <= 0.01) return;
    const c = this.toCam(p);
    if (c[2] < NEAR) return;
    const s = this.proj(c);
    const rr = (r * this.F) / c[2];
    if (rr < 1) return;
    const { ctx } = this;
    const g = ctx.createRadialGradient(s[0], s[1], 0, s[0], s[1], rr);
    g.addColorStop(0, rgba(color, 0.55 * alpha));
    g.addColorStop(0.35, rgba(color, 0.2 * alpha));
    g.addColorStop(1, rgba(color, 0));
    ctx.globalCompositeOperation = "lighter";
    ctx.fillStyle = g;
    ctx.fillRect(s[0] - rr, s[1] - rr, rr * 2, rr * 2);
    ctx.globalCompositeOperation = "source-over";
  }

  depthOf(p) {
    return this.toCam(p)[2];
  }
}

/** Catmull–Rom interpolation across camera keyframes keyed by progress `p`. */
export function cameraAt(keys, p) {
  if (p <= keys[0].p) return { ...keys[0] };
  const last = keys[keys.length - 1];
  if (p >= last.p) return { ...last };
  let i = 0;
  while (i < keys.length - 2 && p > keys[i + 1].p) i++;
  const k0 = keys[Math.max(0, i - 1)];
  const k1 = keys[i];
  const k2 = keys[i + 1];
  const k3 = keys[Math.min(keys.length - 1, i + 2)];
  const u = (p - k1.p) / (k2.p - k1.p);
  const cr = (a, b, c, d) => {
    const u2 = u * u;
    const u3 = u2 * u;
    return 0.5 * (2 * b + (-a + c) * u + (2 * a - 5 * b + 4 * c - d) * u2 + (-a + 3 * b - 3 * c + d) * u3);
  };
  const out = {};
  for (const key of ["x", "y", "z", "yaw", "pitch"]) {
    out[key] = cr(k0[key] ?? 0, k1[key] ?? 0, k2[key] ?? 0, k3[key] ?? 0);
  }
  return out;
}

/**
 * Scroll-scrubbed image sequence loader + canvas painter.
 *
 * - Never loads the whole sequence up front: frames are fetched in a window
 *   around the playhead (direction-aware), with limited concurrency.
 * - Decoded frames are cached; when the exact frame is not ready the nearest
 *   decoded frame is painted, so scrubbing never shows a blank canvas.
 * - Reports initial-load progress and fails over if too many frames error.
 */
export class FrameSequence {
  constructor({ count, path, preloadAhead = 40, preloadBehind = 10, concurrency = 6, onProgress, onFatal }) {
    this.count = count;
    this.path = path;
    this.ahead = preloadAhead;
    this.behind = preloadBehind;
    this.concurrency = concurrency;
    this.onProgress = onProgress;
    this.onFatal = onFatal;
    this.frames = new Array(count).fill(null);
    this.state = new Uint8Array(count); // 0 idle, 1 loading, 2 ready, 3 error
    this.active = 0;
    this.queue = [];
    this.errors = 0;
    this.dir = 1;
    this.last = 0;
    this.disposed = false;
  }

  /** Initial warm-up: first frames + sparse keyframes across the sequence. */
  prime(initial = 24) {
    const want = [];
    for (let i = 0; i < Math.min(initial, this.count); i++) want.push(i);
    const stride = Math.max(1, Math.floor(this.count / 24));
    for (let i = 0; i < this.count; i += stride) want.push(i);
    this.primeSet = new Set(want);
    this.enqueue(want);
  }

  enqueue(indices) {
    for (const i of indices) {
      if (i >= 0 && i < this.count && this.state[i] === 0 && !this.queue.includes(i)) this.queue.push(i);
    }
    this.pump();
  }

  pump() {
    while (!this.disposed && this.active < this.concurrency && this.queue.length) {
      const i = this.queue.shift();
      if (this.state[i] !== 0) continue;
      this.load(i);
    }
  }

  load(i) {
    this.state[i] = 1;
    this.active++;
    const img = new Image();
    img.decoding = "async";
    img.src = this.path(i + 1);
    const done = (ok) => {
      this.active--;
      if (this.disposed) return;
      if (ok) {
        this.frames[i] = img;
        this.state[i] = 2;
      } else {
        this.state[i] = 3;
        this.errors++;
        if (this.errors > Math.max(5, this.count * 0.05)) this.onFatal?.(new Error("Too many frames failed to load"));
      }
      if (this.primeSet?.has(i)) {
        let ready = 0;
        for (const k of this.primeSet) if (this.state[k] >= 2) ready++;
        this.onProgress?.(ready / this.primeSet.size);
      }
      this.pump();
    };
    img.onload = () => (img.decode ? img.decode().then(() => done(true), () => done(true)) : done(true));
    img.onerror = () => done(false);
  }

  /** Call on every playhead move; schedules the surrounding window. */
  seek(index) {
    this.dir = index >= this.last ? 1 : -1;
    this.last = index;
    const want = [];
    const ahead = this.dir > 0 ? this.ahead : this.behind;
    const behind = this.dir > 0 ? this.behind : this.ahead;
    for (let d = 0; d <= Math.max(ahead, behind); d++) {
      if (d <= ahead) want.push(index + d * this.dir);
      if (d && d <= behind) want.push(index - d * this.dir);
    }
    // Re-prioritise: drop stale queued items far from the playhead.
    this.queue = this.queue.filter((i) => Math.abs(i - index) <= Math.max(ahead, behind) * 2);
    this.queue.unshift(...want.filter((i) => i >= 0 && i < this.count && this.state[i] === 0));
    this.queue = [...new Set(this.queue)];
    this.pump();
  }

  nearest(index) {
    if (this.state[index] === 2) return this.frames[index];
    for (let d = 1; d < this.count; d++) {
      const a = index - d * this.dir;
      const b = index + d * this.dir;
      if (a >= 0 && a < this.count && this.state[a] === 2) return this.frames[a];
      if (b >= 0 && b < this.count && this.state[b] === 2) return this.frames[b];
    }
    return null;
  }

  /** Paints frame `index` with object-fit: cover. Returns false if nothing ready. */
  draw(ctx, index, W, H) {
    const img = this.nearest(index);
    if (!img) return false;
    const s = Math.max(W / img.naturalWidth, H / img.naturalHeight);
    const w = img.naturalWidth * s;
    const h = img.naturalHeight * s;
    ctx.drawImage(img, (W - w) / 2, (H - h) / 2, w, h);
    return true;
  }

  dispose() {
    this.disposed = true;
    this.queue = [];
    this.frames = [];
  }
}

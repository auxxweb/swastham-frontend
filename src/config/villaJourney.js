/**
 * ─────────────────────────────────────────────────────────────────────────────
 *  "FROM STRUCTURE TO SOUL" — cinematic villa journey configuration
 * ─────────────────────────────────────────────────────────────────────────────
 *
 * Everything that controls the scroll journey lives here. Edit timings, copy or
 * asset locations without touching the animation code.
 *
 * Scenes: `start` / `end` are fractions (0–1) of the whole pinned scroll.
 *
 * FRAME ASSETS
 * ------------
 * The journey renders an image sequence to <canvas>. Until the final Blender
 * render is delivered (`frames.desktop.count === 0`), a procedural
 * architectural drawing is shown instead: an illustration, clearly not a photo.
 *
 * When frames arrive (see docs/villa-frames.md):
 *   1. Export the camera animation as numbered WebP (or AVIF) frames:
 *        public/villa/desktop/frame_0001.webp … frame_0600.webp  (1920×1080)
 *        public/villa/mobile/frame_0001.webp  … frame_0300.webp  (1080×1920)
 *   2. Set `count` below for each set. Nothing else changes.
 */

export const villaJourney = {
  /** Pinned scroll length, in viewport heights. */
  scrollLength: { desktop: 15, mobile: 13 },

  /** Smoothing applied to scroll → frame (seconds of lag; 0 = immediate). */
  scrub: 0.6,

  frames: {
    desktop: {
      count: 0, // ← set to the number of rendered frames when available
      path: (i) => `/villa/desktop/frame_${String(i).padStart(4, "0")}.webp`,
      width: 1920,
      height: 1080,
    },
    mobile: {
      count: 0,
      path: (i) => `/villa/mobile/frame_${String(i).padStart(4, "0")}.webp`,
      width: 1080,
      height: 1920,
    },
    /** Width below which the mobile set is used. */
    mobileBreakpoint: 768,
    /** Frames fetched ahead of / behind the playhead. */
    preloadAhead: 40,
    preloadBehind: 10,
    /** Concurrent image requests while preloading. */
    concurrency: 6,
  },

  scenes: [
    {
      id: "exterior",
      label: "Exterior",
      start: 0,
      end: 0.08,
      kicker: "Chapter 01 — Arrival",
      title: "Every beautiful home begins with a vision.",
      text: null,
      describe: "An unfinished contemporary Kerala villa in daylight. As you scroll, the facade is completed and the camera approaches the entrance.",
    },
    {
      id: "entrance",
      label: "Entrance",
      start: 0.08,
      end: 0.16,
      kicker: "Chapter 02 — Threshold",
      title: "The door opens.",
      text: "Floors, finishes and light arrive as you step inside.",
      describe: "The front door opens and the camera passes through. The entrance is finished with flooring, paint, timber detailing and lighting.",
    },
    {
      id: "foyer",
      label: "Foyer",
      start: 0.16,
      end: 0.23,
      kicker: "Chapter 03 — Foyer",
      title: "First impressions, considered.",
      text: "Panelling, a console and a mirror — the welcome every guest remembers.",
      describe: "A hallway receives flooring, wall finishes, timber panels, a console, a mirror and recessed lights.",
    },
    {
      id: "living",
      label: "Living Room",
      start: 0.23,
      end: 0.36,
      kicker: "Chapter 04 — Living",
      title: "Designed around the way you live.",
      text: "Feature wall, false ceiling, cove light and seating — assembled piece by piece.",
      describe: "A raw living room is finished: flooring, skirting, false ceiling with cove lighting, a TV feature wall, timber panels, a sofa, coffee table, curtains, rug and ambient light.",
    },
    {
      id: "dining",
      label: "Dining",
      start: 0.36,
      end: 0.44,
      kicker: "Chapter 05 — Dining",
      title: "Where the day comes together.",
      text: "A table, a sideboard and a pendant's warm pool of light.",
      describe: "The dining area receives floor finishes, a feature wall, a table and chairs, pendant lighting and a sideboard.",
    },
    {
      id: "kitchen",
      label: "Kitchen",
      start: 0.44,
      end: 0.56,
      kicker: "Chapter 06 — Kitchen",
      title: "Crafted with precision. Designed for everyday living.",
      text: "Carcass, shutter, hardware — built in our own facility in Kochi.",
      describe: "Kitchen carcasses, wall cabinets, drawers, shutters, handles, countertop, backsplash, sink and under-cabinet lighting are installed, with an exploded view of one cabinet's assembly.",
    },
    {
      id: "corridor",
      label: "Corridor",
      start: 0.56,
      end: 0.63,
      kicker: "Chapter 07 — Private wing",
      title: "A quieter register.",
      text: "Timber doors and soft light lead to the bedrooms.",
      describe: "A corridor towards the bedrooms gains flooring, finished walls, timber doors and ambient lighting.",
    },
    {
      id: "bedroom",
      label: "Bedroom",
      start: 0.63,
      end: 0.76,
      kicker: "Chapter 08 — Master bedroom",
      title: "Every detail has a purpose.",
      text: "Headboard wall, wardrobes, dressing unit and layered light.",
      describe: "The master bedroom receives flooring, a headboard wall, a bed, bedside tables, wardrobes, a dressing unit, curtains and ceiling lights.",
    },
    {
      id: "bathroom",
      label: "Bathroom",
      start: 0.76,
      end: 0.87,
      kicker: "Chapter 09 — Bath",
      title: "Calm, from tile to tap.",
      text: "Stone tiles, a floating vanity and a glass enclosure.",
      describe: "The bathroom receives floor and wall tiles, a vanity cabinet, basin, mirror, shower enclosure, fittings and lighting.",
    },
    {
      id: "final",
      label: "Home",
      start: 0.87,
      end: 1,
      kicker: "Swastam Interiors",
      title: "A house becomes a home.",
      text: "Thoughtfully designed. Precisely crafted. Beautifully lived.",
      describe: "The completed villa interior with every light on.",
      final: true,
    },
  ],
};

export function sceneAt(progress) {
  const s = villaJourney.scenes;
  for (let i = s.length - 1; i >= 0; i--) if (progress >= s[i].start) return i;
  return 0;
}

# Villa journey: frame export spec

Use this spec to render the "From Structure to Soul" camera animation in Blender and drop it into the site.

## Story and timing

The site maps scroll position (0–100 %) to frames linearly, so each chapter should take up its share of the frames:

| # | Chapter | Scroll % | Frames (of 600) | What happens |
| --- | --- | --- | --- | --- |
| 1 | Exterior | 0–8 | 1–48 | Raw villa under construction, scaffolding, camera approaches the entrance |
| 2 | Entrance | 8–16 | 49–96 | Door frame and shutter fitted; camera crosses the threshold |
| 3 | Foyer | 16–23 | 97–138 | Panelling, console, mirror, lighting appear |
| 4 | Living | 23–36 | 139–216 | Flooring, false ceiling, cove light, TV unit, sofa assemble |
| 5 | Dining | 36–44 | 217–264 | Table, chairs, pendant, sideboard |
| 6 | Kitchen | 44–56 | 265–336 | Modular kitchen; one cabinet shown exploded (carcass, shutter, drawer, hardware) then assembling |
| 7 | Corridor | 56–63 | 337–378 | Wall panelling and lighting along the private wing |
| 8 | Bedroom | 63–76 | 379–456 | Headboard wall, wardrobes, dressing unit, layered light |
| 9 | Bathroom | 76–87 | 457–522 | Tiles, floating vanity, mirror, glass enclosure |
| 10 | Final reveal | 87–100 | 523–600 | Camera pulls back out to the finished villa at dusk, lights on |

If you change the chapter boundaries, update `start` and `end` in `src/config/villaJourney.js` to match.

## Export

| | Desktop | Mobile |
| --- | --- | --- |
| Resolution | 1920 × 1080 (16:9) | 1080 × 1920 (9:16), reframed rather than cropped |
| Frames | 400–600 | 250–300; the mobile scroll is shorter |
| Format | WebP, quality 75–80 | WebP, quality 70–75 |
| Target size | 60–120 KB per frame | 40–80 KB per frame |
| Path | `public/villa/desktop/frame_0001.webp` … | `public/villa/mobile/frame_0001.webp` … |

- Number frames with 4 digits, starting at `0001`.
- Keep the left third of the desktop frame (and the bottom 40 % of the mobile frame) calm enough for white caption text. The page adds a soft dark gradient there.
- On the final frames, keep the centre readable: the closing caption and buttons are centred.
- Avoid flashing or strobing light changes between frames.

Batch conversion from a PNG render, for example:

```bash
# requires libwebp (cwebp)
for f in render/*.png; do cwebp -q 78 "$f" -o "public/villa/desktop/$(basename "${f%.png}").webp"; done
```

## Enable

In `src/config/villaJourney.js`:

```js
frames: {
  desktop: { count: 600, ... },
  mobile:  { count: 300, ... },
}
```

Then run `npm run build`. With `count > 0` the canvas plays the frames:

- Frames load progressively around the scroll position: 40 ahead, 10 behind, 6 at a time.
- While a frame is loading, the nearest decoded frame is drawn.
- If loading fails, the illustrated fallback takes over.
- The "Illustrative visualisation" label disappears automatically in frame mode.

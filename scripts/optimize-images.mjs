/**
 * Image pipeline.
 * Source photographs live in /assets-src (never served directly).
 * This script writes responsive AVIF / WebP / JPEG variants to /public/images.
 *
 *   npm run images
 *
 * To add a new photograph: drop it in assets-src/projects/, run the script,
 * then reference it by its file name (without extension) in src/data/fallback/images.js.
 */
import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const root = path.resolve(import.meta.dirname, "..");
const SRC = path.join(root, "assets-src");
const OUT = path.join(root, "public", "images");
const WIDTHS = [480, 800, 1024];

async function ensure(dir) {
  await fs.mkdir(dir, { recursive: true });
}

async function photos() {
  const dir = path.join(SRC, "projects");
  const out = path.join(OUT, "projects");
  await ensure(out);
  const files = (await fs.readdir(dir)).filter((f) => /\.(jpe?g|png)$/i.test(f));
  const meta = {};
  for (const file of files) {
    const name = path.parse(file).name;
    const input = sharp(path.join(dir, file));
    const { width, height } = await input.metadata();
    meta[name] = { width, height };
    for (const w of WIDTHS.filter((x) => x <= width)) {
      const base = input.clone().resize({ width: w, withoutEnlargement: true });
      await base.clone().avif({ quality: 52, effort: 6 }).toFile(path.join(out, `${name}-${w}.avif`));
      await base.clone().webp({ quality: 74 }).toFile(path.join(out, `${name}-${w}.webp`));
      await base.clone().jpeg({ quality: 78, mozjpeg: true }).toFile(path.join(out, `${name}-${w}.jpg`));
    }
    // tiny blurred placeholder colour
    const { dominant } = await input.stats();
    meta[name].color = `rgb(${dominant.r},${dominant.g},${dominant.b})`;
    console.log("✓", name);
  }
  await fs.writeFile(
    path.join(root, "src", "data", "fallback", "image-meta.json"),
    JSON.stringify(meta, null, 2) + "\n"
  );
}

async function brand() {
  const dir = path.join(SRC, "brand");
  const out = path.join(OUT, "brand");
  await ensure(out);
  for (const name of ["logo-dark", "logo-light"]) {
    const trimmed = await sharp(path.join(dir, `${name}.png`)).trim({ threshold: 10 }).toBuffer();
    await sharp(trimmed).resize({ height: 160 }).png({ compressionLevel: 9 }).toFile(path.join(out, `${name}.png`));
    await sharp(trimmed).resize({ height: 160 }).webp({ quality: 90 }).toFile(path.join(out, `${name}.webp`));
  }
  // Social share image 1200x630 built from the strongest living room render.
  await sharp(path.join(SRC, "projects", "project-13.jpg"))
    .resize(1200, 630, { fit: "cover" })
    .jpeg({ quality: 82, mozjpeg: true })
    .toFile(path.join(out, "og-share.jpg"));
  // Apple touch icon / PWA icon from the dark logo mark area.
  const dark = await sharp(path.join(out, "logo-dark.png")).toBuffer();
  const icon = await sharp(dark).extract({ left: 0, top: 0, width: 150, height: 112 }).toBuffer();
  if (icon) {
    await sharp({ create: { width: 512, height: 512, channels: 4, background: "#F5F1EA" } })
      .composite([{ input: await sharp(icon).resize(380, 380, { fit: "contain", background: "#F5F1EA00" }).toBuffer(), gravity: "center" }])
      .png()
      .toFile(path.join(out, "icon-512.png"));
    await sharp(path.join(out, "icon-512.png")).resize(180, 180).png().toFile(path.join(out, "apple-touch-icon.png"));
  }
  console.log("✓ brand");
}

await ensure(path.join(root, "src", "data"));
await photos();
await brand();

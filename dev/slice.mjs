// node dev/slice.mjs <png> <segmentHeight> <outWidth>  → writes <png>-N.jpg
import sharp from "sharp";
const [file, segH = "2400", outW = "900"] = process.argv.slice(2);
const img = sharp(file);
const { width, height } = await img.metadata();
let n = 0;
for (let top = 0; top < height; top += +segH) {
  const h = Math.min(+segH, height - top);
  await sharp(file).extract({ left: 0, top, width, height: h }).resize({ width: +outW }).jpeg({ quality: 80 }).toFile(`${file.replace(/\.png$/, "")}-${n++}.jpg`);
}
console.log(file, width + "x" + height, n, "segments");

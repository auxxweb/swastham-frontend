import { cloudinaryUrl, IMAGE_WIDTHS, imageInfo } from "../../lib/images.js";
import { asset } from "../../lib/base.js";

const REMOTE_WIDTHS = [480, 800, 1200, 1600, 2000];

/**
 * Responsive image with intrinsic size (no layout shift) and a placeholder colour.
 * `name` accepts a built-in image key or a CMS image object (see lib/images.js).
 *
 * @param {string|object} name   image reference
 * @param {string} sizes  responsive sizes hint
 * @param {boolean} priority  eager + high fetch priority (LCP images)
 * @param {string} ratio  optional CSS aspect-ratio for the frame (crop)
 */
export default function Picture({ name, sizes = "100vw", priority = false, ratio, alt, className = "", hover = false, style, position }) {
  const im = imageInfo(name);
  const frame = { aspectRatio: ratio, backgroundColor: im?.color || "#d8cfc3", ...style };
  const cls = `pic${hover ? " pic--hover" : ""} ${className}`;
  if (!im) return <div className={cls} style={frame} aria-hidden="true" />;
  const imgProps = {
    sizes,
    width: im.width,
    height: im.height,
    alt: alt ?? im.alt,
    loading: priority ? "eager" : "lazy",
    decoding: priority ? "sync" : "async",
    fetchPriority: priority ? "high" : undefined,
    style: position ? { objectPosition: position } : undefined,
  };

  if (im.kind === "remote") {
    const widths = REMOTE_WIDTHS.filter((w) => w <= im.width);
    if (!widths.length) widths.push(im.width);
    return (
      <div className={cls} style={frame}>
        {im.cloudinary ? (
          <img src={cloudinaryUrl(im.url, widths[widths.length - 1])} srcSet={widths.map((w) => `${cloudinaryUrl(im.url, w)} ${w}w`).join(", ")} {...imgProps} />
        ) : (
          <img src={im.url} {...imgProps} />
        )}
      </div>
    );
  }

  const key = im.key;
  const widths = IMAGE_WIDTHS.filter((w) => w <= im.width);
  const set = (ext) => widths.map((w) => `${asset(`/images/projects/${key}-${w}.${ext}`)} ${w}w`).join(", ");
  const largest = widths[widths.length - 1];
  return (
    <div className={cls} style={frame}>
      <picture>
        <source type="image/avif" srcSet={set("avif")} sizes={sizes} />
        <source type="image/webp" srcSet={set("webp")} sizes={sizes} />
        <img src={asset(`/images/projects/${key}-${largest}.jpg`)} srcSet={set("jpg")} {...imgProps} />
      </picture>
    </div>
  );
}

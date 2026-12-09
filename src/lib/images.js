/**
 * Image references used across the site are either:
 *   • a key into the built-in registry (data/fallback/images.js), e.g. "project-03"
 *   • a CMS media object { url, width, height, alt, provider } (Cloudinary or API-hosted)
 *   • a CMS local reference { local: "project-03", alt }
 * These helpers turn any of them into something <img> can use.
 */
import { IMAGE_WIDTHS, images } from "../data/fallback/images.js";

const PLACEHOLDER = "#d8cfc3";

export function isCloudinary(url) {
  return typeof url === "string" && /^https:\/\/res\.cloudinary\.com\/[^/]+\/(image|video)\/upload\//.test(url);
}

/** Inserts a Cloudinary transformation (automatic format/quality + width). */
export function cloudinaryUrl(url, w) {
  return url.replace(/\/upload\/(?:[a-z]_[^/]*\/)*/, `/upload/f_auto,q_auto,c_limit,w_${w}/`);
}

/** Normalises any image reference; returns null when it can't be shown. */
export function imageInfo(ref) {
  if (!ref) return null;
  if (typeof ref === "string") {
    const im = images[ref];
    return im ? { kind: "local", key: ref, width: im.width, height: im.height, alt: im.alt, caption: im.caption, color: im.color || PLACEHOLDER } : null;
  }
  if (typeof ref === "object") {
    if (ref.local) {
      const base = imageInfo(ref.local);
      return base ? { ...base, alt: ref.alt || base.alt } : null;
    }
    if (typeof ref.url === "string" && /^(https?:)?\/\//.test(ref.url) && !ref.missing) {
      return { kind: "remote", url: ref.url, width: Number(ref.width) || 1600, height: Number(ref.height) || 1067, alt: ref.alt || "", caption: ref.caption || ref.alt || "", color: PLACEHOLDER, cloudinary: isCloudinary(ref.url) };
    }
  }
  return null;
}

/** A single URL at about the given width (for social sharing, schema.org, backgrounds). */
export function imageUrl(ref, w = 1024) {
  const i = imageInfo(ref);
  if (!i) return null;
  if (i.kind === "local") {
    const width = [...IMAGE_WIDTHS].reverse().find((x) => x <= Math.min(w, i.width)) || IMAGE_WIDTHS[0];
    return `/images/projects/${i.key}-${width}.jpg`;
  }
  return i.cloudinary ? cloudinaryUrl(i.url, w) : i.url;
}

export { IMAGE_WIDTHS };

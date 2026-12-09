/**
 * Renders CMS content blocks (pages, articles, projects, services).
 * Unknown or incomplete blocks are skipped, never shown broken.
 */
import { Link } from "react-router-dom";
import Button from "../components/ui/Button.jsx";
import Picture from "../components/ui/Picture.jsx";
import { Reveal } from "../components/ui/Reveal.jsx";
import { imageInfo } from "../lib/images.js";
import { safeHtml, safeLink } from "../lib/safeHtml.js";

const Rich = ({ html, className }) => <div className={`prose ${className || ""}`} dangerouslySetInnerHTML={{ __html: safeHtml(html) }} />;

function videoEmbed(url) {
  const u = String(url || "");
  let m = u.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{11})/);
  if (m) return { kind: "iframe", src: `https://www.youtube-nocookie.com/embed/${m[1]}?rel=0` };
  m = u.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  if (m) return { kind: "iframe", src: `https://player.vimeo.com/video/${m[1]}?dnt=1` };
  if (/^https:\/\/.+\.(mp4|webm)(\?.*)?$/i.test(u) || /res\.cloudinary\.com\/.+\/video\/upload\//.test(u)) return { kind: "video", src: u };
  return null;
}

function SmartLink({ to, children, className }) {
  const href = safeLink(to);
  if (!href) return null;
  if (href.startsWith("/")) return <Link to={href} className={className}>{children}</Link>;
  return <a href={href} className={className} target={/^https?:/.test(href) ? "_blank" : undefined} rel={/^https?:/.test(href) ? "noopener noreferrer" : undefined}>{children}</a>;
}

function Block({ b }) {
  switch (b.type) {
    case "heading":
      if (!b.text) return null;
      return b.level === "3" ? <h3 className="h3 blk-heading">{b.text}</h3> : <h2 className="h2 blk-heading">{b.text}</h2>;
    case "paragraph":
      return b.html ? <Rich html={b.html} /> : null;
    case "image":
    case "fullImage":
      if (!imageInfo(b.image)) return null;
      return (
        <figure className={b.type === "fullImage" ? "blk-full" : "blk-image"}>
          <Reveal variant="mask">
            <Picture name={b.image} sizes={b.type === "fullImage" ? "100vw" : "(min-width: 960px) 70vw, 100vw"} />
          </Reveal>
          {b.caption && <figcaption className="muted">{b.caption}</figcaption>}
        </figure>
      );
    case "imageText":
      if (!imageInfo(b.image)) return b.html ? <Rich html={b.html} /> : null;
      return (
        <div className={`blk-imagetext${b.imageSide === "right" ? " blk-imagetext--right" : ""}`}>
          <Reveal variant="mask">
            <Picture name={b.image} ratio="4 / 3" sizes="(min-width: 960px) 45vw, 100vw" />
          </Reveal>
          {b.html && <Rich html={b.html} />}
        </div>
      );
    case "twoColumn":
      return (
        <div className="blk-two">
          {b.left && <Rich html={b.left} />}
          {b.right && <Rich html={b.right} />}
        </div>
      );
    case "gallery": {
      const imgs = (b.images || []).filter((x) => imageInfo(x));
      if (!imgs.length) return null;
      return (
        <ul className="blk-gallery" role="list">
          {imgs.map((im, i) => (
            <li key={i}>
              <Picture name={im} ratio="4 / 3" hover sizes="(min-width: 960px) 33vw, 50vw" />
            </li>
          ))}
        </ul>
      );
    }
    case "video": {
      const v = videoEmbed(b.url);
      if (!v) return null;
      return (
        <figure className="blk-video">
          <div className="blk-video__frame">
            {v.kind === "iframe" ? <iframe src={v.src} title={b.caption || "Video"} loading="lazy" allow="encrypted-media; picture-in-picture; fullscreen" allowFullScreen /> : <video src={v.src} controls playsInline preload="metadata" />}
          </div>
          {b.caption && <figcaption className="muted">{b.caption}</figcaption>}
        </figure>
      );
    }
    case "button":
      if (!b.label || !safeLink(b.link)) return null;
      return (
        <p className="blk-button">
          {safeLink(b.link).startsWith("/") ? (
            <Button to={b.link} variant={b.style === "outline" ? "ghost" : undefined}>
              {b.label}
            </Button>
          ) : (
            <Button href={safeLink(b.link)} variant={b.style === "outline" ? "ghost" : undefined}>
              {b.label}
            </Button>
          )}
        </p>
      );
    case "quote":
      if (!b.text) return null;
      return (
        <figure className="blk-quote">
          <blockquote>
            <p>{b.text}</p>
          </blockquote>
          {b.cite && <figcaption className="muted">— {b.cite}</figcaption>}
        </figure>
      );
    case "spacer":
      return <div className={`blk-spacer blk-spacer--${["s", "m", "l"].includes(b.size) ? b.size : "m"}`} aria-hidden="true" />;
    case "features": {
      const items = (b.items || []).filter((x) => x?.title);
      if (!items.length) return null;
      return (
        <ul className="blk-features" role="list">
          {items.map((it, i) => (
            <li key={it._key || i}>
              <span className="num">{String(i + 1).padStart(2, "0")}</span>
              <h3 className="h4">{it.title}</h3>
              {it.text && <p className="muted">{it.text}</p>}
            </li>
          ))}
        </ul>
      );
    }
    default:
      return null;
  }
}

export default function BlocksRenderer({ blocks, className = "" }) {
  const list = Array.isArray(blocks) ? blocks.filter((b) => b && typeof b.type === "string") : [];
  if (!list.length) return null;
  return (
    <div className={`blocks ${className}`}>
      {list.map((b, i) => (
        <Block key={b._key || i} b={b} />
      ))}
    </div>
  );
}

/** A section wrapper for extra blocks appended to built-in pages. */
export function ExtraBlocks({ blocks }) {
  if (!Array.isArray(blocks) || !blocks.length) return null;
  return (
    <section className="section" aria-label="More information">
      <div className="container">
        <BlocksRenderer blocks={blocks} />
      </div>
    </section>
  );
}

export { SmartLink };

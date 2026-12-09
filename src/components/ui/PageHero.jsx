import { Link } from "react-router-dom";
import Picture from "./Picture.jsx";
import { Reveal, SplitText } from "./Reveal.jsx";

export function Breadcrumbs({ items }) {
  return (
    <nav className="breadcrumbs" aria-label="Breadcrumb">
      <ol>
        {items.map((it, i) =>
          i < items.length - 1 ? (
            <li key={it.to}>
              <Link to={it.to}>{it.label}</Link>
            </li>
          ) : (
            <li key={it.to} aria-current="page">
              {it.label}
            </li>
          )
        )}
      </ol>
    </nav>
  );
}

/**
 * Inner-page hero. With `image` → full-bleed photographic hero (light text);
 * otherwise an editorial typographic hero with optional media below.
 */
export default function PageHero({ eyebrow, title, lead, crumbs, image, media, italic = [], children }) {
  if (image) {
    return (
      <header className="page-hero page-hero--image on-dark">
        <div className="page-hero__bg" aria-hidden="true">
          <Picture name={image} priority sizes="100vw" alt="" />
        </div>
        <div className="container">
          {crumbs && <Breadcrumbs items={crumbs} />}
          {eyebrow && <p className="eyebrow">{eyebrow}</p>}
          <SplitText as="h1" text={title} className="page-hero__title" italic={italic} />
          {lead && (
            <Reveal delay={300}>
              <p className="lead page-hero__lead">{lead}</p>
            </Reveal>
          )}
          {children}
        </div>
      </header>
    );
  }
  return (
    <header className="page-hero">
      <div className="container">
        {crumbs && <Breadcrumbs items={crumbs} />}
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <SplitText as="h1" text={title} className="page-hero__title" italic={italic} />
        {lead && (
          <Reveal delay={300}>
            <p className="lead page-hero__lead">{lead}</p>
          </Reveal>
        )}
        {children}
        {media && (
          <Reveal variant="mask" className="page-hero__media" delay={200}>
            <Picture name={media} priority sizes="100vw" style={{ height: "100%" }} />
          </Reveal>
        )}
      </div>
    </header>
  );
}

export function SectionIntro({ eyebrow, title, lead, split = false, italic = [], as = "h2", id, children }) {
  return (
    <div className={`intro${split ? " intro--split" : ""}`}>
      <div>
        {eyebrow && (
          <Reveal>
            <p className="eyebrow">{eyebrow}</p>
          </Reveal>
        )}
        <SplitText as={as} id={id} text={title} className="intro__title" italic={italic} delay={80} />
      </div>
      {(lead || children) && (
        <Reveal delay={200}>
          {lead && <p className="lead">{lead}</p>}
          {children}
        </Reveal>
      )}
    </div>
  );
}

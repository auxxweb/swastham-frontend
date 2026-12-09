import { useContent } from "../../hooks/useContent.js";
import Button from "../ui/Button.jsx";
import Picture from "../ui/Picture.jsx";
import { Reveal, SplitText } from "../ui/Reveal.jsx";

/**
 * Closing call to action. Text and buttons come from the homepage CMS section;
 * pages may pass their own image / title / text.
 */
export default function CtaBand({ image, eyebrow, title, text, italic }) {
  const { home, linkProps } = useContent();
  const d = home.cta;
  const heading = title ?? d.heading;
  return (
    <section className="cta-band on-dark" aria-labelledby="cta-title">
      <div className="cta-band__bg" aria-hidden="true">
        <Picture name={image ?? d.image} sizes="100vw" alt="" />
      </div>
      <div className="container">
        <Reveal>
          <p className="eyebrow">{eyebrow ?? d.eyebrow}</p>
        </Reveal>
        <SplitText id="cta-title" as="h2" text={heading} className="cta-band__title" italic={italic ?? (title ? [] : d.italic)} />
        <Reveal delay={300}>
          <p className="lead">{text ?? d.description}</p>
        </Reveal>
        <Reveal delay={420} className="btn-row">
          {d.primary && (
            <Button {...linkProps(d.primary.link)} variant="light">
              {d.primary.label}
            </Button>
          )}
          {d.secondary && (
            <Button {...linkProps(d.secondary.link)} variant="outline-light" arrow={false}>
              {d.secondary.label}
            </Button>
          )}
        </Reveal>
      </div>
    </section>
  );
}

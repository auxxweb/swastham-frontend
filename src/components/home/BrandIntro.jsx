import { useContent } from "../../hooks/useContent.js";
import { LineLink } from "../ui/Button.jsx";
import Picture from "../ui/Picture.jsx";
import { Reveal, SplitText } from "../ui/Reveal.jsx";

export default function BrandIntro() {
  const { home, highlights, linkProps } = useContent();
  const a = home.about;
  const list = a.highlights || highlights;
  return (
    <section id="after-journey" tabIndex={-1} className="section brand-intro" aria-labelledby="brand-title" style={{ outline: "none" }}>
      <div className="container grid-12">
        <div className="brand-intro__head">
          {a.eyebrow && (
            <Reveal>
              <p className="eyebrow">{a.eyebrow}</p>
            </Reveal>
          )}
          <SplitText id="brand-title" as="h2" text={a.heading} className="h2 brand-intro__title" italic={a.italic} delay={80} />
        </div>

        <div className="brand-intro__media">
          <Reveal variant="mask" className="brand-intro__img-a">
            <Picture name={a.images[0]} ratio="4 / 5" sizes="(min-width: 960px) 40vw, 90vw" position="40% 50%" />
          </Reveal>
          {a.images[1] && (
            <Reveal variant="mask" delay={250} className="brand-intro__img-b">
              <Picture name={a.images[1]} ratio="1 / 1" sizes="(min-width: 960px) 22vw, 50vw" />
            </Reveal>
          )}
          {a.badge && (a.badge.value || a.badge.label) && (
            <Reveal delay={400} className="brand-intro__stat">
              <span className="brand-intro__stat-n">{a.badge.value}</span>
              <span>{a.badge.label}</span>
            </Reveal>
          )}
        </div>

        <div className="brand-intro__body">
          <Reveal>
            <p className="lead brand-intro__lead">{a.description}</p>
          </Reveal>
          {a.supporting && (
            <Reveal delay={120}>
              <p className="muted" style={{ marginTop: "1.25rem", maxWidth: "34rem" }}>
                {a.supporting}
              </p>
            </Reveal>
          )}
          <ul className="brand-intro__list" role="list">
            {list.map((h, i) => (
              <Reveal as="li" key={h} delay={160 + i * 70}>
                <span className="num">{String(i + 1).padStart(2, "0")}</span>
                {h}
              </Reveal>
            ))}
          </ul>
          <Reveal delay={300} className="brand-intro__steps">
            {["Design", "Manufacture", "Install"].map((s, i) => (
              <div key={s}>
                <span className="num">{`0${i + 1}`}</span>
                <span>{s}</span>
              </div>
            ))}
          </Reveal>
          {a.button && (
            <Reveal delay={350}>
              <LineLink {...linkProps(a.button.link)}>{a.button.label}</LineLink>
            </Reveal>
          )}
        </div>
      </div>
    </section>
  );
}

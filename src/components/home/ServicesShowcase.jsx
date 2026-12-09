import { Link } from "react-router-dom";
import { useContent } from "../../hooks/useContent.js";
import Picture from "../ui/Picture.jsx";
import { SectionIntro } from "../ui/PageHero.jsx";
import { Reveal } from "../ui/Reveal.jsx";

export default function ServicesShowcase() {
  const { home, serviceGroups } = useContent();
  const s = home.services;
  const groups = s.groups || serviceGroups;
  return (
    <section className="section section--ivory2" aria-labelledby="services-title">
      <div className="container">
        <SectionIntro id="services-title" split eyebrow={s.eyebrow} title={s.heading} italic={s.italic} lead={s.description} />
        <div className="svc">
          {groups.map((g, i) => (
            <article className={`svc__row${i % 2 ? " svc__row--flip" : ""}`} key={g.id}>
              <Link to={g.link} className="svc__media" tabIndex={-1} aria-hidden="true">
                <Reveal variant="mask">
                  <Picture name={g.image} hover ratio={i === 1 ? "4 / 3" : "16 / 11"} sizes="(min-width: 960px) 55vw, 100vw" />
                </Reveal>
              </Link>
              <div className="svc__body">
                <Reveal>
                  <p className="svc__n">
                    <span className="num">{`0${i + 1}`}</span> {g.eyebrow}
                  </p>
                </Reveal>
                <Reveal delay={80}>
                  <h3 className="h3 svc__title">
                    <Link to={g.link}>{g.title}</Link>
                  </h3>
                </Reveal>
                <Reveal delay={140}>
                  <p className="muted svc__intro">{g.intro}</p>
                </Reveal>
                {g.items?.length > 0 && (
                  <Reveal delay={200}>
                    <ul className="svc__items" role="list">
                      {g.items.map((it) => (
                        <li key={it}>{it}</li>
                      ))}
                    </ul>
                  </Reveal>
                )}
                <Reveal delay={260}>
                  <Link to={g.link} className="link-line">
                    Explore {g.title} <span aria-hidden="true">→</span>
                  </Link>
                </Reveal>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

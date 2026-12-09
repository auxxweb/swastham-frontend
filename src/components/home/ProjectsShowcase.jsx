import { Link } from "react-router-dom";
import { useContent } from "../../hooks/useContent.js";
import Button from "../ui/Button.jsx";
import Picture from "../ui/Picture.jsx";
import { SectionIntro } from "../ui/PageHero.jsx";
import { Reveal } from "../ui/Reveal.jsx";

const ratios = ["4 / 5", "4 / 3", "1 / 1", "3 / 4", "16 / 10"];

export default function ProjectsShowcase() {
  const { home, featuredCollections, getCollection, projectsIn } = useContent();
  const s = home.projects;
  const items = featuredCollections().filter((f) => getCollection(f.collection));
  if (!items.length) return null;
  return (
    <section className="section" aria-labelledby="projects-title">
      <div className="container">
        <SectionIntro id="projects-title" split eyebrow={s.eyebrow} title={s.heading} italic={s.italic} lead={s.description} />
        <div className="showcase">
          {items.map((f, i) => {
            const c = getCollection(f.collection);
            const count = projectsIn(f.collection).length;
            return (
              <Reveal key={f.collection} className={`showcase__item showcase__item--${(i % 5) + 1}`} delay={(i % 2) * 120}>
                <Link to={`/projects/${c.slug}/`} className="showcase__link">
                  <Reveal variant="mask" delay={(i % 2) * 120}>
                    <Picture name={f.image} hover ratio={ratios[i % 5]} sizes={i === 0 ? "(min-width: 960px) 50vw, 100vw" : "(min-width: 960px) 33vw, 100vw"} />
                  </Reveal>
                  <div className="showcase__cap">
                    <span className="tag">
                      {String(i + 1).padStart(2, "0")} — {f.label}
                    </span>
                    <h3 className="showcase__title">{c.title}</h3>
                    <p className="muted showcase__meta">
                      {c.intro} {count > 0 && <span className="showcase__count">{count} {count === 1 ? "project" : "projects"}</span>}
                    </p>
                  </div>
                </Link>
              </Reveal>
            );
          })}
        </div>
        <Reveal className="showcase__more">
          <Button to="/projects/">View All Projects</Button>
        </Reveal>
      </div>
    </section>
  );
}

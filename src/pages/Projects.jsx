import { useState } from "react";
import { Link } from "react-router-dom";
import CtaBand from "../components/home/CtaBand.jsx";
import PageHero from "../components/ui/PageHero.jsx";
import Picture from "../components/ui/Picture.jsx";
import { Reveal } from "../components/ui/Reveal.jsx";
import { useContent, usePage } from "../hooks/useContent.js";
import { ExtraBlocks } from "../sections/BlocksRenderer.jsx";
import { breadcrumbSchema } from "../lib/schema.js";
import { Seo } from "../lib/seo.jsx";

const crumbs = [
  { to: "/", label: "Home" },
  { to: "/projects/", label: "Projects" },
];

export default function Projects() {
  const { collections, projects } = useContent();
  const page = usePage("projects");
  const h = page.hero;
  const [filter, setFilter] = useState("all");
  const list = filter === "all" ? projects : projects.filter((p) => p.collection === filter);
  return (
    <>
      <Seo title={page.seo.title} description={page.seo.description} image={page.seo.image} noindex={page.seo.noindex} path="/projects/" schema={[breadcrumbSchema(crumbs)]} />
      <PageHero crumbs={crumbs} eyebrow={h.eyebrow} title={h.heading} italic={h.italic} lead={h.intro} media={h.image || undefined} />

      <section className="section" style={{ paddingTop: 0 }} aria-labelledby="collections-title">
        <div className="container">
          <h2 id="collections-title" className="sr-only">
            Project collections
          </h2>
          <ul className="collections" role="list">
            {collections.map((c, i) => (
              <Reveal as="li" key={c.slug} delay={(i % 3) * 90} className={`collections__item collections__item--${(i % 6) + 1}`}>
                <Link to={`/projects/${c.slug}/`} className="collection-card">
                  <Picture name={c.cover} hover ratio={i % 3 === 1 ? "4 / 5" : "4 / 3"} sizes="(min-width: 960px) 33vw, 100vw" />
                  <span className="collection-card__body">
                    <span className="tag">{String(i + 1).padStart(2, "0")}</span>
                    <span className="collection-card__title">{c.title}</span>
                    <span className="muted collection-card__text">{c.intro}</span>
                  </span>
                </Link>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      <section className="section section--ivory2" aria-labelledby="index-title">
        <div className="container">
          <div className="index-head">
            <h2 id="index-title" className="h3">
              Project index
            </h2>
            <div className="filters" role="group" aria-label="Filter projects by category" style={{ marginBottom: 0 }}>
              <button className="filter-btn" aria-pressed={filter === "all"} onClick={() => setFilter("all")}>
                All
              </button>
              {collections.map((c) => (
                <button key={c.slug} className="filter-btn" aria-pressed={filter === c.slug} onClick={() => setFilter(c.slug)}>
                  {c.short}
                </button>
              ))}
            </div>
          </div>
          <ul className="project-index" role="list" aria-live="polite">
            {list.map((p) => (
              <li key={p.slug}>
                <Link to={`/projects/${p.collection}/${p.slug}/`} className="project-index__row">
                  <span className="project-index__title">{p.title}</span>
                  <span className="muted">{p.location}</span>
                  <span className="muted">{collections.find((c) => c.slug === p.collection)?.short}</span>
                  <span className="muted">{p.year}</span>
                  <span aria-hidden="true">→</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <ExtraBlocks blocks={page.blocks} />
      <CtaBand image="project-03" />
    </>
  );
}

import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import CtaBand from "../components/home/CtaBand.jsx";
import Lightbox from "../components/ui/Lightbox.jsx";
import PageHero from "../components/ui/PageHero.jsx";
import Picture from "../components/ui/Picture.jsx";
import { Reveal } from "../components/ui/Reveal.jsx";
import { useContent } from "../hooks/useContent.js";
import { breadcrumbSchema } from "../lib/schema.js";
import { Seo } from "../lib/seo.jsx";
import NotFound from "./NotFound.jsx";

function ProjectBlock({ p, index }) {
  const [open, setOpen] = useState(-1);
  const facts = [
    ["Location", p.location],
    ["Client", p.client],
    ["Area", p.area],
    ["Duration", p.duration],
    ["Year", p.year],
  ].filter(([, v]) => v);
  return (
    <article id={p.slug} className="project" aria-labelledby={`${p.slug}-t`}>
      <div className="project__head">
        <Reveal>
          <span className="num project__n">{String(index + 1).padStart(2, "0")}</span>
        </Reveal>
        <Reveal delay={60}>
          <h2 id={`${p.slug}-t`} className="h3">
            <Link to={`/projects/${p.collection}/${p.slug}/`}>{p.title}</Link>
          </h2>
        </Reveal>
        <Reveal as="dl" delay={120} className="project__facts">
          {facts.map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </Reveal>
      </div>
      <div className={`project__images project__images--${Math.min(3, p.images.length)}`}>
        {p.images.slice(0, 3).map((im, i) => (
          <Reveal variant="mask" key={i} delay={i * 120} className={`project__img project__img--${i + 1}`}>
            <button className="gallery__btn" onClick={() => setOpen(i)} aria-label={`Enlarge image ${i + 1} of ${p.title}`}>
              <Picture name={im} hover ratio={i === 0 ? "16 / 10" : "4 / 3"} sizes={i === 0 ? "(min-width: 960px) 66vw, 100vw" : "(min-width: 960px) 33vw, 100vw"} />
            </button>
          </Reveal>
        ))}
      </div>
      {open >= 0 && <Lightbox items={p.images.slice(0, 3)} index={open} onIndex={setOpen} onClose={() => setOpen(-1)} />}
    </article>
  );
}

export default function ProjectCollection() {
  const { slug } = useParams();
  const { collections, getCollection, projectsIn } = useContent();
  const c = getCollection(slug);
  if (!c) return <NotFound />;
  const list = projectsIn(slug);
  const crumbs = [
    { to: "/", label: "Home" },
    { to: "/projects/", label: "Projects" },
    { to: `/projects/${slug}/`, label: c.title },
  ];
  const related = collections.filter((x) => x.slug !== slug).slice(0, 3);
  return (
    <>
      <Seo
        title={`${c.title} in Kochi | Swastam Interiors Projects`}
        description={`${c.intro} ${list.map((p) => p.title).join(", ")}.`}
        path={`/projects/${slug}/`}
        image={c.cover}
        cms={c.seo}
        schema={[breadcrumbSchema(crumbs)]}
      />
      <PageHero crumbs={crumbs} eyebrow={`${list.length} ${list.length === 1 ? "project" : "projects"}`} title={c.title} lead={c.intro} image={c.cover} />
      <section className="section" aria-label="Projects">
        <div className="container projects-list">
          {list.map((p, i) => (
            <ProjectBlock key={p.slug} p={p} index={i} />
          ))}
        </div>
      </section>
      <section className="section section--ivory2" aria-labelledby="related-title">
        <div className="container">
          <h2 id="related-title" className="h3" style={{ marginBottom: "2.5rem" }}>
            More collections
          </h2>
          <ul className="svc-cards" role="list">
            {related.map((r) => (
              <li key={r.slug}>
                <Link to={`/projects/${r.slug}/`} className="svc-card">
                  <Picture name={r.cover} hover ratio="4 / 3" sizes="(min-width: 1100px) 30vw, 100vw" />
                  <span className="svc-card__title">{r.title}</span>
                  <span className="svc-card__text muted">{r.intro}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <CtaBand image={list[0]?.images?.[1] || c.cover} title="Imagine what we could build for you." italic={[4, 5, 6]} />
    </>
  );
}

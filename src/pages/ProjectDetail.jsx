import { useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import InquiryForm from "../components/forms/InquiryForm.jsx";
import CtaBand from "../components/home/CtaBand.jsx";
import Lightbox from "../components/ui/Lightbox.jsx";
import PageHero from "../components/ui/PageHero.jsx";
import Picture from "../components/ui/Picture.jsx";
import { Reveal } from "../components/ui/Reveal.jsx";
import { useContent } from "../hooks/useContent.js";
import { breadcrumbSchema } from "../lib/schema.js";
import { Seo } from "../lib/seo.jsx";
import BlocksRenderer from "../sections/BlocksRenderer.jsx";
import NotFound from "./NotFound.jsx";

/** One project: facts, description, photos and before/after comparisons. */
export default function ProjectDetail() {
  const { collection, slug } = useParams();
  const { getProject, getCollection, projectsIn } = useContent();
  const [open, setOpen] = useState(-1);
  const p = getProject(slug);
  if (!p) return <NotFound />;
  if (p.collection !== collection) return <Navigate to={`/projects/${p.collection}/${p.slug}/`} replace />;
  const c = getCollection(p.collection);
  const crumbs = [
    { to: "/", label: "Home" },
    { to: "/projects/", label: "Projects" },
    { to: `/projects/${c.slug}/`, label: c.title },
    { to: `/projects/${c.slug}/${p.slug}/`, label: p.title },
  ];
  const facts = [
    ["Location", p.location],
    ["Client", p.client],
    ["Property", p.propertyType],
    ["Area", p.area],
    ["Duration", p.duration],
    ["Year", p.year],
  ].filter(([, v]) => v);
  const [cover, ...photos] = p.images;
  const more = projectsIn(c.slug).filter((x) => x.slug !== p.slug).slice(0, 3);
  const lead = p.summary || [p.location, p.area].filter(Boolean).join(" · ");

  return (
    <>
      <Seo title={`${p.title} | ${c.title} in Kochi`} description={p.summary || `${p.title}${p.location ? ` in ${p.location}` : ""} — ${c.title.toLowerCase()} by Swastam Interiors.`} path={`/projects/${c.slug}/${p.slug}/`} image={cover} cms={p.seo} schema={[breadcrumbSchema(crumbs)]} />
      <PageHero crumbs={crumbs} eyebrow={c.title} title={p.title} lead={lead} image={cover} />

      <section className="section" aria-label="Project details">
        <div className="container detail">
          <div className="detail__body">
            <BlocksRenderer blocks={p.blocks} />
            {!p.blocks?.length && p.summary && <p className="lead">{p.summary}</p>}
          </div>
          {facts.length > 0 && (
            <Reveal as="aside" className="detail__aside" delay={150}>
              <h2 className="eyebrow eyebrow--plain">Project facts</h2>
              <dl className="project__facts project__facts--stack">
                {facts.map(([k, v]) => (
                  <div key={k}>
                    <dt>{k}</dt>
                    <dd>{v}</dd>
                  </div>
                ))}
              </dl>
            </Reveal>
          )}
        </div>
      </section>

      {photos.length > 0 && (
        <section className="section section--ivory2" aria-labelledby="photos-title" style={{ paddingTop: "clamp(2rem, 5vw, 4rem)" }}>
          <div className="container">
            <h2 id="photos-title" className="h3" style={{ marginBottom: "2rem" }}>
              Photos
            </h2>
            <ul className="blk-gallery" role="list">
              {photos.map((im, i) => (
                <li key={i}>
                  <button className="gallery__btn" onClick={() => setOpen(i + 1)} aria-label={`Enlarge photo ${i + 1} of ${p.title}`}>
                    <Picture name={im} hover ratio="4 / 3" sizes="(min-width: 960px) 33vw, 50vw" />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {p.beforeAfter?.length > 0 && (
        <section className="section" aria-labelledby="ba-title">
          <div className="container">
            <h2 id="ba-title" className="h3" style={{ marginBottom: "2rem" }}>
              Before &amp; after
            </h2>
            <div className="before-after">
              {p.beforeAfter.map((b, i) => (
                <figure key={i} className="before-after__pair">
                  <div>
                    <span className="tag">Before</span>
                    <Picture name={b.before} ratio="4 / 3" sizes="(min-width: 960px) 45vw, 100vw" />
                  </div>
                  <div>
                    <span className="tag">After</span>
                    <Picture name={b.after} ratio="4 / 3" sizes="(min-width: 960px) 45vw, 100vw" />
                  </div>
                  {b.caption && <figcaption className="muted">{b.caption}</figcaption>}
                </figure>
              ))}
            </div>
          </div>
        </section>
      )}

      <section id="enquire" className="section section--sand" aria-labelledby="enq-title">
        <div className="container contact-grid">
          <div>
            <p className="eyebrow">Like this project?</p>
            <h2 id="enq-title" className="h2" style={{ marginTop: "1.25rem" }}>
              Let’s plan yours.
            </h2>
            <p className="muted" style={{ marginTop: "1.25rem", maxWidth: "26rem" }}>
              Share a few details and our team will get back to you to arrange a consultation.
            </p>
          </div>
          <InquiryForm sourceForm="project" />
        </div>
      </section>

      {more.length > 0 && (
        <section className="section section--ivory2" aria-labelledby="more-title">
          <div className="container">
            <h2 id="more-title" className="h3" style={{ marginBottom: "2.5rem" }}>
              More in {c.title}
            </h2>
            <ul className="svc-cards" role="list">
              {more.map((o) => (
                <li key={o.slug}>
                  <Link to={`/projects/${o.collection}/${o.slug}/`} className="svc-card">
                    <Picture name={o.images[0]} hover ratio="4 / 3" sizes="(min-width: 1100px) 30vw, 100vw" />
                    <span className="svc-card__title">{o.title}</span>
                    <span className="svc-card__text muted">{o.location}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
      <CtaBand image={photos[0] || cover} title="Imagine what we could build for you." italic={[4, 5, 6]} />
      {open >= 0 && <Lightbox items={p.images} index={open} onIndex={setOpen} onClose={() => setOpen(-1)} />}
    </>
  );
}

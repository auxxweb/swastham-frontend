import { Link, useParams } from "react-router-dom";
import CtaBand from "../components/home/CtaBand.jsx";
import InquiryForm from "../components/forms/InquiryForm.jsx";
import Button from "../components/ui/Button.jsx";
import PageHero from "../components/ui/PageHero.jsx";
import Picture from "../components/ui/Picture.jsx";
import { Reveal } from "../components/ui/Reveal.jsx";
import { useContent } from "../hooks/useContent.js";
import BlocksRenderer from "../sections/BlocksRenderer.jsx";
import { breadcrumbSchema, serviceSchema } from "../lib/schema.js";
import { Seo } from "../lib/seo.jsx";
import NotFound from "./NotFound.jsx";

const typeFor = {
  "modular-kitchens": "Modular Kitchen",
  wardrobes: "Wardrobe",
  "living-room-interiors": "Living Room",
  "bedroom-interiors": "Bedroom",
  "commercial-interiors": "Commercial Interiors",
  "office-interiors": "Office",
  "showrooms-and-retail": "Commercial Interiors",
  "turnkey-interior-solutions": "Turnkey Project",
  "residential-interiors": "Full Home Interiors",
};

export default function ServiceDetail() {
  const { slug } = useParams();
  const { getService, services, faqs, whatsappLink } = useContent();
  const s = getService(slug);
  if (!s) return <NotFound />;
  const crumbs = [
    { to: "/", label: "Home" },
    { to: "/services/", label: "Services" },
    { to: `/services/${s.slug}/`, label: s.title },
  ];
  const others = services.filter((x) => x.slug !== s.slug && x.group === s.group).slice(0, 3);
  const relatedFaq = faqs.filter((f) => /manufactur|turnkey|budget|long|materials/i.test(f.q)).slice(0, 3);

  return (
    <>
      <Seo title={s.seoTitle} description={s.seoDescription} path={`/services/${s.slug}/`} image={s.seo?.image || s.image} noindex={s.seo?.noindex} canonical={s.seo?.canonical} schema={[serviceSchema(s), breadcrumbSchema(crumbs)]} />
      <PageHero crumbs={crumbs} eyebrow={s.group} title={s.title} lead={s.summary} image={s.image}>
        <Reveal delay={450} className="btn-row" style={{ marginTop: "2rem" }}>
          <Button href="#enquire" variant="light">
            Discuss Your Project
          </Button>
          <Button href={whatsappLink(s.title.toLowerCase())} variant="outline-light" arrow={false}>
            WhatsApp Us
          </Button>
        </Reveal>
      </PageHero>

      <section className="section" aria-label={`About ${s.title}`}>
        <div className="container detail">
          <div className="detail__body prose">
            <BlocksRenderer blocks={s.blocks} />
            {s.body.map((p, i) => (
              <Reveal key={i} delay={i * 80}>
                <p className={i === 0 ? "lead" : ""} style={i === 0 ? { color: "var(--text)" } : undefined}>
                  {p}
                </p>
              </Reveal>
            ))}
          </div>
          {s.includes.length > 0 && <Reveal as="aside" className="detail__aside" delay={150}>
            <h2 className="eyebrow eyebrow--plain">What’s included</h2>
            <ul className="detail__list" role="list">
              {s.includes.map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ul>
          </Reveal>}
        </div>
        {s.benefits?.length > 0 && (
          <div className="container">
            <ul className="blk-features" role="list" aria-label="Benefits">
              {s.benefits.map((b, i) => (
                <li key={b.title}>
                  <span className="num">{String(i + 1).padStart(2, "0")}</span>
                  <h3 className="h4">{b.title}</h3>
                  {b.text && <p className="muted">{b.text}</p>}
                </li>
              ))}
            </ul>
          </div>
        )}
        {s.gallery.length > 0 && (
          <div className="container detail__gallery">
            {s.gallery.map((g, i) => (
              <Reveal variant="mask" key={i} delay={i * 120} className={`detail__g detail__g--${i + 1}`}>
                <Picture name={g} ratio={i === 0 ? "4 / 3" : "4 / 5"} sizes="(min-width: 960px) 40vw, 100vw" />
              </Reveal>
            ))}
          </div>
        )}
      </section>

      <section className="section section--sand" aria-labelledby="how-title">
        <div className="container detail">
          <div>
            <p className="eyebrow">How it works</p>
            <h2 id="how-title" className="h3" style={{ marginTop: "1.25rem" }}>
              Designed, made and fitted by one team.
            </h2>
            <p className="muted" style={{ marginTop: "1.25rem", maxWidth: "30rem" }}>
              Consultation, concept and design, planning and estimation, in-house manufacturing, delivery and installation, then after-sales support.
            </p>
            <p style={{ marginTop: "1.5rem" }}>
              <Link className="text-link" to="/manufacturing/">
                See inside our manufacturing
              </Link>
            </p>
          </div>
          <dl className="detail__faq">
            {relatedFaq.map((f) => (
              <div key={f.q}>
                <dt>{f.q}</dt>
                <dd className="muted">{f.a}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section id="enquire" className="section" aria-labelledby="enq-title">
        <div className="container contact-grid">
          <div>
            <p className="eyebrow">Enquire</p>
            <h2 id="enq-title" className="h2" style={{ marginTop: "1.25rem" }}>
              Tell us about your space.
            </h2>
            <p className="muted" style={{ marginTop: "1.25rem", maxWidth: "26rem" }}>
              Share a few details and our team will get back to you to arrange a consultation.
            </p>
          </div>
          <InquiryForm defaultType={typeFor[s.slug] || ""} sourceForm="service" />
        </div>
      </section>

      {others.length > 0 && (
        <section className="section section--ivory2" aria-labelledby="more-title">
          <div className="container">
            <h2 id="more-title" className="h3" style={{ marginBottom: "2.5rem" }}>
              Related services
            </h2>
            <ul className="svc-cards" role="list">
              {others.map((o) => (
                <li key={o.slug}>
                  <Link to={`/services/${o.slug}/`} className="svc-card">
                    <Picture name={o.image} hover ratio="4 / 3" sizes="(min-width: 1100px) 30vw, 100vw" />
                    <span className="svc-card__title">{o.title}</span>
                    <span className="svc-card__text muted">{o.summary}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
      <CtaBand image={s.gallery[0] || s.image} />
    </>
  );
}

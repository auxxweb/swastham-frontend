import CtaBand from "../components/home/CtaBand.jsx";
import PageHero from "../components/ui/PageHero.jsx";
import { Reveal } from "../components/ui/Reveal.jsx";
import { useContent, usePage } from "../hooks/useContent.js";
import { ExtraBlocks } from "../sections/BlocksRenderer.jsx";
import { breadcrumbSchema } from "../lib/schema.js";
import { Seo } from "../lib/seo.jsx";

const crumbs = [
  { to: "/", label: "Home" },
  { to: "/testimonials/", label: "Testimonials" },
];

export default function TestimonialsPage() {
  const { testimonials } = useContent();
  const page = usePage("testimonials");
  const h = page.hero;
  return (
    <>
      <Seo title={page.seo.title} description={page.seo.description} image={page.seo.image} noindex={page.seo.noindex} path="/testimonials/" schema={[breadcrumbSchema(crumbs)]} />
      <PageHero crumbs={crumbs} eyebrow={h.eyebrow} title={h.heading} italic={h.italic} lead={h.intro} />
      <section className="section" style={{ paddingTop: 0 }} aria-label="Testimonials">
        <div className="container">
          <ul className="quote-grid" role="list">
            {testimonials.map((t, i) => (
              <Reveal as="li" key={t.id || t.name} className="quote-card" delay={(i % 2) * 100}>
                <figure style={{ margin: 0, display: "grid", gap: "1.5rem" }}>
                  <span className="quote__mark" aria-hidden="true">
                    “
                  </span>
                  <blockquote>
                    <p>{t.quote}</p>
                  </blockquote>
                  <figcaption className="quote-card__by">
                    <strong>{t.name}</strong> <span className="muted">— {t.role}</span>
                  </figcaption>
                </figure>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>
      <ExtraBlocks blocks={page.blocks} />
      <CtaBand image="project-15" />
    </>
  );
}

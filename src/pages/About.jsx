import CtaBand from "../components/home/CtaBand.jsx";
import Manufacturing from "../components/home/Manufacturing.jsx";
import WhySwastam from "../components/home/WhySwastam.jsx";
import { LineLink } from "../components/ui/Button.jsx";
import PageHero from "../components/ui/PageHero.jsx";
import Picture from "../components/ui/Picture.jsx";
import { Reveal, SplitText } from "../components/ui/Reveal.jsx";
import { useContent, usePage } from "../hooks/useContent.js";
import { breadcrumbSchema, organizationSchema } from "../lib/schema.js";
import { Seo } from "../lib/seo.jsx";
import { ExtraBlocks } from "../sections/BlocksRenderer.jsx";

const crumbs = [
  { to: "/", label: "Home" },
  { to: "/about/", label: "About" },
];

export default function About() {
  const { company, highlights, home } = useContent();
  const page = usePage("about");
  const h = page.hero;
  const list = page.highlights?.length ? page.highlights : highlights;
  const badge = home.about.badge;
  return (
    <>
      <Seo title={page.seo.title} description={page.seo.description} image={page.seo.image} noindex={page.seo.noindex} path="/about/" schema={[organizationSchema(company), breadcrumbSchema(crumbs)]} />
      <PageHero crumbs={crumbs} eyebrow={h.eyebrow} title={h.heading} italic={h.italic} lead={h.intro} media={h.image} />

      <section className="section about-story" aria-labelledby="story-title">
        <div className="container grid-12">
          <div className="about-story__head">
            <Reveal>
              <p className="eyebrow">Our story</p>
            </Reveal>
            <SplitText id="story-title" as="h2" text="Crafting spaces with care & precision" className="h2" italic={[3, 4, 5]} />
          </div>
          <div className="about-story__body prose">
            {page.story ? (
              <>
                <Reveal>
                  <p className="lead" style={{ color: "var(--text)" }}>
                    {page.story}
                  </p>
                </Reveal>
                {page.storyMore && (
                  <Reveal delay={100}>
                    <p>{page.storyMore}</p>
                  </Reveal>
                )}
              </>
            ) : (
              <>
                <Reveal>
                  <p className="lead" style={{ color: "var(--text)" }}>
                    {company.legalName} creates elegant, functional, and timeless residential and commercial interiors — delivering quality craftsmanship through innovative design and advanced manufacturing in Kochi.
                  </p>
                </Reveal>
                <Reveal delay={100}>
                  <p>From modular kitchens to turnkey offices, we keep design, production, and installation aligned so every project feels considered, honest, and built to last.</p>
                </Reveal>
                <Reveal delay={150}>
                  <p>
                    With over a decade of industry experience, we work with homeowners and businesses across Kochi and surrounding regions — from a single wardrobe to complete homes, offices and showrooms. Our in-house facility in the {company.address.line} means the same team that designs your space oversees how it is made.
                  </p>
                </Reveal>
              </>
            )}
            <ul className="about-story__list" role="list">
              {list.map((x, i) => (
                <Reveal as="li" key={x} delay={i * 60}>
                  <span className="num">{String(i + 1).padStart(2, "0")}</span> {x}
                </Reveal>
              ))}
            </ul>
          </div>
          {badge && (badge.value || badge.label) && (
            <Reveal className="about-story__stat" delay={150}>
              <span className="brand-intro__stat-n">{badge.value}</span>
              <span>{badge.label}</span>
            </Reveal>
          )}
        </div>
      </section>

      <section className="section section--sand" aria-labelledby="vm-title">
        <h2 id="vm-title" className="sr-only">
          Vision and mission
        </h2>
        <div className="container vm">
          <Reveal className="vm__item">
            <p className="eyebrow">Vision</p>
            <p className="vm__text">{company.vision}</p>
          </Reveal>
          <Reveal className="vm__item" delay={150}>
            <p className="eyebrow">Mission</p>
            <p className="vm__text">{company.mission}</p>
          </Reveal>
        </div>
      </section>

      <WhySwastam />
      <Manufacturing />
      <ExtraBlocks blocks={page.blocks} />

      <section className="section" aria-label="Explore more">
        <div className="container about-next">
          <Reveal variant="mask">
            <Picture name="project-14" ratio="16 / 10" sizes="(min-width: 960px) 50vw, 100vw" />
          </Reveal>
          <div>
            <Reveal>
              <p className="eyebrow">Next</p>
            </Reveal>
            <Reveal delay={80}>
              <h2 className="h3" style={{ margin: "1.25rem 0 1.5rem" }}>
                See what we design, then hear it from our clients.
              </h2>
            </Reveal>
            <Reveal delay={160} className="about-next__links">
              <LineLink to="/services/">Explore our services</LineLink>
              <LineLink to="/testimonials/">Read testimonials</LineLink>
              <LineLink to="/projects/">View projects</LineLink>
            </Reveal>
          </div>
        </div>
      </section>
      <CtaBand image="project-09" />
    </>
  );
}

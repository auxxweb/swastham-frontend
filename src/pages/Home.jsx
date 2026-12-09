import Gallery from "../components/gallery/Gallery.jsx";
import BrandIntro from "../components/home/BrandIntro.jsx";
import CtaBand from "../components/home/CtaBand.jsx";
import Hero from "../components/home/Hero.jsx";
import Manufacturing from "../components/home/Manufacturing.jsx";
import Process from "../components/home/Process.jsx";
import ProjectsShowcase from "../components/home/ProjectsShowcase.jsx";
import ServicesShowcase from "../components/home/ServicesShowcase.jsx";
import Testimonials from "../components/home/Testimonials.jsx";
import WhySwastam from "../components/home/WhySwastam.jsx";
import VillaJourney from "../components/villa/VillaJourney.jsx";
import Accordion from "../components/ui/Accordion.jsx";
import { LineLink } from "../components/ui/Button.jsx";
import { SectionIntro } from "../components/ui/PageHero.jsx";
import { Reveal } from "../components/ui/Reveal.jsx";
import { useContent } from "../hooks/useContent.js";
import { organizationSchema, websiteSchema } from "../lib/schema.js";
import { Seo } from "../lib/seo.jsx";

function GallerySection({ s }) {
  return (
    <section className="section section--ivory2" aria-labelledby="gallery-title">
      <div className="container">
        <SectionIntro id="gallery-title" split eyebrow={s.eyebrow} title={s.heading} italic={s.italic} lead={s.description} />
        <Gallery limit={s.count} featuredOnly />
        <Reveal className="showcase__more">
          <LineLink to="/gallery/">View the full gallery</LineLink>
        </Reveal>
      </div>
    </section>
  );
}

function FaqSection({ s, faqs }) {
  const list = faqs.filter((f) => f.showOnHomepage !== false).slice(0, s.count);
  if (!list.length) return null;
  return (
    <section className="section" aria-labelledby="faq-title">
      <div className="container faq-grid">
        <div>
          <Reveal>
            <p className="eyebrow">{s.eyebrow}</p>
          </Reveal>
          <Reveal delay={80}>
            <h2 id="faq-title" className="h2" style={{ marginTop: "1.25rem" }}>
              {s.heading}
            </h2>
          </Reveal>
          <Reveal delay={160}>
            <p className="muted" style={{ margin: "1.25rem 0 2rem", maxWidth: "24rem" }}>
              {s.description}
            </p>
            <LineLink to="/faq/">All questions</LineLink>
          </Reveal>
        </div>
        <Accordion items={list} />
      </div>
    </section>
  );
}

const SECTIONS = {
  hero: () => <Hero />,
  villa: () => <VillaJourney />,
  about: () => <BrandIntro />,
  services: () => <ServicesShowcase />,
  projects: () => <ProjectsShowcase />,
  manufacturing: () => <Manufacturing />,
  process: () => <Process />,
  why: () => <WhySwastam />,
  testimonials: () => <Testimonials />,
  gallery: (c) => <GallerySection s={c.home.gallery} />,
  faq: (c) => <FaqSection s={c.home.faq} faqs={c.faqs} />,
  cta: () => <CtaBand />,
};

export default function Home() {
  const c = useContent();
  const seo = c.seo.home || {};
  return (
    <>
      <Seo title={seo.title || c.home.seo.title} description={seo.description || c.home.seo.description} image={seo.image} path="/" schema={[organizationSchema(c.company), websiteSchema(c.company)]} />
      {c.home.sectionOrder.map((key) => (c.home[key]?.visible === false || !SECTIONS[key] ? null : <SectionSlot key={key} id={key}>{SECTIONS[key](c)}</SectionSlot>))}
    </>
  );
}

/** Fragment wrapper (keeps section markup unchanged); the id lets the admin preview scroll to a section. */
function SectionSlot({ children }) {
  return children;
}

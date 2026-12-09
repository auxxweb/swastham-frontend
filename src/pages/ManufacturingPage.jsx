import CtaBand from "../components/home/CtaBand.jsx";
import { StageCard } from "../components/home/Manufacturing.jsx";
import Process from "../components/home/Process.jsx";
import StageDiagram from "../components/manufacturing/StageDiagram.jsx";
import Button from "../components/ui/Button.jsx";
import { Breadcrumbs, SectionIntro } from "../components/ui/PageHero.jsx";
import { Reveal } from "../components/ui/Reveal.jsx";
import { useContent, usePage } from "../hooks/useContent.js";
import { ExtraBlocks } from "../sections/BlocksRenderer.jsx";
import { breadcrumbSchema } from "../lib/schema.js";
import { Seo } from "../lib/seo.jsx";

const crumbs = [
  { to: "/", label: "Home" },
  { to: "/manufacturing/", label: "Manufacturing" },
];

const workflow = [
  { t: "Approved design", d: "Layouts, finishes and hardware are confirmed with you in detailed drawings." },
  { t: "Production drawings", d: "Every cabinet and panel is broken down into parts cut directly from those drawings." },
  { t: "Fabrication", d: "Pressing, CNC cutting, edge banding and boring in our Kochi facility." },
  { t: "Quality checks", d: "Built in-house with quality checks at every stage." },
  { t: "Delivery & installation", d: "Our own team fits each unit on site and finishes it carefully." },
];

export default function ManufacturingPage() {
  const { manufacturingStages, values, company } = useContent();
  const page = usePage("manufacturing");
  const h = page.hero;
  return (
    <>
      <Seo title={page.seo.title} description={page.seo.description} image={page.seo.image} noindex={page.seo.noindex} path="/manufacturing/" schema={[breadcrumbSchema(crumbs)]} />
      <div className="section--dark">
        <header className="page-hero on-dark mfg-hero">
          <div className="container mfg-hero__grid">
            <div>
              <Breadcrumbs items={crumbs} />
              <p className="eyebrow">{h.eyebrow || `Our facility · ${company.address.full}`}</p>
              <h1 className="page-hero__title">{h.heading}</h1>
              {h.intro && <p className="lead page-hero__lead">{h.intro}</p>}
              <div className="btn-row" style={{ marginTop: "2rem" }}>
                <Button to="/contact/" variant="light">
                  Start Your Project
                </Button>
              </div>
            </div>
            <Reveal className="mfg-hero__art is-in" aria-hidden="true">
              <StageDiagram id="cnc" title="CNC cutting" />
            </Reveal>
          </div>
        </header>
      </div>

      <section className="section" aria-labelledby="why-inhouse">
        <div className="container grid-12 why-inhouse">
          <div className="why-inhouse__head">
            <SectionIntro id="why-inhouse" eyebrow="Why it matters" title="Design and making, side by side." italic={[4, 5]} />
          </div>
          <div className="why-inhouse__body prose">
            <Reveal>
              <p className="lead" style={{ color: "var(--text)" }}>
                When design and manufacturing happen together, fewer details get lost in translation. Our Kochi facility uses CNC, edge banding, and careful quality checks so every cabinet and panel matches the approved plan.
              </p>
            </Reveal>
            <Reveal delay={100}>
              <p>That control means clearer timelines and finishes you can trust.</p>
            </Reveal>
            <Reveal delay={150}>
              <p>
                It also means one point of accountability. Design, production and installation follow the same approved drawings, so a change is resolved once and carried through every stage.
              </p>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="section section--dark" aria-labelledby="stages-title">
        <div className="container">
          <SectionIntro id="stages-title" split eyebrow="Workshop" title="Four precision stages" lead="Precision stages inside our facility — the reason our finishes stay consistent." />
          <div className="mfg__stages mfg__stages--detailed">
            {manufacturingStages.map((s, i) => (
              <StageCard key={`${s.id}-${s.n}`} stage={s} delay={i * 100} detailed />
            ))}
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="flow-title">
        <div className="container">
          <SectionIntro id="flow-title" split eyebrow="Workflow" title="From drawing to delivery" lead="How a design becomes a finished, installed interior." />
          <ol className="flow" role="list">
            {workflow.map((w, i) => (
              <Reveal as="li" key={w.t} delay={i * 90} className="flow__step">
                <span className="num flow__n">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="h4">{w.t}</h3>
                <p className="muted">{w.d}</p>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      <section className="section section--sand" aria-labelledby="quality-title">
        <div className="container faq-grid">
          <div>
            <p className="eyebrow">Quality</p>
            <h2 id="quality-title" className="h2" style={{ marginTop: "1.25rem" }}>
              Built to last daily use.
            </h2>
          </div>
          <ul className="quality-list" role="list">
            {values
              .filter((v) => ["01", "04", "06"].includes(v.n))
              .map((v) => (
                <Reveal as="li" key={v.n}>
                  <h3 className="h4">{v.title}</h3>
                  <p className="muted">{v.text}</p>
                </Reveal>
              ))}
            <Reveal as="li">
              <h3 className="h4">Materials for Kerala’s climate</h3>
              <p className="muted">We work with quality laminates, veneers, hardware, and finishes suited to Kerala’s climate — chosen for longevity, ease of maintenance, and visual appeal.</p>
            </Reveal>
          </ul>
        </div>
      </section>

      <Process />
      <ExtraBlocks blocks={page.blocks} />
      <CtaBand image="project-10" title="Made in Kochi. Made for your home." italic={[3, 4, 5]} />
    </>
  );
}

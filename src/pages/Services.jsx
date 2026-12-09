import { Link } from "react-router-dom";
import CtaBand from "../components/home/CtaBand.jsx";
import { StageCard } from "../components/home/Manufacturing.jsx";
import Process from "../components/home/Process.jsx";
import PageHero, { SectionIntro } from "../components/ui/PageHero.jsx";
import Picture from "../components/ui/Picture.jsx";
import { Reveal } from "../components/ui/Reveal.jsx";
import { useContent, usePage } from "../hooks/useContent.js";
import { ExtraBlocks } from "../sections/BlocksRenderer.jsx";
import { breadcrumbSchema } from "../lib/schema.js";
import { Seo } from "../lib/seo.jsx";

const crumbs = [
  { to: "/", label: "Home" },
  { to: "/services/", label: "Services" },
];

const GROUP_ORDER = ["Homes", "Workplaces", "End to end"];
const groupTitles = { Homes: "Residential Interiors", Workplaces: "Commercial Interiors", "End to end": "Turnkey Solutions" };

export default function Services() {
  const { services, turnkeySteps, manufacturingStages } = useContent();
  const page = usePage("services");
  const h = page.hero;
  const groups = [...GROUP_ORDER.filter((g) => services.some((s) => s.group === g)), ...[...new Set(services.map((s) => s.group))].filter((g) => !GROUP_ORDER.includes(g))];
  return (
    <>
      <Seo title={page.seo.title} description={page.seo.description} image={page.seo.image} noindex={page.seo.noindex} path="/services/" schema={[breadcrumbSchema(crumbs)]} />
      <PageHero crumbs={crumbs} eyebrow={h.eyebrow} title={h.heading} italic={h.italic} lead={h.intro} media={h.image || undefined} />

      <section className="section" style={{ paddingTop: 0 }} aria-label="Services">
        <div className="container">
          {groups.map((g) => (
            <div key={g} className="svc-list">
              <Reveal className="svc-list__head">
                <p className="eyebrow">{g}</p>
                <h2 className="h3">{groupTitles[g] || g}</h2>
              </Reveal>
              <ul className="svc-cards" role="list">
                {services
                  .filter((s) => s.group === g)
                  .map((s, i) => (
                    <Reveal as="li" key={s.slug} delay={(i % 3) * 90}>
                      <Link to={`/services/${s.slug}/`} className="svc-card">
                        <Picture name={s.image} hover ratio="4 / 3" sizes="(min-width: 1100px) 30vw, (min-width: 640px) 45vw, 100vw" />
                        <span className="svc-card__title">{s.title}</span>
                        <span className="svc-card__text muted">{s.summary}</span>
                        <span className="link-line svc-card__more">
                          Explore <span aria-hidden="true">→</span>
                        </span>
                      </Link>
                    </Reveal>
                  ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section className="section section--sand" aria-labelledby="turnkey-title">
        <div className="container">
          <SectionIntro id="turnkey-title" split eyebrow="End to end" title="One team. One standard. From first sketch to final install." italic={[3, 4]} />
          <ol className="turnkey" role="list">
            {turnkeySteps.map((s, i) => (
              <Reveal as="li" key={s.n} delay={i * 120} className="turnkey__step">
                <span className="num turnkey__n">{s.n}</span>
                <h3 className="h4">{s.title}</h3>
                <p className="muted">{s.text}</p>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      <section className="section section--dark" aria-labelledby="workshop-title">
        <div className="container">
          <SectionIntro id="workshop-title" split eyebrow="Workshop" title="Manufacturing Process" lead="Precision stages inside our facility — the reason our finishes stay consistent." />
          <div className="mfg__stages">
            {manufacturingStages.map((s, i) => (
              <StageCard key={`${s.id}-${s.n}`} stage={s} delay={i * 100} />
            ))}
          </div>
        </div>
      </section>

      <Process />
      <ExtraBlocks blocks={page.blocks} />
      <CtaBand image="project-05" title="Ready to transform your home or workplace?" italic={[4, 5, 6]} text="Tell us about your space — we’ll guide the next step." />
    </>
  );
}

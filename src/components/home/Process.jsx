import { useContent } from "../../hooks/useContent.js";
import { SectionIntro } from "../ui/PageHero.jsx";
import { Reveal } from "../ui/Reveal.jsx";

export default function Process({ title }) {
  const { home, processSteps } = useContent();
  const p = home.process;
  const steps = p.steps || processSteps;
  return (
    <section className="section" aria-labelledby="process-title">
      <div className="container">
        <SectionIntro id="process-title" eyebrow={p.eyebrow} title={title ?? p.heading} split lead={p.description} />
        <div className="process">
          <Reveal variant="line" className="process__line" aria-hidden="true" />
          <ol className="process__list" role="list">
            {steps.map((s, i) => (
              <Reveal as="li" key={s.n + s.title} className="process__step" delay={i * 90}>
                <span className="process__dot" aria-hidden="true" />
                <span className="process__n num">{s.n}</span>
                <h3 className="process__title">{s.title}</h3>
                <p className="muted">{s.text}</p>
              </Reveal>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

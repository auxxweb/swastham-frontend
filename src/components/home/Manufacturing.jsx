import { useContent } from "../../hooks/useContent.js";
import StageDiagram from "../manufacturing/StageDiagram.jsx";
import Button from "../ui/Button.jsx";
import Picture from "../ui/Picture.jsx";
import { Reveal, SplitText } from "../ui/Reveal.jsx";

export function StageCard({ stage, delay = 0, detailed = false }) {
  return (
    <Reveal as="article" className="stage" delay={delay}>
      <div className="stage__visual">
        {stage.photo ? <Picture name={stage.photo} ratio="16 / 11" /> : <StageDiagram id={stage.id} title={stage.title} />}
      </div>
      <div className="stage__body">
        <p className="stage__n num">{stage.n}</p>
        <h3 className="h4 stage__title">{stage.title}</h3>
        <p className="stage__short">{stage.short}</p>
        {detailed && stage.detail && <p className="stage__detail">{stage.detail}</p>}
      </div>
    </Reveal>
  );
}

export default function Manufacturing() {
  const { home, company, manufacturingStages, linkProps } = useContent();
  const m = home.manufacturing;
  return (
    <section className="section section--dark mfg" aria-labelledby="mfg-title">
      <div className="container">
        <div className="mfg__head">
          <div>
            <Reveal>
              <p className="eyebrow">{m.eyebrow || `Our facility · ${company.address.line}, ${company.address.city}`}</p>
            </Reveal>
            <SplitText id="mfg-title" as="h2" text={m.heading} className="h2 mfg__title" italic={m.italic} delay={80} />
          </div>
          <Reveal delay={160} className="mfg__intro">
            <p className="lead">{m.description}</p>
            {m.supporting && (
              <p className="muted" style={{ marginTop: "1rem" }}>
                {m.supporting}
              </p>
            )}
          </Reveal>
        </div>

        <div className="mfg__stages">
          {manufacturingStages.map((s, i) => (
            <StageCard key={`${s.id}-${s.n}`} stage={s} delay={i * 110} />
          ))}
        </div>

        <Reveal className="mfg__roof">
          <ol className="mfg__flow" role="list">
            <li>
              <span className="num">01</span> Design
            </li>
            <li aria-hidden="true" className="mfg__flow-line" />
            <li>
              <span className="num">02</span> Manufacture
            </li>
            <li aria-hidden="true" className="mfg__flow-line" />
            <li>
              <span className="num">03</span> Install
            </li>
          </ol>
          {m.note && <p className="muted">{m.note}</p>}
          {m.button && (
            <Button {...linkProps(m.button.link)} variant="outline-light">
              {m.button.label}
            </Button>
          )}
        </Reveal>
      </div>
    </section>
  );
}

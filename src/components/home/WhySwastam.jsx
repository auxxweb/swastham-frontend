import { useContent } from "../../hooks/useContent.js";
import Picture from "../ui/Picture.jsx";
import { Reveal, SplitText } from "../ui/Reveal.jsx";

export default function WhySwastam() {
  const { home, values } = useContent();
  const w = home.why;
  const list = w.benefits || values;
  return (
    <section className="section section--sand why" aria-labelledby="why-title">
      <div className="container why__grid">
        <div className="why__aside">
          <Reveal>
            <p className="eyebrow">{w.eyebrow}</p>
          </Reveal>
          <SplitText id="why-title" as="h2" text={w.heading} className="h2" italic={w.italic} delay={80} />
          <Reveal variant="mask" delay={200} className="why__img">
            <Picture name={w.image} ratio="4 / 5" sizes="(min-width: 960px) 34vw, 100vw" position="55% 50%" />
          </Reveal>
        </div>
        <ol className="why__list" role="list">
          {list.map((v, i) => (
            <Reveal as="li" key={v.n + v.title} className="why__item" delay={(i % 2) * 100}>
              <span className="why__n num">{v.n}</span>
              <h3 className="h4">{v.title}</h3>
              <p className="muted">{v.text}</p>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}

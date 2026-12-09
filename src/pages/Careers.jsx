import { useState } from "react";
import CareersForm from "../components/forms/CareersForm.jsx";
import PageHero from "../components/ui/PageHero.jsx";
import { Reveal } from "../components/ui/Reveal.jsx";
import { useContent, usePage } from "../hooks/useContent.js";
import { ExtraBlocks } from "../sections/BlocksRenderer.jsx";
import { breadcrumbSchema } from "../lib/schema.js";
import { Seo } from "../lib/seo.jsx";

const crumbs = [
  { to: "/", label: "Home" },
  { to: "/careers/", label: "Careers" },
];

export default function Careers() {
  const { careers } = useContent();
  const page = usePage("careers");
  const h = page.hero;
  const [role, setRole] = useState("");
  function apply(title) {
    setRole(title);
    const el = document.getElementById("apply");
    el?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    setTimeout(() => el?.querySelector("input[name=name]")?.focus({ preventScroll: true }), 600);
  }
  return (
    <>
      <Seo title={page.seo.title} description={page.seo.description} image={page.seo.image} noindex={page.seo.noindex} path="/careers/" schema={[breadcrumbSchema(crumbs)]} />
      <PageHero crumbs={crumbs} eyebrow={h.eyebrow} title={h.heading} italic={h.italic} lead={h.intro} media={h.image || undefined} />
      <section className="section" style={{ paddingTop: 0 }} aria-labelledby="roles-title">
        <div className="container">
          <h2 id="roles-title" className="eyebrow eyebrow--plain" style={{ marginBottom: "1.5rem" }}>
            Open roles · {careers.length}
          </h2>
          <ul className="roles" role="list">
            {careers.map((c, i) => (
              <Reveal as="li" key={c.title} delay={i * 60}>
                <div className="role">
                  <span className="num role__n">{String(i + 1).padStart(2, "0")}</span>
                  <h3 className="role__title">{c.title}</h3>
                  <span className="muted">{c.team}</span>
                  <span className="muted">{c.location}</span>
                  <button className="link-line" onClick={() => apply(c.title)} aria-label={`Apply for ${c.title}`}>
                    Apply <span aria-hidden="true">→</span>
                  </button>
                </div>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>
      {page.note && (
        <div className="container">
          <p className="muted" style={{ marginBottom: "3rem" }}>{page.note}</p>
        </div>
      )}
      <ExtraBlocks blocks={page.blocks} />
      <section id="apply" className="section section--sand" aria-labelledby="apply-title">
        <div className="container contact-grid">
          <div>
            <p className="eyebrow">Apply</p>
            <h2 id="apply-title" className="h2" style={{ marginTop: "1.25rem" }}>
              Send us your application.
            </h2>
            <p className="muted" style={{ marginTop: "1.25rem", maxWidth: "26rem" }}>
              Choose a role, share a few details and attach your CV. Our team will be in touch if your profile is a good match.
            </p>
          </div>
          <CareersForm role={role} onRoleChange={setRole} />
        </div>
      </section>
    </>
  );
}

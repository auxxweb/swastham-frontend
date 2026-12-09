import { Fragment } from "react";
import { Link } from "react-router-dom";
import PageHero from "../components/ui/PageHero.jsx";
import { useContent, usePage } from "../hooks/useContent.js";
import BlocksRenderer from "../sections/BlocksRenderer.jsx";
import { breadcrumbSchema } from "../lib/schema.js";
import { Seo } from "../lib/seo.jsx";

const LINKS = { Contact: "/contact/", "Privacy Policy": "/privacy/" };

/** Renders [Label] tokens as internal links. */
function rich(text) {
  return text.split(/(\[[^\]]+\])/).map((part, i) => {
    const m = part.match(/^\[(.+)\]$/);
    return m && LINKS[m[1]] ? (
      <Link key={i} to={LINKS[m[1]]} className="text-link">
        {m[1]}
      </Link>
    ) : (
      <Fragment key={i}>{part}</Fragment>
    );
  });
}

function LegalPage({ kind }) {
  const { privacy, terms } = useContent();
  const page = usePage(kind);
  const doc = kind === "privacy" ? privacy : terms;
  const title = page.hero.heading || (kind === "privacy" ? "Privacy Policy" : "Terms & Conditions");
  const path = kind === "privacy" ? "/privacy/" : "/terms/";
  const crumbs = [
    { to: "/", label: "Home" },
    { to: path, label: title },
  ];
  return (
    <>
      <Seo title={page.seo.title} description={page.seo.description} noindex={page.seo.noindex} path={path} schema={[breadcrumbSchema(crumbs)]} />
      <PageHero crumbs={crumbs} eyebrow={page.hero.eyebrow || `Last updated: ${doc.updated}`} title={title} lead={page.hero.intro} />
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container">
          {page.blocks?.length ? (
            <div className="legal">
              <BlocksRenderer blocks={page.blocks} />
            </div>
          ) : (
          <div className="prose legal">
            <p className="lead" style={{ color: "var(--text)" }}>
              {doc.intro}
            </p>
            {doc.sections.map(([h, p]) => (
              <Fragment key={h}>
                <h2>{h}</h2>
                <p>{rich(p)}</p>
              </Fragment>
            ))}
          </div>
          )}
        </div>
      </section>
    </>
  );
}

export const Privacy = () => <LegalPage kind="privacy" />;
export const Terms = () => <LegalPage kind="terms" />;

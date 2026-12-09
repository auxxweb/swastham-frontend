import { Link, useParams } from "react-router-dom";
import CtaBand from "../components/home/CtaBand.jsx";
import { Breadcrumbs } from "../components/ui/PageHero.jsx";
import Picture from "../components/ui/Picture.jsx";
import { Reveal, SplitText } from "../components/ui/Reveal.jsx";
import { useContent } from "../hooks/useContent.js";
import BlocksRenderer from "../sections/BlocksRenderer.jsx";
import { articleSchema, breadcrumbSchema } from "../lib/schema.js";
import { Seo } from "../lib/seo.jsx";
import { PostCard } from "./Blogs.jsx";
import NotFound from "./NotFound.jsx";

const linkLabels = {
  "/manufacturing/": "Inside our manufacturing",
  "/contact/": "Book a consultation",
};

function labelFor(href) {
  if (linkLabels[href]) return linkLabels[href];
  const slug = href.split("/").filter(Boolean).pop();
  const t = slug.replace(/-/g, " ");
  return (href.startsWith("/projects/") ? "See projects: " : "Our service: ") + t.charAt(0).toUpperCase() + t.slice(1);
}

export default function BlogPost() {
  const { slug } = useParams();
  const { blogs, getBlog, company } = useContent();
  const b = getBlog(slug);
  if (!b) return <NotFound />;
  const crumbs = [
    { to: "/", label: "Home" },
    { to: "/blogs/", label: "Journal" },
    { to: `/blogs/${b.slug}/`, label: b.title },
  ];
  const related = [...blogs.filter((x) => x.slug !== b.slug && x.category === b.category), ...blogs.filter((x) => x.slug !== b.slug && x.category !== b.category)].slice(0, 3);

  return (
    <>
      <Seo title={`${b.title} | Swastam Interiors Journal`} description={b.excerpt} path={`/blogs/${b.slug}/`} type="article" image={b.image} cms={b.seo} schema={[articleSchema(b, company), breadcrumbSchema(crumbs)]} />
      <article>
        <header className="page-hero post-hero">
          <div className="container">
            <Breadcrumbs items={crumbs} />
            <p className="eyebrow">{b.category}</p>
            <SplitText as="h1" text={b.title} className="page-hero__title" />
            <p className="muted post-hero__by">
              By {b.author || company.legalName}
              {b.publishDate && <> · <time dateTime={b.publishDate}>{new Date(`${b.publishDate}T00:00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}</time></>}
            </p>
          </div>
          <Reveal variant="mask" className="container post-hero__media">
            <Picture name={b.image} priority ratio="21 / 9" sizes="100vw" />
          </Reveal>
        </header>
        <div className="section" style={{ paddingTop: "clamp(2rem, 5vw, 4rem)" }}>
          <div className="container">
            <div className="prose post-body">
              <BlocksRenderer blocks={b.blocks} />
              {b.body.map((p, i) => (
                <p key={i} className={i === 0 ? "post-body__lead" : ""}>
                  {p}
                </p>
              ))}
              {b.related?.length > 0 && <aside className="post-body__more" aria-label="Related pages">
                <p className="eyebrow eyebrow--plain">Continue exploring</p>
                <ul role="list">
                  {b.related.map((r) => {
                    const to = typeof r === "string" ? r : r.to;
                    const label = typeof r === "string" ? labelFor(r) : r.label;
                    return (
                      <li key={to}>
                        {to.startsWith("/") ? (
                          <Link to={to} className="link-line">
                            {label} <span aria-hidden="true">→</span>
                          </Link>
                        ) : (
                          <a href={to} className="link-line" target="_blank" rel="noopener noreferrer">
                            {label} <span aria-hidden="true">→</span>
                          </a>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </aside>}
            </div>
          </div>
        </div>
      </article>
      {related.length > 0 && <section className="section section--ivory2" aria-labelledby="related-posts">
        <div className="container">
          <h2 id="related-posts" className="h3" style={{ marginBottom: "2.5rem" }}>
            Related articles
          </h2>
          <ul className="posts" role="list">
            {related.map((r) => (
              <li key={r.slug}>
                <PostCard b={r} />
              </li>
            ))}
          </ul>
        </div>
      </section>}
      <CtaBand image={b.image} />
    </>
  );
}

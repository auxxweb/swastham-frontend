import { useState } from "react";
import { Link } from "react-router-dom";
import PageHero from "../components/ui/PageHero.jsx";
import Picture from "../components/ui/Picture.jsx";
import { Reveal } from "../components/ui/Reveal.jsx";
import { useContent, usePage } from "../hooks/useContent.js";
import { breadcrumbSchema } from "../lib/schema.js";
import { Seo } from "../lib/seo.jsx";

const crumbs = [
  { to: "/", label: "Home" },
  { to: "/blogs/", label: "Journal" },
];

export default function Blogs() {
  const { blogs, blogCategories } = useContent();
  const page = usePage("blogs");
  const h = page.hero;
  const [cat, setCat] = useState("All");
  const featured = blogs.find((b) => b.featured) || blogs[0];
  const rest = blogs.filter((b) => b !== featured && (cat === "All" || b.category === cat));
  const showFeatured = featured && (cat === "All" || featured.category === cat);
  return (
    <>
      <Seo title={page.seo.title} description={page.seo.description} image={page.seo.image} noindex={page.seo.noindex} path="/blogs/" schema={[breadcrumbSchema(crumbs)]} />
      <PageHero crumbs={crumbs} eyebrow={h.eyebrow} title={h.heading} italic={h.italic} lead={h.intro} />
      <section className="section" style={{ paddingTop: 0 }} aria-label="Articles">
        <div className="container">
          {blogCategories.length > 2 && <div className="filters" role="group" aria-label="Filter articles by category">
            {blogCategories.map((c) => (
              <button key={c} className="filter-btn" aria-pressed={cat === c} onClick={() => setCat(c)}>
                {c}
              </button>
            ))}
          </div>}
          {!blogs.length && <p className="muted">New articles are on their way.</p>}

          {showFeatured && (
            <Reveal as="article" className="post-feature">
              <Link to={`/blogs/${featured.slug}/`} className="post-feature__link">
                <Picture name={featured.image} hover ratio="16 / 10" priority sizes="(min-width: 960px) 60vw, 100vw" />
                <div className="post-feature__body">
                  <span className="tag">Featured · {featured.category}</span>
                  <h2 className="h2">{featured.title}</h2>
                  <p className="lead">{featured.excerpt}</p>
                  <span className="link-line">
                    Read article <span aria-hidden="true">→</span>
                  </span>
                </div>
              </Link>
            </Reveal>
          )}

          <ul className="posts" role="list">
            {rest.map((b, i) => (
              <Reveal as="li" key={b.slug} delay={(i % 3) * 80}>
                <PostCard b={b} />
              </Reveal>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}

export function PostCard({ b }) {
  return (
    <article className="post-card">
      <Link to={`/blogs/${b.slug}/`}>
        <Picture name={b.image} hover ratio="4 / 3" sizes="(min-width: 1100px) 30vw, (min-width: 640px) 45vw, 100vw" />
        <span className="tag post-card__cat">{b.category}</span>
        <h3 className="post-card__title">{b.title}</h3>
        <p className="muted post-card__text">{b.excerpt}</p>
      </Link>
    </article>
  );
}

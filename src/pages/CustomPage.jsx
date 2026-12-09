import { useLocation } from "react-router-dom";
import PageHero from "../components/ui/PageHero.jsx";
import { useContent } from "../hooks/useContent.js";
import { breadcrumbSchema } from "../lib/schema.js";
import { Seo } from "../lib/seo.jsx";
import BlocksRenderer from "../sections/BlocksRenderer.jsx";
import NotFound from "./NotFound.jsx";

/** Pages created in Swastam Studio (one-level addresses like /our-story/). Unknown addresses → 404. */
export default function CustomPage() {
  const { pathname } = useLocation();
  const { getCustomPage } = useContent();
  const m = pathname.match(/^\/([a-z0-9-]+)\/?$/);
  const page = m && getCustomPage(m[1]);
  if (!page) return <NotFound />;
  const crumbs = [
    { to: "/", label: "Home" },
    { to: `/${page.slug}/`, label: page.title },
  ];
  return (
    <>
      <Seo title={page.title} description={page.hero.intro || page.title} path={`/${page.slug}/`} image={page.hero.image} cms={page.seo} schema={[breadcrumbSchema(crumbs)]} />
      <PageHero crumbs={crumbs} eyebrow={page.hero.eyebrow} title={page.hero.heading} lead={page.hero.intro} media={page.hero.image || undefined} />
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container">
          <BlocksRenderer blocks={page.blocks} />
        </div>
      </section>
    </>
  );
}

import Gallery from "../components/gallery/Gallery.jsx";
import CtaBand from "../components/home/CtaBand.jsx";
import PageHero from "../components/ui/PageHero.jsx";
import { breadcrumbSchema } from "../lib/schema.js";
import { Seo } from "../lib/seo.jsx";
import { usePage } from "../hooks/useContent.js";
import { ExtraBlocks } from "../sections/BlocksRenderer.jsx";

const crumbs = [
  { to: "/", label: "Home" },
  { to: "/gallery/", label: "Gallery" },
];

export default function GalleryPage() {
  const page = usePage("gallery");
  const h = page.hero;
  return (
    <>
      <Seo title={page.seo.title} description={page.seo.description} image={page.seo.image} noindex={page.seo.noindex} path="/gallery/" schema={[breadcrumbSchema(crumbs)]} />
      <PageHero crumbs={crumbs} eyebrow={h.eyebrow} title={h.heading} italic={h.italic} lead={h.intro} />
      <section className="section" style={{ paddingTop: 0 }} aria-label="Image gallery">
        <div className="container">
          <Gallery />
        </div>
      </section>
      <ExtraBlocks blocks={page.blocks} />
      <CtaBand image="project-11" />
    </>
  );
}

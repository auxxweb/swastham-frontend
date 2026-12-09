import CtaBand from "../components/home/CtaBand.jsx";
import Accordion from "../components/ui/Accordion.jsx";
import Button from "../components/ui/Button.jsx";
import PageHero from "../components/ui/PageHero.jsx";
import { useContent, usePage } from "../hooks/useContent.js";
import { ExtraBlocks } from "../sections/BlocksRenderer.jsx";
import { breadcrumbSchema, faqSchema } from "../lib/schema.js";
import { Seo } from "../lib/seo.jsx";

const crumbs = [
  { to: "/", label: "Home" },
  { to: "/faq/", label: "FAQ" },
];

export default function Faq() {
  const { faqs, company, whatsappLink } = useContent();
  const page = usePage("faq");
  const h = page.hero;
  return (
    <>
      <Seo title={page.seo.title} description={page.seo.description} image={page.seo.image} noindex={page.seo.noindex} path="/faq/" schema={[faqs.length ? faqSchema(faqs) : null, breadcrumbSchema(crumbs)]} />
      <PageHero crumbs={crumbs} eyebrow={h.eyebrow} title={h.heading} italic={h.italic} lead={h.intro} />
      <section className="section" style={{ paddingTop: 0 }} aria-label="Frequently asked questions">
        <div className="container faq-grid">
          <div>
            <p className="muted" style={{ maxWidth: "24rem" }}>
              Can’t find what you’re looking for? Our team is happy to help.
            </p>
            <div className="btn-row" style={{ marginTop: "1.5rem" }}>
              <Button href={whatsappLink("a question")} arrow={false}>
                Ask on WhatsApp
              </Button>
              <Button href={`tel:${company.phones[0].tel}`} variant="ghost" arrow={false}>
                Call us
              </Button>
            </div>
          </div>
          <Accordion items={faqs} />
        </div>
      </section>
      <ExtraBlocks blocks={page.blocks} />
      <CtaBand image="project-13" />
    </>
  );
}

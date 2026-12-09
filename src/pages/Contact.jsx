import { useState } from "react";
import InquiryForm from "../components/forms/InquiryForm.jsx";
import { InstagramIcon, MailIcon, PhoneIcon, PinIcon, WhatsAppIcon } from "../components/ui/Icons.jsx";
import PageHero from "../components/ui/PageHero.jsx";
import { Reveal } from "../components/ui/Reveal.jsx";
import { useContent, usePage } from "../hooks/useContent.js";
import { ExtraBlocks } from "../sections/BlocksRenderer.jsx";
import { breadcrumbSchema, organizationSchema } from "../lib/schema.js";
import { Seo } from "../lib/seo.jsx";

const crumbs = [
  { to: "/", label: "Home" },
  { to: "/contact/", label: "Contact" },
];

export default function Contact() {
  const { company, whatsappLink } = useContent();
  const page = usePage("contact");
  const h = page.hero;
  return (
    <>
      <Seo title={page.seo.title} description={page.seo.description} image={page.seo.image} noindex={page.seo.noindex} path="/contact/" schema={[organizationSchema(company), breadcrumbSchema(crumbs)]} />
      <PageHero crumbs={crumbs} eyebrow={h.eyebrow} title={h.heading} italic={h.italic} lead={h.intro} />

      <section id="enquire" className="section" style={{ paddingTop: 0 }} aria-labelledby="form-title">
        <div className="container contact-grid">
          <aside className="contact-info" aria-label="Contact details">
            <h2 id="form-title" className="sr-only">
              Send an enquiry
            </h2>
            <ul role="list">
              <li>
                <PhoneIcon />
                <div>
                  <span className="tag">Phone</span>
                  {company.phones.map((p) => (
                    <a key={p.tel} href={`tel:${p.tel}`}>
                      {p.display}
                    </a>
                  ))}
                </div>
              </li>
              <li>
                <WhatsAppIcon />
                <div>
                  <span className="tag">WhatsApp</span>
                  <a href={whatsappLink()} target="_blank" rel="noopener noreferrer">
                    Chat with our team
                  </a>
                </div>
              </li>
              <li>
                <MailIcon />
                <div>
                  <span className="tag">Email</span>
                  <a href={`mailto:${company.email}`}>{company.email}</a>
                </div>
              </li>
              <li>
                <PinIcon />
                <div>
                  <span className="tag">Facility</span>
                  <address>
                    {company.legalName}
                    <br />
                    {company.address.full}
                  </address>
                  <a href={company.mapsLink} target="_blank" rel="noopener noreferrer" className="text-link" style={{ fontSize: "var(--fs-sm)" }}>
                    Get directions
                  </a>
                </div>
              </li>
              {company.hours && (
                <li>
                  <PinIcon />
                  <div>
                    <span className="tag">Hours</span>
                    <span>{company.hours}</span>
                  </div>
                </li>
              )}
              <li>
                <InstagramIcon />
                <div>
                  <span className="tag">Instagram</span>
                  <a href={company.instagram.url} target="_blank" rel="noopener noreferrer">
                    {company.instagram.handle}
                  </a>
                </div>
              </li>
            </ul>
          </aside>
          <Reveal>
            <InquiryForm />
          </Reveal>
        </div>
      </section>

      <ExtraBlocks blocks={page.blocks} />
      <section className="map-section" aria-label="Map">
        <MapEmbed company={company} />
      </section>
    </>
  );
}

/** Google Map loads only on request — no third-party cookies or weight until then. */
function MapEmbed({ company }) {
  const [show, setShow] = useState(false);
  return (
    <div className="map">
      {show ? (
        <iframe title={`Map: ${company.name}, ${company.address.full}`} src={company.mapsEmbed} loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen />
      ) : (
        <div className="map__placeholder">
          <p className="map__addr">
            <span className="eyebrow">Visit our facility</span>
            <span className="h3">{company.address.full}</span>
          </p>
          <div className="btn-row" style={{ justifyContent: "center" }}>
            <button className="btn" onClick={() => setShow(true)}>
              <span>Show Map</span>
            </button>
            <a className="btn btn--ghost" href={company.mapsLink} target="_blank" rel="noopener noreferrer">
              <span>Open in Google Maps</span>
            </a>
          </div>
        </div>
      )}
    </div>
  );
}

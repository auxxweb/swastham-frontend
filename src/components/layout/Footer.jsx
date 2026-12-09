import { Fragment } from "react";
import { Link } from "react-router-dom";
import { useContent } from "../../hooks/useContent.js";
import { imageUrl } from "../../lib/images.js";
import { withYear } from "../../services/content.js";
import SubscribeForm from "../forms/SubscribeForm.jsx";
import { asset } from "../../lib/base.js";
import { InstagramIcon, WhatsAppIcon } from "../ui/Icons.jsx";

const FLink = ({ l }) =>
  l.to.startsWith("/") && !l.to.startsWith("//") ? (
    <Link to={l.to}>{l.label}</Link>
  ) : (
    <a href={l.to} target="_blank" rel="noopener noreferrer">
      {l.label}
    </a>
  );

function Tagline({ text, italic }) {
  const words = text.split(" ");
  return words.map((w, i) => (
    <Fragment key={i}>
      {italic.includes(i) ? <em>{w}</em> : w}
      {i < words.length - 1 ? " " : ""}
    </Fragment>
  ));
}

export default function Footer() {
  const { company, nav, whatsappLink } = useContent();
  const logo = asset(imageUrl(company.logoLight, 800) || "/images/brand/logo-light.webp");
  return (
    <footer className="footer on-dark">
      <div className="container">
        <div className="footer__top">
          <div className="footer__brand">
            <img src={logo} width="154" height="64" alt={company.legalName} loading="lazy" />
            <p>{company.footer.text || company.shortIntro}</p>
            {company.brochure && (
              <p style={{ marginTop: "1.25rem" }}>
                <a className="text-link" href={asset(company.brochure)} download>
                  Download our brochure (PDF)
                </a>
              </p>
            )}
          </div>

          <nav aria-label="Footer">
            <h2>Explore</h2>
            <ul>
              {[...nav.main, ...nav.secondary].map((l) => (
                <li key={l.to + l.label}>
                  <FLink l={l} />
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <h2>Services</h2>
            <ul>
              {nav.footerServices.map((l) => (
                <li key={l.to + l.label}>
                  <FLink l={l} />
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2>Visit &amp; Contact</h2>
            <address>
              <span>
                {company.legalName}
                <br />
                {company.address.full}
              </span>
              {company.phones.map((p) => (
                <a key={p.tel} href={`tel:${p.tel}`}>
                  {p.display}
                </a>
              ))}
              <a href={`mailto:${company.email}`}>{company.email}</a>
              {company.hours && <span>{company.hours}</span>}
            </address>
            <div style={{ display: "flex", gap: "0.6rem", marginTop: "1.25rem" }}>
              {company.instagram.url && (
                <a className="icon-btn" href={company.instagram.url} target="_blank" rel="noopener noreferrer" aria-label={`${company.name} on Instagram (opens in a new tab)`}>
                  <InstagramIcon />
                </a>
              )}
              <a className="icon-btn" href={whatsappLink()} target="_blank" rel="noopener noreferrer" aria-label={`WhatsApp ${company.name} (opens in a new tab)`}>
                <WhatsAppIcon />
              </a>
            </div>
            <h2 style={{ marginTop: "2rem" }}>Get updates from Swastam</h2>
            <SubscribeForm />
          </div>
        </div>

        <p className="footer__tagline">
          <Tagline text={company.footer.tagline} italic={company.footer.taglineItalic || []} />
        </p>

        <div className="footer__bottom">
          <p>{withYear(company.footer.copyright)}</p>
          <ul>
            {nav.legal.map((l) => (
              <li key={l.to + l.label}>
                <FLink l={l} />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}

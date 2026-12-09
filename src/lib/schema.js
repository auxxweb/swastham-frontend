/** Structured data builders (schema.org). No ratings or reviews are emitted. */
import { SITE_URL } from "../data/fallback/site.js";
import { imageUrl } from "./images.js";

const ORG_ID = `${SITE_URL}/#organization`;
const abs = (u) => (u ? (u.startsWith("http") ? u : SITE_URL + u) : undefined);

export function organizationSchema(company) {
  return {
    "@context": "https://schema.org",
    "@type": ["Organization", "HomeAndConstructionBusiness"],
    "@id": ORG_ID,
    name: company.legalName,
    alternateName: company.name,
    url: SITE_URL + "/",
    logo: `${SITE_URL}/images/brand/logo-dark.png`,
    image: `${SITE_URL}/images/brand/og-share.jpg`,
    description:
      "Swastam Interiors LLP is an interior design and manufacturing company in Kochi, Kerala, delivering residential and commercial interiors, modular kitchens, wardrobes and turnkey design-to-installation projects from its in-house facility.",
    slogan: company.tagline,
    email: company.email,
    telephone: company.phones[0]?.tel,
    address: {
      "@type": "PostalAddress",
      streetAddress: company.address.line,
      addressLocality: company.address.city,
      addressRegion: company.address.region,
      postalCode: company.address.postalCode,
      addressCountry: company.address.country || "IN",
    },
    areaServed: [
      { "@type": "City", name: "Kochi" },
      { "@type": "State", name: "Kerala" },
    ],
    sameAs: [company.social?.instagram || company.instagram?.url, company.social?.facebook, company.social?.youtube, company.social?.linkedin].filter(Boolean),
    contactPoint: company.phones.map((p) => ({
      "@type": "ContactPoint",
      telephone: p.tel,
      contactType: "customer service",
      areaServed: "IN",
      availableLanguage: ["en", "ml"],
    })),
    knowsAbout: ["Interior design", "Modular kitchens", "Wardrobes", "Commercial interiors", "Office interiors", "Turnkey interior solutions", "Furniture manufacturing"],
  };
}

export function websiteSchema(company) {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${SITE_URL}/#website`,
    url: SITE_URL + "/",
    name: company.name,
    publisher: { "@id": ORG_ID },
    inLanguage: "en-IN",
  };
}

export function breadcrumbSchema(items) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.label, item: SITE_URL + it.to })),
  };
}

export function serviceSchema(s) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name: s.title,
    serviceType: s.title,
    description: s.seoDescription || s.summary,
    provider: { "@id": ORG_ID },
    areaServed: [
      { "@type": "City", name: "Kochi" },
      { "@type": "State", name: "Kerala" },
    ],
    url: `${SITE_URL}/services/${s.slug}/`,
  };
}

export function articleSchema(b, company) {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: b.title,
    description: b.excerpt,
    image: abs(imageUrl(b.image, 1200)),
    author: b.author ? { "@type": "Person", name: b.author } : { "@type": "Organization", name: company.legalName, url: SITE_URL + "/" },
    publisher: { "@id": ORG_ID },
    ...(b.publishDate ? { datePublished: b.publishDate } : {}),
    mainEntityOfPage: `${SITE_URL}/blogs/${b.slug}/`,
    inLanguage: "en-IN",
  };
}

/** FAQPage markup is only placed on the dedicated /faq/ page, where the full content is visible. */
export function faqSchema(faqs) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };
}

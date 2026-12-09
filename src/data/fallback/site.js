/**
 * Verified business information (source: swastaminteriors.com, Dec 2026).
 * Change contact details here only — every page reads from this file.
 */
export const SITE_URL = "https://swastaminteriors.com";

export const company = {
  name: "Swastam Interiors",
  legalName: "Swastam Interiors LLP",
  tagline: "Rooted in Care. Built on Trust.",
  shortIntro:
    "Swastam Interiors LLP creates elegant, functional, and timeless residential and commercial interiors through innovative design and advanced manufacturing.",
  address: {
    line: "Edayar Industrial Area",
    city: "Kochi",
    region: "Kerala",
    postalCode: "683110",
    country: "IN",
    full: "Edayar Industrial Area, Kochi – 683110",
  },
  phones: [
    { display: "+91 98954 43222", tel: "+919895443222" },
    { display: "+91 97453 32274", tel: "+919745332274" },
  ],
  whatsapp: "919895443222",
  email: "info@swastaminteriors.com",
  instagram: { handle: "@swastaminteriors", url: "https://www.instagram.com/swastaminteriors/" },
  mapsEmbed:
    "https://maps.google.com/maps?q=Edayar+Industrial+Area,+Kochi,+Kerala+683110&z=15&output=embed",
  mapsLink: "https://www.google.com/maps/search/?api=1&query=Edayar+Industrial+Area+Kochi+Kerala+683110",
  brochure: "/brochures/swastam-catalogue-2026.pdf",
  vision: "To create thoughtfully designed spaces that inspire better living.",
  mission: "To deliver beautifully crafted interiors with honesty, quality, and lasting value.",
};

/** Primary navigation (header). */
export const mainNav = [
  { to: "/", label: "Home" },
  { to: "/about/", label: "About" },
  { to: "/services/", label: "Services" },
  { to: "/projects/", label: "Projects" },
  { to: "/manufacturing/", label: "Manufacturing" },
  { to: "/gallery/", label: "Gallery" },
  { to: "/contact/", label: "Contact" },
];

/** Secondary links shown in the footer and mobile menu. */
export const secondaryNav = [
  { to: "/testimonials/", label: "Testimonials" },
  { to: "/blogs/", label: "Journal" },
  { to: "/faq/", label: "FAQ" },
  { to: "/careers/", label: "Careers" },
];

export const legalNav = [
  { to: "/privacy/", label: "Privacy Policy" },
  { to: "/terms/", label: "Terms & Conditions" },
];

/** Builds a WhatsApp deep link with a contextual, pre-filled message. */
export function whatsappLink(context) {
  const text = context
    ? `Hello Swastam Interiors, I'd like to discuss ${context}.`
    : "Hello Swastam Interiors, I'd like to discuss an interior project.";
  return `https://wa.me/${company.whatsapp}?text=${encodeURIComponent(text)}`;
}

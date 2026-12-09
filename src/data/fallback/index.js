/**
 * The built-in website content: the permanent fallback.
 *
 * The site always renders from this object first. Content published in the
 * CMS replaces it resource by resource (see services/adapters.js). If the API
 * is down, slow, returns something invalid or the database is empty, the site
 * keeps showing exactly this.
 *
 * Image fields hold either a key from ./images.js ("project-03") or a remote
 * image object ({ url, width, height, alt }) — <Picture> accepts both.
 */
import { blogCategories, blogs } from "./blogs.js";
import { budgetRanges, careers, faqs, highlights, manufacturingStages, projectTypes, propertyTypes, testimonials, values } from "./content.js";
import { homepage } from "./homepage.js";
import { galleryCategories, images } from "./images.js";
import { privacy, terms } from "./legal.js";
import { pages } from "./pages.js";
import { collections, featured, projects } from "./projects.js";
import { processSteps, serviceGroups, services, turnkeySteps } from "./services.js";
import { company, legalNav, mainNav, secondaryNav, SITE_URL } from "./site.js";

const FOOTER_SERVICES = ["residential-interiors", "modular-kitchens", "wardrobes", "commercial-interiors", "office-interiors", "turnkey-interior-solutions"];

export const fallbackContent = {
  siteUrl: SITE_URL,
  company: {
    ...company,
    whatsappMessage: "",
    social: { instagram: company.instagram.url, instagramHandle: company.instagram.handle },
    footer: { tagline: "Rooted in Care. Built on Trust.", taglineItalic: [2, 5], copyright: "© {year} Swastam Interiors LLP. All rights reserved." },
    headerCta: { label: "Let’s Discuss Your Project", link: "/contact/" },
    logoDark: null,
    logoLight: null,
  },
  nav: {
    main: mainNav.map((l) => ({ ...l, children: [] })),
    secondary: secondaryNav,
    legal: legalNav,
    footerServices: FOOTER_SERVICES.map((slug) => ({ to: `/services/${slug}/`, label: services.find((s) => s.slug === slug).title })),
  },
  seo: {
    siteName: "Swastam Interiors",
    titleSuffix: "Swastam Interiors",
    defaultDescription: homepage.seo.description,
    defaultImage: "/images/brand/og-share.jpg",
    allowIndexing: true,
  },
  form: {
    enabled: true,
    submitLabel: "Send Enquiry",
    successMessage: "Thank you — your enquiry has reached our team. We’ll be in touch shortly to arrange a consultation.",
    fields: null, // null → the built-in field layout
    projectTypes,
    propertyTypes,
    budgetRanges,
  },
  home: homepage,
  pages,
  customPages: [],
  highlights,
  values,
  manufacturingStages,
  testimonials,
  faqs: faqs.map((f) => ({ ...f, showOnHomepage: true })),
  careers,
  serviceGroups,
  services,
  turnkeySteps,
  processSteps,
  collections,
  projects: projects.filter((p) => p.published),
  featured,
  blogCategories,
  blogs,
  gallery: {
    items: Object.values(images).map((im) => ({ id: im.key, image: im.key, category: im.category, caption: im.caption, featured: true })),
    categories: galleryCategories,
  },
  privacy,
  terms,
};

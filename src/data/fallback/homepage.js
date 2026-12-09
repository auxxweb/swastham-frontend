/**
 * Homepage text and images as built into the website (the permanent fallback).
 * The CMS homepage, once published, replaces these section by section.
 * Wording is identical to the live site.
 */
export const homepage = {
  sectionOrder: ["hero", "villa", "about", "services", "projects", "manufacturing", "process", "why", "testimonials", "gallery", "faq", "cta"],
  hero: {
    visible: true,
    heading: "Spaces That Feel Like Home.",
    italic: [3, 4],
    description: "Thoughtfully designed interiors. Precision-crafted details. Spaces made for living.",
    image: "project-13",
    video: "",
    primary: { label: "Explore Our Work", link: "/projects/" },
    secondary: { label: "Start Your Project", link: "/contact/" },
    align: "left",
  },
  villa: { visible: true }, // fixed in code; not managed in the CMS
  about: {
    visible: true,
    eyebrow: "Swastam Interiors LLP",
    heading: "Rooted in Care. Built on Trust.",
    italic: [2],
    description:
      "Swastam Interiors LLP creates elegant, functional, and timeless residential and commercial interiors — delivering quality craftsmanship through innovative design and advanced manufacturing in Kochi.",
    supporting: "From modular kitchens to turnkey offices, we keep design, production, and installation aligned so every project feels considered, honest, and built to last.",
    highlights: null, // null → company highlights
    badge: { value: "10+", label: "Years of experience" },
    images: ["project-05", "project-09"],
    button: { label: "More about Swastam", link: "/about/" },
  },
  services: {
    visible: true,
    eyebrow: "What we craft",
    heading: "Design & manufacturing that elevates everyday living",
    italic: [4, 5, 6],
    description: "From residential interiors and modular kitchens to commercial spaces and turnkey solutions — we design, manufacture, and install with care.",
    groups: null, // null → built-in service groups
  },
  projects: {
    visible: true,
    eyebrow: "Signature work",
    heading: "Spaces Crafted with Care",
    italic: [2, 3],
    description: "Living rooms, modular kitchens, bedrooms, dining areas and wardrobes — each designed around the people who use them, and built in our own facility.",
    selected: null,
    count: 5,
  },
  manufacturing: {
    visible: true,
    eyebrow: null, // null → "Our facility · <address>, Kochi"
    heading: "Precision Behind Every Finish.",
    italic: [2, 3],
    description: "Pressing, CNC cutting, edge banding, and boring — precision stages that keep quality consistent from drawing to delivery.",
    supporting: "Because our furniture is built in our own facility, design, production and installation stay aligned — fewer handoffs, clearer timelines, finishes you can trust.",
    note: "Under one roof — one team, one standard.",
    button: { label: "Inside Our Manufacturing", link: "/manufacturing/" },
  },
  process: {
    visible: true,
    eyebrow: "How we work",
    heading: "A clear path from first conversation to lasting support.",
    description: "Six stages, one accountable team — so you always know what happens next.",
    steps: null, // null → built-in process steps
  },
  why: {
    visible: true,
    eyebrow: "What sets us apart",
    heading: "Principles we bring into every home and workplace.",
    italic: [3],
    image: "project-10",
    benefits: null, // null → built-in values
  },
  testimonials: { visible: true, eyebrow: "Customer testimonials", heading: "Voices of our clients", selected: null },
  gallery: {
    visible: true,
    eyebrow: "Gallery",
    heading: "Spaces crafted with precision and care",
    italic: [3, 4, 5],
    description: "A look across our living rooms, kitchens, bedrooms, dining areas and wardrobes.",
    count: 9,
  },
  faq: {
    visible: true,
    eyebrow: "FAQ",
    heading: "Answers before you begin.",
    description: "Common questions about our interiors, manufacturing and process.",
    count: 6,
  },
  cta: {
    visible: true,
    eyebrow: "Start your project",
    heading: "Your Space. Your Vision. Our Craft.",
    italic: [4, 5],
    description: "Let’s create a space that reflects the way you live and work.",
    image: "project-14",
    primary: { label: "Get a Free Quote", link: "/contact/" },
    secondary: { label: "Talk to Our Team", link: "whatsapp" },
  },
  seo: {
    title: "Swastam Interiors | Interior Designers in Kochi, Kerala",
    description:
      "Swastam Interiors LLP — interior designers in Kochi with in-house manufacturing. Residential and commercial interiors, modular kitchens, wardrobes and turnkey design-to-installation projects.",
  },
};

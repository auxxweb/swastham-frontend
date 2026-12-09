/**
 * Project collections.
 *
 * Collection URLs match the live site (/projects/<slug>/).
 * Project names and facts (location, client, area, duration, year) are carried
 * over exactly as published on swastaminteriors.com. Nothing here is invented.
 *
 * ⚠ Before launch, confirm each entry with the Swastam team — on the old site
 *   several projects reuse the same visualisations. Set `published: false` on
 *   any project that should not appear publicly.
 *
 * To add a project, append an object to `projects` with an existing
 * `collection` slug and image keys from data/images.js.
 */

export const collections = [
  {
    slug: "living-room-interiors",
    title: "Living Room Interiors",
    short: "Living Rooms",
    cover: "project-03",
    intro: "Feature walls, TV units and display joinery for living rooms that welcome guests and everyday life.",
  },
  {
    slug: "modular-kitchens",
    title: "Modular Kitchens",
    short: "Modular Kitchens",
    cover: "project-09",
    intro: "Kitchens planned around prep, cook and clean — manufactured in our Kochi facility.",
  },
  {
    slug: "bedrooms-dining-areas",
    title: "Bedrooms & Dining Areas",
    short: "Bedrooms & Dining",
    cover: "project-11",
    intro: "Restful bedrooms and connected dining spaces designed as one home.",
  },
  {
    slug: "wardrobes-office-interiors",
    title: "Wardrobes & Office Interiors",
    short: "Wardrobes & Offices",
    cover: "project-07",
    intro: "Made-to-measure storage for homes and practical, polished workspaces.",
  },
  {
    slug: "bedroom-interiors",
    title: "Bedroom Interiors",
    short: "Bedrooms",
    cover: "project-05",
    intro: "Integrated wardrobes, window seats and calm palettes for better rest.",
  },
  {
    slug: "dining-spaces",
    title: "Dining Spaces",
    short: "Dining Areas",
    cover: "project-15",
    intro: "Dining areas that connect kitchen and living room with a sense of occasion.",
  },
];

export const projects = [
  { slug: "panampilly-family-living", collection: "living-room-interiors", title: "Panampilly Family Living", location: "Panampilly Nagar, Kochi", client: "Ananya Menon", area: "480 sq.ft", duration: "6 weeks", year: "2024", images: ["project-03", "project-04", "project-12"] },
  { slug: "marine-drive-apartment-lounge", collection: "living-room-interiors", title: "Marine Drive Apartment Lounge", location: "Marine Drive, Kochi", client: "Rahul Krishnan", area: "320 sq.ft", duration: "4 weeks", year: "2025", images: ["project-04", "project-01"] },
  { slug: "vyttila-villa-hall", collection: "living-room-interiors", title: "Vyttila Villa Hall", location: "Vyttila, Kochi", client: "Priya Nair", area: "720 sq.ft", duration: "8 weeks", year: "2023", images: ["project-12", "project-03", "project-14"] },
  { slug: "kakkanad-parallel-kitchen", collection: "modular-kitchens", title: "Kakkanad Parallel Kitchen", location: "Kakkanad, Kochi", client: "Meera Joseph", area: "110 sq.ft", duration: "5 weeks", year: "2024", images: ["project-09", "project-08", "project-07"] },
  { slug: "edappally-l-shaped-kitchen", collection: "modular-kitchens", title: "Edappally L-Shaped Kitchen", location: "Edappally, Kochi", client: "Vivek Thomas", area: "145 sq.ft", duration: "6 weeks", year: "2025", images: ["project-08", "project-09", "project-06"] },
  { slug: "fort-kochi-suite-dining", collection: "bedrooms-dining-areas", title: "Fort Kochi Suite & Dining", location: "Fort Kochi", client: "Arjun R.", area: "540 sq.ft", duration: "7 weeks", year: "2024", images: ["project-11", "project-05", "project-15"] },
  { slug: "aluva-twin-bedroom-set", collection: "bedrooms-dining-areas", title: "Aluva Twin Bedroom Set", location: "Aluva, Kochi", client: "Nikhil S.", area: "380 sq.ft", duration: "5 weeks", year: "2023", images: ["project-05", "project-14", "project-11"] },
  { slug: "palarivattom-walk-in-wardrobe", collection: "wardrobes-office-interiors", title: "Palarivattom Walk-in Wardrobe", location: "Palarivattom, Kochi", client: "Megna Philip", area: "90 sq.ft", duration: "3 weeks", year: "2025", images: ["project-07", "project-06", "project-12"] },
  { slug: "infopark-workstation-floor", collection: "wardrobes-office-interiors", title: "Infopark Workstation Floor", location: "Infopark, Kochi", client: "Nova Tech Pvt Ltd", area: "1,800 sq.ft", duration: "10 weeks", year: "2024", images: ["project-13", "project-11", "project-12"] },
  { slug: "thrikkakara-master-bedroom", collection: "bedroom-interiors", title: "Thrikkakara Master Bedroom", location: "Thrikkakara, Kochi", client: "Sneha & Ajay", area: "260 sq.ft", duration: "5 weeks", year: "2024", images: ["project-05", "project-14", "project-04"] },
  { slug: "kadavanthra-kids-bedroom", collection: "bedroom-interiors", title: "Kadavanthra Kids Bedroom", location: "Kadavanthra, Kochi", client: "The George Family", area: "180 sq.ft", duration: "4 weeks", year: "2025", images: ["project-14", "project-05", "project-01"] },
  { slug: "kaloor-formal-dining", collection: "dining-spaces", title: "Kaloor Formal Dining", location: "Kaloor, Kochi", client: "Joseph Family", area: "210 sq.ft", duration: "4 weeks", year: "2024", images: ["project-15", "project-01", "project-03"] },
  { slug: "ernakulam-compact-dining-nook", collection: "dining-spaces", title: "Ernakulam Compact Dining Nook", location: "Ernakulam, Kochi", client: "Lakshmi R.", area: "95 sq.ft", duration: "3 weeks", year: "2023", images: ["project-01", "project-15", "project-12"] },
].map((p) => ({ published: true, ...p }));

export const publishedProjects = projects.filter((p) => p.published);

export function getCollection(slug) {
  return collections.find((c) => c.slug === slug);
}

export function projectsIn(slug) {
  return publishedProjects.filter((p) => p.collection === slug);
}

/** Curated editorial selection for the homepage showcase. */
export const featured = [
  { collection: "living-room-interiors", image: "project-13", label: "Living" },
  { collection: "modular-kitchens", image: "project-10", label: "Kitchen" },
  { collection: "bedroom-interiors", image: "project-14", label: "Bedroom" },
  { collection: "dining-spaces", image: "project-15", label: "Dining" },
  { collection: "wardrobes-office-interiors", image: "project-07", label: "Wardrobe" },
];

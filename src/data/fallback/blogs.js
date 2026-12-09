/**
 * Journal articles — titles, slugs, excerpts and body text are carried over
 * verbatim from swastaminteriors.com/blogs/. The live posts show no dates, so
 * none are published here. Categories are an editorial grouping for navigation.
 */
export const blogCategories = ["All", "Homes", "Kitchens & Storage", "Craft", "Guides"];

export const blogs = [
  {
    slug: "designing-spaces-that-feel-like-home",
    title: "Designing Spaces That Feel Like Home",
    category: "Homes",
    image: "project-03",
    excerpt: "Thoughtful layouts and warm materials that bring comfort into everyday living.",
    body: [
      "A home should feel calm the moment you walk in. At Swastam Interiors, we begin with how you live — morning routines, family gatherings, quiet corners — and shape layouts that support those moments.",
      "Warm materials, balanced lighting, and practical storage turn beautiful rooms into spaces you actually use every day.",
    ],
    related: ["/services/residential-interiors/", "/projects/living-room-interiors/"],
    featured: true,
  },
  {
    slug: "why-in-house-manufacturing-matters",
    title: "Why In-House Manufacturing Matters",
    category: "Craft",
    image: "project-10",
    excerpt: "Precision, timelines, and finish quality improve when craft stays under one roof.",
    body: [
      "When design and manufacturing happen together, fewer details get lost in translation. Our Kochi facility uses CNC, edge banding, and careful quality checks so every cabinet and panel matches the approved plan.",
      "That control means clearer timelines and finishes you can trust.",
    ],
    related: ["/manufacturing/"],
  },
  {
    slug: "modular-kitchens-built-for-real-life",
    title: "Modular Kitchens Built for Real Life",
    category: "Kitchens & Storage",
    image: "project-09",
    excerpt: "Practical storage, clean lines, and durable materials for Kochi homes.",
    body: [
      "A kitchen works hardest in the home. We design modular layouts around workflow — prep, cook, clean — with storage that keeps counters clear and materials that stand up to daily use in Kerala’s climate.",
    ],
    related: ["/services/modular-kitchens/", "/projects/modular-kitchens/"],
  },
  {
    slug: "wardrobe-solutions-for-small-and-large-homes",
    title: "Wardrobe Solutions for Small and Large Homes",
    category: "Kitchens & Storage",
    image: "project-07",
    excerpt: "Custom storage that looks seamless and works harder for your clothes and essentials.",
    body: [
      "From slim sliding wardrobes to walk-in storage, we tailor internal layouts — hanging, shelves, drawers — so every inch earns its place without crowding the room.",
    ],
    related: ["/services/wardrobes/"],
  },
  {
    slug: "living-rooms-that-balance-comfort-and-style",
    title: "Living Rooms That Balance Comfort and Style",
    category: "Homes",
    image: "project-13",
    excerpt: "Elegant seating zones, TV units, and finishes that welcome guests and daily life.",
    body: [
      "Living rooms should photograph well and live well. We combine soft seating flow, media units, and durable finishes so the space feels inviting for both quiet evenings and celebrations.",
    ],
    related: ["/services/living-room-interiors/", "/projects/living-room-interiors/"],
  },
  {
    slug: "bedroom-interiors-for-restful-nights",
    title: "Bedroom Interiors for Restful Nights",
    category: "Homes",
    image: "project-05",
    excerpt: "Calm palettes, smart storage, and lighting that support better sleep.",
    body: [
      "Bedrooms deserve quiet clarity. Soft tones, clutter-free surfaces, and wardrobe integration help the room feel restful — with lighting layers for wind-down and morning routines.",
    ],
    related: ["/services/bedroom-interiors/", "/projects/bedroom-interiors/"],
  },
  {
    slug: "office-interiors-that-boost-productivity",
    title: "Office Interiors That Boost Productivity",
    category: "Guides",
    image: "project-08",
    excerpt: "Workstations, meeting zones, and finishes that look professional and function daily.",
    body: [
      "Commercial spaces need durability and clarity. We design offices and workstations with efficient layouts, durable surfaces, and a polished look that supports focus and client meetings.",
    ],
    related: ["/services/office-interiors/"],
  },
  {
    slug: "choosing-materials-for-kerala-homes",
    title: "Choosing Materials for Kerala Homes",
    category: "Craft",
    image: "project-12",
    excerpt: "Finishes and hardware that handle humidity while staying beautiful for years.",
    body: [
      "Humidity and coastal air matter. We recommend laminates, seals, and hardware suited to local conditions so kitchens and wardrobes stay stable, easy to clean, and long-lasting.",
    ],
    related: ["/manufacturing/"],
  },
  {
    slug: "the-turnkey-advantage-explained",
    title: "The Turnkey Advantage, Explained",
    category: "Guides",
    image: "project-01",
    excerpt: "One team for design, manufacturing, and installation — less stress, clearer accountability.",
    body: [
      "Turnkey means fewer handoffs. When Swastam owns design through installation, you get aligned decisions, coordinated schedules, and a single point of accountability from first sketch to final handover.",
    ],
    related: ["/services/turnkey-interior-solutions/"],
  },
  {
    slug: "how-to-prepare-for-your-interior-consultation",
    title: "How to Prepare for Your Interior Consultation",
    category: "Guides",
    image: "project-15",
    excerpt: "Simple steps that help us design faster and closer to what you want.",
    body: [
      "Bring floor plans if you have them, photos of the space, and a sense of budget and must-haves. Note how each room is used today — and what frustrates you. That clarity helps us propose solutions that fit real life.",
    ],
    related: ["/contact/"],
  },
];

export function getBlog(slug) {
  return blogs.find((b) => b.slug === slug);
}

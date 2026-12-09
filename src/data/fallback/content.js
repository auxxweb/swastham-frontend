/**
 * Brand content preserved from the live site (swastaminteriors.com).
 * Testimonials and FAQ answers are verbatim — do not edit their wording
 * without the client's approval.
 */

export const highlights = [
  "Over a decade of industry experience",
  "Customer-first approach",
  "Innovative designs",
  "Quality craftsmanship",
  "Advanced in-house manufacturing",
];

/** "Why Choose Us" — verbatim from /about/. */
export const values = [
  { n: "01", title: "Quality Craftsmanship", text: "Details, joins, and finishes built to last daily use." },
  { n: "02", title: "Trust & Transparency", text: "Clear communication from estimate through handover." },
  { n: "03", title: "Customer-Centric", text: "Designs shaped around how you actually live and work." },
  { n: "04", title: "On-Time Delivery", text: "Coordinated manufacturing and install schedules you can plan around." },
  { n: "05", title: "Long-Term Relationships", text: "Support after installation — not just a one-time handoff." },
  { n: "06", title: "In-House Manufacturing", text: "Pressing, CNC, edge banding, and boring under one roof." },
];

/**
 * Manufacturing stages. `short` is verbatim from the live site; `detail`
 * explains the purpose of each stage in general terms (no machine specs).
 * `photo` is null until real facility photography is supplied — the UI shows
 * an illustrated diagram in its place. Add a key from data/images.js to use a photo.
 */
export const manufacturingStages = [
  {
    n: "01",
    id: "pressing",
    title: "Pressing",
    short: "Stable laminates and surfaces bonded for lasting flatness and finish.",
    detail:
      "Decorative laminates and surfaces are bonded to the core board under even pressure. A well-pressed panel stays flat, resists lifting at the surface and gives every shutter the same consistent finish.",
    photo: null,
  },
  {
    n: "02",
    id: "cnc",
    title: "CNC Cutting",
    short: "Accurate panel profiles cut to plan for clean joins and fit.",
    detail:
      "Panels are cut by computer-controlled machinery directly from the approved drawings. Repeatable, accurate cuts mean joints close cleanly and units fit the measured space as designed.",
    photo: null,
  },
  {
    n: "03",
    id: "edge",
    title: "Edge Banding",
    short: "Sealed edges that look refined and stand up to everyday wear.",
    detail:
      "Every exposed edge is sealed with a matching band. Sealing protects the board core from moisture — important in Kerala's humidity — and gives cabinets a crisp, finished line.",
    photo: null,
  },
  {
    n: "04",
    id: "boring",
    title: "Boring",
    short: "Precise hardware holes so hinges, slides, and fittings align perfectly.",
    detail:
      "Holes for hinges, drawer slides, shelf supports and connectors are drilled to position. Precise boring is what lets doors hang evenly and drawers glide when the unit is assembled on site.",
    photo: null,
  },
];

/** Verbatim testimonials from /testimonials/ — names and roles exactly as published. */
export const testimonials = [
  {
    quote:
      "Swastam transformed our apartment into a warm, functional home. The team listened carefully and delivered quality we can feel every day. From the first consultation to the final handover, every detail was handled with care.",
    name: "Ananya Menon",
    role: "Homeowner, Kochi",
  },
  {
    quote:
      "Our office interiors were completed on time with excellent finish. Professional, transparent, and truly rooted in care. The workspace now feels premium and productive for our entire team.",
    name: "Rahul Krishnan",
    role: "Business Owner",
  },
  {
    quote:
      "From modular kitchen to wardrobes, every detail was thoughtfully crafted. We recommend Swastam without hesitation. Their in-house manufacturing gave us confidence in both quality and timelines.",
    name: "Priya Nair",
    role: "Villa Project",
  },
  {
    quote:
      "Turnkey delivery made the process stress-free. Design, manufacturing, and installation were seamless end to end. Clients walking into our showroom always notice the finishes first.",
    name: "Vivek Thomas",
    role: "Showroom Client",
  },
  {
    quote:
      "Beautiful spaces, honest communication, and lasting quality. Swastam lived up to their promise — built on trust. Our living areas feel elegant yet practical for everyday family life.",
    name: "Meera Joseph",
    role: "Residential Client",
  },
  {
    quote:
      "In-house manufacturing made a clear difference in precision and timelines. Outstanding craftsmanship throughout. We appreciated the clear updates and the care taken with every material choice.",
    name: "Arjun R.",
    role: "Commercial Fit-out",
  },
];

/** Verbatim FAQ from /faq/. */
export const faqs = [
  {
    q: "What services does Swastam Interiors offer?",
    a: "We provide residential and commercial interiors, modular kitchens, custom wardrobes, living and bedroom interiors, office fit-outs, and complete turnkey design–manufacture–install solutions.",
  },
  {
    q: "Do you manufacture in-house?",
    a: "Yes. Our advanced in-house facility in Kochi handles pressing, CNC cutting, edge banding, and boring so every piece meets consistent quality standards.",
  },
  {
    q: "Where are you located?",
    a: "Edayar Industrial Area, Kochi – 683110. We serve homes and businesses across Kochi and surrounding regions.",
  },
  {
    q: "Do you offer turnkey interior solutions?",
    a: "Yes. From concept design and material selection to manufacturing and on-site installation, we manage the full journey under one roof.",
  },
  {
    q: "How long does a typical residential project take?",
    a: "Timelines vary by scope. A modular kitchen or wardrobe set often takes a few weeks after design approval, while full-home interiors may take longer. We share a clear schedule before work begins.",
  },
  {
    q: "Can you work within my budget?",
    a: "Absolutely. We discuss priorities early, suggest practical material options, and design solutions that balance aesthetics, durability, and your investment.",
  },
  {
    q: "Do you handle commercial and office interiors?",
    a: "Yes. We design and deliver offices, showrooms, retail spaces, and workstations with the same precision manufacturing used for homes.",
  },
  {
    q: "What materials and finishes do you use?",
    a: "We work with quality laminates, veneers, hardware, and finishes suited to Kerala’s climate — chosen for longevity, ease of maintenance, and visual appeal.",
  },
  {
    q: "How do I start a project with Swastam?",
    a: "Contact us via the website form, phone, or WhatsApp. We’ll schedule a consultation, understand your space and needs, and share a design direction with next steps.",
  },
  {
    q: "Do you provide after-installation support?",
    a: "Yes. We stand by our workmanship and are available for post-installation guidance and support so your interiors continue to perform as intended.",
  },
];

/** Open roles from /careers/ (the live site lists title and location only). */
export const careers = [
  { title: "Interior Designer", location: "Kochi", team: "Design" },
  { title: "CNC Operator", location: "Kochi", team: "Manufacturing" },
  { title: "Accountant", location: "Kochi", team: "Operations" },
  { title: "Site Supervisor", location: "Kochi", team: "Installation" },
  { title: "Marketing Manager", location: "Kochi", team: "Operations" },
];

export const projectTypes = [
  "Full Home Interiors",
  "Modular Kitchen",
  "Bedroom",
  "Wardrobe",
  "Living Room",
  "Commercial Interiors",
  "Office",
  "Turnkey Project",
  "Other",
];

export const propertyTypes = ["Apartment", "Villa / Independent house", "Office", "Showroom / Retail", "Other"];

export const budgetRanges = ["Under ₹5 lakh", "₹5 – 10 lakh", "₹10 – 20 lakh", "₹20 – 40 lakh", "Above ₹40 lakh", "Not sure yet"];

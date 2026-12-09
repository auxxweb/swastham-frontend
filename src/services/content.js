/**
 * Merges CMS overrides onto the fallback and adds lookup helpers. Pure (no
 * React), so it runs identically during prerender, hydration and tests.
 */
const ORDER = ["settings", "navigation", "seo", "forms", "homepage", "pages", "services", "project-collections", "projects", "manufacturing", "gallery", "blogs", "testimonials", "faqs"];

export function mergeContent(fallback, overrides = {}) {
  const c = { ...fallback };
  for (const k of ORDER) if (overrides && overrides[k]) Object.assign(c, overrides[k]);
  // Projects only show inside a collection that exists on the website.
  const slugs = new Set(c.collections.map((x) => x.slug));
  c.projects = c.projects.filter((p) => slugs.has(p.collection));
  return withHelpers(c);
}

function withHelpers(c) {
  const whatsappLink = (context) => {
    const text = context ? `Hello ${c.company.name}, I'd like to discuss ${context}.` : c.company.whatsappMessage || `Hello ${c.company.name}, I'd like to discuss an interior project.`;
    return `https://wa.me/${c.company.whatsapp}?text=${encodeURIComponent(text)}`;
  };
  const getCollection = (slug) => c.collections.find((x) => x.slug === slug);
  const projectsIn = (slug) => c.projects.filter((p) => p.collection === slug);
  const getProject = (slug) => c.projects.find((p) => p.slug === slug);
  const getService = (slug) => c.services.find((s) => s.slug === slug);
  const getBlog = (slug) => c.blogs.find((b) => b.slug === slug);
  const getPage = (key) => c.pages[key] || { hero: {}, seo: {} };
  const getCustomPage = (slug) => c.customPages.find((p) => p.slug === slug);

  /** Homepage "Projects" showcase: chosen collections, else the built-in selection. */
  function featuredCollections() {
    const h = c.home.projects || {};
    const count = h.count || 5;
    if (h.selected?.length) {
      const chosen = h.selected.map((id) => c.collections.find((x) => x.id === id)).filter(Boolean);
      if (chosen.length) return chosen.slice(0, count).map((x) => ({ collection: x.slug, image: x.cover, label: x.short }));
    }
    const builtIn = c.featured.filter((f) => getCollection(f.collection));
    if (builtIn.length && c.collections.every((x) => !x.id)) return builtIn.slice(0, count);
    return c.collections.slice(0, count).map((x) => ({ collection: x.slug, image: x.cover, label: x.short }));
  }

  function homeTestimonials() {
    const sel = c.home.testimonials?.selected;
    if (sel?.length) {
      const chosen = sel.map((id) => c.testimonials.find((t) => t.id === id)).filter(Boolean);
      if (chosen.length) return chosen;
    }
    return c.testimonials;
  }

  /** Props for <Button>/<LineLink>: internal route, external URL or "whatsapp". */
  const linkProps = (l) => {
    if (!l || l === "whatsapp") return { href: whatsappLink() };
    return l.startsWith("/") && !l.startsWith("//") ? { to: l } : { href: l };
  };

  return { ...c, whatsappLink, linkProps, getCollection, projectsIn, getProject, getService, getBlog, getPage, getCustomPage, featuredCollections, homeTestimonials };
}

/** Replaces {year} in footer text. */
export const withYear = (s) => String(s || "").replace(/\{year\}/g, String(new Date().getFullYear()));

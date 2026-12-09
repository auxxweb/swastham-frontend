/**
 * Adapters: published CMS data (API shape) → the shape the website renders
 * (the same shape as data/fallback). Every adapter is defensive:
 *   • returns null when the data is unusable → that resource keeps its fallback
 *   • drops individual invalid items instead of failing the whole list
 *   • missing optional values fall back to the built-in value for that field
 */
import { imageInfo } from "../lib/images.js";

const str = (v) => (typeof v === "string" ? v.trim() : "");
const arr = (v) => (Array.isArray(v) ? v : []);
const obj = (v) => (v && typeof v === "object" && !Array.isArray(v) ? v : null);
const or = (v, d) => (str(v) ? str(v) : d);
/** Image refs: keeps valid ones, else the fallback. */
const image = (v, d = null) => (v && imageInfo(normImage(v)) ? normImage(v) : d);
function normImage(v) {
  if (!v) return null;
  if (typeof v === "string") return v;
  if (v.local && !v.url) return v.alt ? { local: v.local, alt: v.alt } : v.local;
  return v;
}
const images = (v) => arr(v).map((x) => image(x)).filter(Boolean);
const link = (v) => {
  const s = str(v);
  return /^(\/(?!\/)|#|https?:\/\/|mailto:|tel:)/i.test(s) ? s : "";
};
const button = (b, d) => {
  const o = obj(b);
  if (!o) return d;
  const label = str(o.label);
  const to = link(o.link) || (o.link === "whatsapp" ? "whatsapp" : "");
  return label && to ? { label, link: to } : d;
};
/** "4,5" (1-based word positions) → [3, 4] */
const italicFrom = (v) =>
  str(v)
    .split(",")
    .map((x) => Number.parseInt(x, 10) - 1)
    .filter((n) => Number.isInteger(n) && n >= 0 && n < 40);
/** Keeps the built-in italic words while the heading is unchanged. */
const italicFor = (heading, d, cmsItalic) => (cmsItalic && italicFrom(cmsItalic).length ? italicFrom(cmsItalic) : heading === d?.heading ? d?.italic || [] : []);
const seo = (s) => {
  const o = obj(s) || {};
  return { title: str(o.title), description: str(o.description), image: image(o.image), noindex: Boolean(o.noindex), canonical: str(o.canonical) };
};
const blocks = (v) => arr(v).filter((b) => obj(b) && typeof b.type === "string");

// ── Singletons ─────────────────────────────────────────────────────────────────
export function adaptSettings(d, fb) {
  const o = obj(d);
  if (!o) return null;
  const c = obj(o.company) || {};
  const ct = obj(o.contact) || {};
  const ad = obj(o.address) || {};
  const so = obj(o.social) || {};
  const ft = obj(o.footer) || {};
  const phones = arr(ct.phones)
    .map((p) => ({ display: str(p?.display), tel: str(p?.tel).replace(/[^\d+]/g, "") }))
    .filter((p) => p.display && p.tel);
  const company = {
    ...fb.company,
    name: or(c.name, fb.company.name),
    legalName: or(c.legalName, fb.company.legalName),
    tagline: or(c.tagline, fb.company.tagline),
    shortIntro: or(c.shortIntro, fb.company.shortIntro),
    vision: or(c.vision, fb.company.vision),
    mission: or(c.mission, fb.company.mission),
    logoDark: image(c.logoDark),
    logoLight: image(c.logoLight),
    phones: phones.length ? phones : fb.company.phones,
    whatsapp: or(ct.whatsapp, fb.company.whatsapp).replace(/\D/g, "") || fb.company.whatsapp,
    whatsappMessage: str(ct.whatsappMessage),
    email: or(ct.email, fb.company.email),
    hours: str(ct.hours),
    address: {
      ...fb.company.address,
      line: or(ad.line, fb.company.address.line),
      city: or(ad.city, fb.company.address.city),
      region: or(ad.region, fb.company.address.region),
      postalCode: or(ad.postalCode, fb.company.address.postalCode),
      full: or(ad.full, fb.company.address.full),
    },
    mapsLink: or(ad.mapsLink, fb.company.mapsLink),
    mapsEmbed: /^https:\/\/(www\.)?(google\.[a-z.]+|maps\.google\.[a-z.]+)\//.test(str(ad.mapsEmbed)) ? str(ad.mapsEmbed) : fb.company.mapsEmbed,
    instagram: { url: or(so.instagram, fb.company.instagram.url), handle: or(so.instagramHandle, fb.company.instagram.handle) },
    social: { instagram: or(so.instagram, fb.company.instagram.url), facebook: str(so.facebook), youtube: str(so.youtube), linkedin: str(so.linkedin) },
    brochure: or(ft.brochure, fb.company.brochure),
    footer: {
      tagline: or(ft.tagline, fb.company.footer.tagline),
      taglineItalic: str(ft.tagline) && str(ft.tagline) !== fb.company.footer.tagline ? [] : fb.company.footer.taglineItalic,
      text: str(ft.text),
      copyright: or(ft.copyright, fb.company.footer.copyright),
    },
    headerCta: button(obj(o.buttons)?.headerCta, fb.company.headerCta),
  };
  return { company };
}

export function adaptNavigation(d, fb) {
  const o = obj(d);
  if (!o) return null;
  const items = (list) =>
    arr(list)
      .filter((l) => l && l.visible !== false && str(l.label) && link(l.link))
      .map((l) => ({ to: link(l.link), label: str(l.label), children: items(l.children) }));
  const main = items(o.header);
  if (!main.length) return null; // never show a site with an empty menu
  return {
    nav: {
      main,
      secondary: items(o.secondary),
      footerServices: arr(o.footerServices).length ? items(o.footerServices) : fb.nav.footerServices,
      legal: arr(o.legal).length ? items(o.legal) : fb.nav.legal,
    },
  };
}

export function adaptSeo(d, fb) {
  const o = obj(d);
  if (!o) return null;
  return {
    seo: {
      siteName: or(o.siteName, fb.seo.siteName),
      titleSuffix: or(o.titleSuffix, fb.seo.titleSuffix),
      defaultDescription: or(o.defaultDescription, fb.seo.defaultDescription),
      defaultImage: image(o.defaultImage) || fb.seo.defaultImage,
      allowIndexing: o.allowIndexing !== false,
      home: seo(o.home),
    },
  };
}

export function adaptForms(d, fb) {
  const q = obj(obj(d)?.inquiry);
  if (!q) return null;
  const fields = arr(q.fields)
    .filter((x) => x && str(x.key))
    .map((x) => ({ key: str(x.key), label: str(x.label), placeholder: str(x.placeholder), visible: x.visible !== false, required: Boolean(x.required) }));
  const tags = (v, d2) => (arr(v).filter((s) => str(s)).length ? arr(v).filter((s) => str(s)) : d2);
  return {
    form: {
      enabled: q.enabled !== false,
      title: str(q.title),
      submitLabel: or(q.submitLabel, fb.form.submitLabel),
      successMessage: or(q.successMessage, fb.form.successMessage),
      fields: fields.length ? fields : null,
      projectTypes: tags(q.projectTypes, fb.form.projectTypes),
      propertyTypes: tags(q.propertyTypes, fb.form.propertyTypes),
      budgetRanges: tags(q.budgetRanges, fb.form.budgetRanges),
    },
  };
}

export function adaptHomepage(d, fb) {
  const o = obj(d);
  if (!o) return null;
  const H = fb.home;
  const sec = (key, map) => {
    const s = obj(o[key]);
    if (!s) return H[key];
    const base = { ...H[key], visible: s.visible !== false };
    const heading = or(s.heading, H[key].heading);
    return { ...base, ...(H[key].heading !== undefined ? { heading, italic: italicFor(heading, H[key], s.italicWords) } : {}), ...map(s, H[key]) };
  };
  const common = (s, h) => ({ eyebrow: or(s.eyebrow, h.eyebrow), description: or(s.description, h.description) });
  // The villa journey is fixed in code (not managed in the CMS): it always follows the main banner.
  const movable = H.sectionOrder.filter((k) => k !== "villa");
  const order = arr(o.sectionOrder).filter((k) => movable.includes(k));
  const cmsOrder = order.length ? [...order, ...movable.filter((k) => !order.includes(k))] : movable;
  const sectionOrder = [...cmsOrder];
  sectionOrder.splice(sectionOrder.indexOf("hero") + 1, 0, "villa");
  const home = {
    sectionOrder,
    hero: sec("hero", (s, h) => ({
      description: or(s.description, h.description),
      image: image(s.image, h.image),
      video: /^https:\/\//.test(str(s.video)) ? str(s.video) : "",
      primary: button(s.primary, h.primary),
      secondary: button(s.secondary, h.secondary),
      align: s.align === "center" ? "center" : "left",
    })),
    villa: H.villa, // built-in only; any villa data in the CMS is ignored
    about: sec("about", (s, h) => {
      const hl = arr(s.highlights).map((x) => str(x?.text)).filter(Boolean);
      const imgs = images(s.images);
      const badge = obj(s.badge);
      return {
        ...common(s, h),
        supporting: or(s.supporting, h.supporting),
        highlights: hl.length ? hl : h.highlights,
        badge: badge && (str(badge.value) || str(badge.label)) ? { value: str(badge.value), label: str(badge.label) } : h.badge,
        images: imgs.length ? [imgs[0], imgs[1] || h.images[1]] : h.images,
        button: button(s.button, h.button),
      };
    }),
    services: sec("services", (s, h) => {
      const groups = arr(s.groups)
        .filter((g) => str(g?.title))
        .map((g, i) => ({ id: g._key || `g${i}`, eyebrow: str(g.eyebrow), title: str(g.title), intro: str(g.intro), image: image(g.image, "project-03"), items: arr(g.items).map(str).filter(Boolean), link: link(g.link) || "/services/" }));
      return { ...common(s, h), groups: groups.length ? groups : h.groups };
    }),
    projects: sec("projects", (s, h) => ({ ...common(s, h), selected: arr(s.selected).length ? arr(s.selected).map(String) : null, count: Number(s.count) > 0 ? Math.min(12, Number(s.count)) : h.count })),
    manufacturing: sec("manufacturing", (s, h) => ({ ...common(s, h), supporting: or(s.supporting, h.supporting), note: or(s.note, h.note), button: button(s.button, h.button) })),
    process: sec("process", (s, h) => {
      const steps = arr(s.steps)
        .filter((x) => str(x?.title))
        .map((x, i) => ({ n: String(i + 1).padStart(2, "0"), title: str(x.title), text: str(x.text) }));
      return { ...common(s, h), steps: steps.length ? steps : h.steps };
    }),
    why: sec("why", (s, h) => {
      const b = arr(s.benefits)
        .filter((x) => str(x?.title))
        .map((x, i) => ({ n: String(i + 1).padStart(2, "0"), title: str(x.title), text: str(x.text) }));
      return { eyebrow: or(s.eyebrow, h.eyebrow), image: image(s.image, h.image), benefits: b.length ? b : h.benefits };
    }),
    testimonials: sec("testimonials", (s, h) => ({ eyebrow: or(s.eyebrow, h.eyebrow), selected: arr(s.selected).length ? arr(s.selected).map(String) : null })),
    gallery: sec("gallery", (s, h) => ({ ...common(s, h), count: Number(s.count) >= 3 ? Math.min(24, Number(s.count)) : h.count })),
    faq: sec("faq", (s, h) => ({ ...common(s, h), count: Number(s.count) > 0 ? Math.min(12, Number(s.count)) : h.count })),
    cta: sec("cta", (s, h) => ({ ...common(s, h), image: image(s.image, h.image), primary: button(s.primary, h.primary), secondary: button(s.secondary, h.secondary) })),
    seo: H.seo,
  };
  return { home };
}

// ── Collections ─────────────────────────────────────────────────────────────────
export function adaptServices(list) {
  if (!Array.isArray(list)) return null;
  const services = list
    .filter((s) => str(s?.slug) && str(s.title) && image(s.image))
    .map((s) => {
      const sx = seo(s.seo);
      return {
        id: s.id,
        slug: s.slug,
        title: str(s.title),
        group: str(s.group) || "Homes",
        image: image(s.image),
        gallery: images(s.gallery),
        summary: str(s.summary),
        seoTitle: sx.title || `${str(s.title)} in Kochi | Swastam Interiors`,
        seoDescription: sx.description || str(s.summary),
        seo: sx,
        body: [],
        blocks: blocks(s.body),
        includes: arr(s.includes).map((x) => str(x?.text)).filter(Boolean),
        benefits: arr(s.benefits).filter((x) => str(x?.title)).map((x) => ({ title: str(x.title), text: str(x.text) })),
        featured: Boolean(s.featured),
        showOnHomepage: Boolean(s.showOnHomepage),
      };
    });
  return { services };
}

export function adaptCollections(list) {
  if (!Array.isArray(list)) return null;
  const collections = list
    .filter((c) => str(c?.slug) && str(c.title) && image(c.cover))
    .map((c) => ({ id: c.id, slug: c.slug, title: str(c.title), short: str(c.short) || str(c.title), cover: image(c.cover), intro: str(c.intro), seo: seo(c.seo) }));
  return { collections };
}

export function adaptProjects(list) {
  if (!Array.isArray(list)) return null;
  const projects = list
    .filter((p) => str(p?.slug) && str(p.title) && str(p.collectionSlug) && image(p.cover))
    .map((p) => ({
      id: p.id,
      slug: p.slug,
      collection: p.collectionSlug,
      title: str(p.title),
      category: str(p.category),
      location: str(p.location),
      propertyType: str(p.propertyType),
      client: str(p.client),
      area: str(p.area),
      duration: str(p.duration),
      year: str(p.year),
      completionDate: str(p.completionDate),
      summary: str(p.summary),
      blocks: blocks(p.description),
      images: [image(p.cover), ...images(p.gallery)],
      beforeAfter: arr(p.beforeAfter)
        .filter((x) => image(x?.before) && image(x?.after))
        .map((x) => ({ before: image(x.before), after: image(x.after), caption: str(x.caption) })),
      featured: Boolean(p.featured),
      showOnHomepage: Boolean(p.showOnHomepage),
      seo: seo(p.seo),
      published: true,
    }));
  return { projects };
}

export function adaptManufacturing(list) {
  if (!Array.isArray(list)) return null;
  const manufacturingStages = list
    .filter((s) => str(s?.title))
    .map((s, i) => ({ n: String(i + 1).padStart(2, "0"), id: str(s.diagram) || "none", title: str(s.title), short: str(s.short), detail: str(s.detail), photo: image(s.image), gallery: images(s.gallery) }));
  return { manufacturingStages };
}

export function adaptGallery(images_, categories) {
  if (!Array.isArray(images_)) return null;
  const cats = arr(categories).filter((c) => str(c?.slug) && str(c.name));
  const items = images_
    .filter((g) => image(g?.image) && str(g.categorySlug))
    .map((g) => ({ id: g.id, image: image(g.image), category: g.categorySlug, caption: str(g.caption) || imageInfo(image(g.image))?.alt || "", featured: Boolean(g.featured) }));
  return { gallery: { items, categories: [{ id: "all", label: "All" }, ...cats.map((c) => ({ id: c.slug, label: str(c.name) }))] } };
}

export function adaptBlogs(posts, categories) {
  if (!Array.isArray(posts)) return null;
  const blogs = posts
    .filter((b) => str(b?.slug) && str(b.title) && image(b.image))
    .map((b) => ({
      id: b.id,
      slug: b.slug,
      title: str(b.title),
      category: str(b.categoryName) || "Journal",
      image: image(b.image),
      excerpt: str(b.excerpt),
      body: [],
      blocks: blocks(b.content),
      author: str(b.author),
      publishDate: str(b.publishDate),
      tags: arr(b.tags).map(str).filter(Boolean),
      related: arr(b.related)
        .filter((r) => str(r?.label) && link(r.link))
        .map((r) => ({ label: str(r.label), to: link(r.link) })),
      featured: Boolean(b.featured),
      seo: seo(b.seo),
    }));
  const names = arr(categories).map((c) => str(c?.name)).filter(Boolean);
  return { blogs, blogCategories: ["All", ...names.filter((n) => blogs.some((b) => b.category === n))] };
}

export function adaptTestimonials(list) {
  if (!Array.isArray(list)) return null;
  const testimonials = list.filter((t) => str(t?.name) && str(t.text)).map((t) => ({ id: t.id, quote: str(t.text), name: str(t.name), role: str(t.role), projectType: str(t.projectType), photo: image(t.photo) }));
  return { testimonials };
}

export function adaptFaqs(list) {
  if (!Array.isArray(list)) return null;
  return { faqs: list.filter((f) => str(f?.question) && str(f.answer)).map((f) => ({ id: f.id, q: str(f.question), a: str(f.answer), showOnHomepage: f.showOnHomepage !== false })) };
}

/** Built-in pages override their fallback heading/SEO; custom pages become routes. */
export function adaptPages(list, fb) {
  if (!Array.isArray(list)) return null;
  const pages = { ...fb.pages };
  const customPages = [];
  let careers = null;
  let about = null;
  for (const p of list) {
    if (!obj(p) || !str(p.title)) continue;
    const hero = obj(p.hero) || {};
    if (p.system && str(p.key)) {
      const base = fb.pages[p.key] || { hero: {}, seo: {} };
      const heading = or(hero.heading, base.hero.heading);
      const sx = seo(p.seo);
      pages[p.key] = {
        ...base,
        hero: { ...base.hero, eyebrow: or(hero.eyebrow, base.hero.eyebrow), heading, italic: heading === base.hero.heading ? base.hero.italic : [], intro: or(hero.intro, base.hero.intro), image: image(hero.image, base.hero.image) },
        seo: { ...base.seo, title: sx.title || base.seo.title, description: sx.description || base.seo.description, image: sx.image, noindex: sx.noindex },
        blocks: blocks(p.blocks),
      };
      if (p.key === "careers" && arr(p.careers?.roles).length) {
        careers = arr(p.careers.roles)
          .filter((r) => str(r?.title))
          .map((r) => ({ title: str(r.title), location: str(r.location), team: str(r.team), description: str(r.description) }));
        pages.careers.note = str(p.careers.note);
      }
      if (p.key === "about" && obj(p.about)) about = p.about;
    } else if (str(p.slug)) {
      customPages.push({ id: p.id, slug: p.slug, title: str(p.title), hero: { eyebrow: str(hero.eyebrow), heading: or(hero.heading, str(p.title)), intro: str(hero.intro), image: image(hero.image) }, blocks: blocks(p.blocks), seo: seo(p.seo) });
    }
  }
  const out = { pages, customPages };
  if (careers?.length) out.careers = careers;
  if (about) {
    pages.about = {
      ...pages.about,
      story: str(about.story),
      storyMore: str(about.storyMore),
      highlights: arr(about.highlights).map((x) => str(x?.text)).filter(Boolean),
    };
  }
  return out;
}

/**
 * Applies a /public/bundle response. Only resources the CMS manages (and that
 * adapt cleanly) are returned; everything else stays on the fallback.
 */
export function overridesFromBundle(data, meta, fb) {
  const m = meta?.managed || {};
  const out = {};
  const put = (key, fn) => {
    if (!m[key]) return;
    try {
      const r = fn();
      if (r) out[key] = r;
    } catch {
      /* invalid → keep fallback */
    }
  };
  put("settings", () => adaptSettings(data.settings, fb));
  put("navigation", () => adaptNavigation(data.navigation, fb));
  put("seo", () => adaptSeo(data.seo, fb));
  put("forms", () => adaptForms(data.forms, fb));
  put("homepage", () => adaptHomepage(data.homepage, fb));
  put("pages", () => adaptPages(data.pages, fb));
  put("services", () => adaptServices(data.services));
  put("project-collections", () => adaptCollections(data["project-collections"]));
  put("projects", () => adaptProjects(data.projects));
  put("manufacturing", () => adaptManufacturing(data.manufacturing));
  put("gallery", () => adaptGallery(data.gallery, data["gallery-categories"]));
  put("blogs", () => adaptBlogs(data.blogs, data["blog-categories"]));
  put("testimonials", () => adaptTestimonials(data.testimonials));
  put("faqs", () => adaptFaqs(data.faqs));
  return out;
}

/** Draft preview of a single record (from /public/preview or the admin's live editor). */
export function overridesFromPreview(resource, data, current, fb) {
  const single = { settings: adaptSettings, navigation: adaptNavigation, seo: adaptSeo, forms: adaptForms, homepage: adaptHomepage };
  if (single[resource]) {
    const r = single[resource](data, fb);
    return r ? { [resource]: r } : {};
  }
  const listAdapters = {
    services: (l) => adaptServices(l),
    projects: (l) => adaptProjects(l),
    "project-collections": (l) => adaptCollections(l),
    manufacturing: (l) => adaptManufacturing(l),
    testimonials: (l) => adaptTestimonials(l),
    faqs: (l) => adaptFaqs(l),
    blogs: (l) => adaptBlogs(l, []),
    pages: (l) => adaptPages(l, fb),
  };
  const fn = listAdapters[resource];
  if (!fn) return {};
  const adapted = fn([data]);
  if (!adapted) return {};
  // Merge the single previewed item into the current list (replace by slug, else prepend).
  const key = Object.keys(adapted).find((k) => Array.isArray(adapted[k]) && adapted[k].length);
  if (!key) return { [resource]: { ...adapted } };
  const item = adapted[key][0];
  const list = (current[key] || []).filter((x) => x.slug !== item.slug && x.id !== item.id && x.title !== item.title);
  return { [resource]: { ...adapted, [key]: [item, ...list] } };
}

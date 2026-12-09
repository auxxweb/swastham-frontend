import { lazy } from "react";
import Home from "./pages/Home.jsx";

// Route-level code splitting (Home is eager: it holds the LCP hero).
const About = lazy(() => import("./pages/About.jsx"));
const Services = lazy(() => import("./pages/Services.jsx"));
const ServiceDetail = lazy(() => import("./pages/ServiceDetail.jsx"));
const Projects = lazy(() => import("./pages/Projects.jsx"));
const ProjectCollection = lazy(() => import("./pages/ProjectCollection.jsx"));
const GalleryPage = lazy(() => import("./pages/GalleryPage.jsx"));
const ManufacturingPage = lazy(() => import("./pages/ManufacturingPage.jsx"));
const Blogs = lazy(() => import("./pages/Blogs.jsx"));
const BlogPost = lazy(() => import("./pages/BlogPost.jsx"));
const Faq = lazy(() => import("./pages/Faq.jsx"));
const Careers = lazy(() => import("./pages/Careers.jsx"));
const Contact = lazy(() => import("./pages/Contact.jsx"));
const TestimonialsPage = lazy(() => import("./pages/TestimonialsPage.jsx"));
const Privacy = lazy(() => import("./pages/Legal.jsx").then((m) => ({ default: m.Privacy })));
const Terms = lazy(() => import("./pages/Legal.jsx").then((m) => ({ default: m.Terms })));
const ProjectDetail = lazy(() => import("./pages/ProjectDetail.jsx"));
const CustomPage = lazy(() => import("./pages/CustomPage.jsx"));

export const routes = [
  { path: "/", element: <Home /> },
  { path: "/about/", element: <About /> },
  { path: "/services/", element: <Services /> },
  { path: "/services/:slug/", element: <ServiceDetail /> },
  { path: "/projects/", element: <Projects /> },
  { path: "/projects/:slug/", element: <ProjectCollection /> },
  { path: "/projects/:collection/:slug/", element: <ProjectDetail /> },
  { path: "/gallery/", element: <GalleryPage /> },
  { path: "/manufacturing/", element: <ManufacturingPage /> },
  { path: "/blogs/", element: <Blogs /> },
  { path: "/blogs/:slug/", element: <BlogPost /> },
  { path: "/faq/", element: <Faq /> },
  { path: "/careers/", element: <Careers /> },
  { path: "/contact/", element: <Contact /> },
  { path: "/testimonials/", element: <TestimonialsPage /> },
  { path: "/privacy/", element: <Privacy /> },
  { path: "/terms/", element: <Terms /> },
  // CMS pages (e.g. /our-story/) and the 404 page.
  { path: "*", element: <CustomPage /> },
];

/** Pages whose hero is a full-bleed image or dark band → transparent header. */
export function hasDarkHero(pathname) {
  return (
    pathname === "/" ||
    /^\/services\/[^/]+\/?$/.test(pathname) ||
    /^\/projects\/[^/]+\/?$/.test(pathname) ||
    /^\/projects\/[^/]+\/[^/]+\/?$/.test(pathname) ||
    /^\/manufacturing\/?$/.test(pathname)
  );
}

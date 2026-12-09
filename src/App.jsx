import { Suspense, useEffect, useLayoutEffect } from "react";
import { Route, Routes, useLocation } from "react-router-dom";
import Footer from "./components/layout/Footer.jsx";
import Header from "./components/layout/Header.jsx";
import WhatsAppFloat from "./components/layout/WhatsAppFloat.jsx";
import { useContentStatus } from "./hooks/useContent.js";
import { trackEvent } from "./services/api.js";
import { hasDarkHero, routes } from "./routes.jsx";

const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

function ScrollManager() {
  const { pathname, hash } = useLocation();
  useIsoLayoutEffect(() => {
    if (hash) {
      const el = document.getElementById(decodeURIComponent(hash.slice(1)));
      if (el) {
        el.scrollIntoView();
        return;
      }
    }
    window.scrollTo(0, 0);
  }, [pathname, hash]);

  // Refresh scroll-driven animations after each navigation settles.
  useEffect(() => {
    const t = setTimeout(() => {
      import("./lib/motion.js").then(({ loadGsap }) => loadGsap().then(({ ScrollTrigger }) => ScrollTrigger.refresh()));
    }, 400);
    return () => clearTimeout(t);
  }, [pathname]);
  return null;
}

/** Counts WhatsApp / call / email taps (anonymous totals only, no personal data). */
function ClickTracker() {
  useEffect(() => {
    const onClick = (e) => {
      const a = e.target.closest?.("a[href]");
      if (!a) return;
      const href = a.getAttribute("href") || "";
      const type = /^https:\/\/(wa\.me|api\.whatsapp\.com)\//.test(href) ? "whatsapp" : href.startsWith("tel:") ? "phone" : href.startsWith("mailto:") ? "email" : null;
      if (type) trackEvent(type, window.location.pathname);
    };
    document.addEventListener("click", onClick, { capture: true });
    return () => document.removeEventListener("click", onClick, { capture: true });
  }, []);
  return null;
}

function PreviewBanner() {
  const { preview } = useContentStatus();
  if (!preview) return null;
  return (
    <div className="preview-banner" role="status">
      Preview — you are viewing unpublished changes. Visitors still see the live website.
    </div>
  );
}

export default function App() {
  const { pathname } = useLocation();
  return (
    <>
      <PreviewBanner />
      <ClickTracker />
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <ScrollManager />
      <Header overHero={hasDarkHero(pathname)} />
      <main id="main" tabIndex={-1} style={{ outline: "none" }}>
        <Suspense fallback={<div style={{ minHeight: "100svh" }} />}>
          <div key={pathname} className="page-fade">
            <Routes>
              {routes.map((r) => (
                <Route key={r.path} path={r.path} element={r.element} />
              ))}
            </Routes>
          </div>
        </Suspense>
      </main>
      <Footer />
      <WhatsAppFloat />
    </>
  );
}

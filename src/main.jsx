import "@fontsource/cormorant-garamond/300.css";
import "@fontsource/cormorant-garamond/400.css";
import "@fontsource/cormorant-garamond/500.css";
import "@fontsource/cormorant-garamond/400-italic.css";
import "@fontsource-variable/manrope";
import "./styles/tokens.css";
import "./styles/base.css";
import "./styles/components.css";
import "./styles/sections.css";
import "./styles/villa.css";
import "./styles/pages.css";
import "./styles/cms.css";

import { StrictMode } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App.jsx";
import ContentProvider from "./context/ContentProvider.jsx";
import { ROUTER_BASENAME, stripBase } from "./lib/base.js";

// CMS content the page was prerendered with (absent → built-in content).
function readSnapshot() {
  const el = document.getElementById("swastam-content");
  if (!el) return null;
  try {
    const s = JSON.parse(el.textContent);
    return s && typeof s === "object" && s.overrides ? s : null;
  } catch {
    return null;
  }
}

const container = document.getElementById("root");
const app = (
  <StrictMode>
    <ContentProvider initial={readSnapshot()}>
      <BrowserRouter basename={ROUTER_BASENAME || undefined}>
        <App />
      </BrowserRouter>
    </ContentProvider>
  </StrictMode>
);

// Pages are prerendered at build time. Hydrate only when the markup was
// rendered for this URL ("*" = the 404 page); otherwise render fresh.
const route = container.dataset.route;
const here = stripBase(window.location.pathname).replace(/\/?$/, "/");
if (container.firstElementChild && (route === "*" || route === here)) hydrateRoot(container, app);
else createRoot(container).render(app);

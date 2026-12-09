import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { useContent } from "../../hooks/useContent.js";
import { WhatsAppIcon } from "../ui/Icons.jsx";

/** Context-aware WhatsApp message based on the page being viewed. */
function contextFor(pathname) {
  const map = [
    [/modular-kitchen/, "a modular kitchen"],
    [/wardrobe/, "wardrobes"],
    [/bedroom/, "bedroom interiors"],
    [/living-room/, "living room interiors"],
    [/dining/, "a dining space"],
    [/office|commercial|showroom/, "a commercial / office interior project"],
    [/turnkey/, "a turnkey interior project"],
    [/manufacturing/, "your in-house manufacturing"],
    [/careers/, "career opportunities"],
  ];
  for (const [re, c] of map) if (re.test(pathname)) return c;
  return null;
}

export default function WhatsAppFloat() {
  const { pathname } = useLocation();
  const { whatsappLink } = useContent();
  const [hidden, setHidden] = useState(false);

  // Step aside while the full-screen villa journey is on screen.
  useEffect(() => {
    const onJourney = (e) => setHidden(e.detail);
    window.addEventListener("villa:active", onJourney);
    return () => window.removeEventListener("villa:active", onJourney);
  }, []);
  useEffect(() => setHidden(false), [pathname]);

  return (
    <a
      className={`wa-float${hidden ? " is-hidden" : ""}`}
      href={whatsappLink(contextFor(pathname))}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with us on WhatsApp (opens in a new tab)"
      tabIndex={hidden ? -1 : undefined}
    >
      <WhatsAppIcon />
      <span className="wa-float__label">WhatsApp</span>
    </a>
  );
}

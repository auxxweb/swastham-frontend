import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { useContent } from "../../hooks/useContent.js";
import { imageUrl } from "../../lib/images.js";
import Button from "../ui/Button.jsx";
import { asset } from "../../lib/base.js";
import { WhatsAppIcon } from "../ui/Icons.jsx";

function Logo({ onClick, company }) {
  const dark = asset(imageUrl(company.logoDark, 800) || "/images/brand/logo-dark.webp");
  const light = asset(imageUrl(company.logoLight, 800) || "/images/brand/logo-light.webp");
  return (
    <Link to="/" className="logo" aria-label={`${company.legalName} — home`} onClick={onClick}>
      <img className="logo__dark" src={dark} width="386" height="160" alt="" />
      <img className="logo__light" src={light} width="386" height="160" alt="" />
    </Link>
  );
}

const isInternal = (to) => to.startsWith("/") && !to.startsWith("//");

function NavItem({ l, className, style, children }) {
  if (isInternal(l.to)) {
    return (
      <NavLink to={l.to} end={l.to === "/"} className={className} style={style}>
        {children ?? l.label}
      </NavLink>
    );
  }
  return (
    <a href={l.to} className={className} style={style} target={/^https?:/.test(l.to) ? "_blank" : undefined} rel={/^https?:/.test(l.to) ? "noopener noreferrer" : undefined}>
      {children ?? l.label}
    </a>
  );
}

export default function Header({ overHero }) {
  const { company, nav, whatsappLink, linkProps } = useContent();
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const lastY = useRef(0);
  const toggleRef = useRef(null);
  const menuRef = useRef(null);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 40);
      // Hide while travelling down, reveal on the way up.
      if (y > 480 && y > lastY.current + 4) setHidden(true);
      else if (y < lastY.current - 4 || y < 480) setHidden(false);
      lastY.current = y;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    document.documentElement.classList.toggle("menu-open", open);
    document.documentElement.style.overflow = open ? "hidden" : "";
    if (!open) return;
    const onKey = (e) => {
      if (e.key === "Escape") {
        setOpen(false);
        toggleRef.current?.focus();
      }
      if (e.key === "Tab" && menuRef.current) {
        const f = [toggleRef.current, ...menuRef.current.querySelectorAll("a, button")];
        const i = f.indexOf(document.activeElement);
        if (e.shiftKey && i <= 0) {
          e.preventDefault();
          f[f.length - 1].focus();
        } else if (!e.shiftKey && i === f.length - 1) {
          e.preventDefault();
          f[0].focus();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const transparent = (overHero && !scrolled) || open;
  const cls = ["header", transparent ? "header--transparent" : "header--solid", hidden && !open ? "header--hidden" : "", open ? "menu-open" : ""].join(" ");
  const cta = company.headerCta;
  const phone = company.phones[0];
  const secondary = [...nav.main.flatMap((l) => l.children || []), ...nav.secondary];

  return (
    <>
      <header className={cls}>
        <div className="container header__inner">
          <Logo onClick={() => setOpen(false)} company={company} />
          <nav className="nav" aria-label="Main">
            {nav.main.map((l) =>
              l.children?.length ? (
                <div key={l.to + l.label} className="nav__group">
                  <NavItem l={l} className="nav__link" />
                  <div className="nav__drop">
                    {l.children.map((c) => (
                      <NavItem key={c.to + c.label} l={c} className="nav__drop-link" />
                    ))}
                  </div>
                </div>
              ) : (
                <NavItem key={l.to + l.label} l={l} className="nav__link" />
              )
            )}
          </nav>
          <div className="header__actions">
            <a className="icon-btn" href={whatsappLink()} target="_blank" rel="noopener noreferrer" aria-label={`Chat with ${company.name} on WhatsApp (opens in a new tab)`}>
              <WhatsAppIcon />
            </a>
            {cta && (
              <Button {...linkProps(cta.link)} className="header__cta" arrow={false}>
                {cta.label}
              </Button>
            )}
            <button ref={toggleRef} className="menu-toggle" aria-expanded={open} aria-controls="mobile-menu" aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen((o) => !o)}>
              <span />
              <span />
            </button>
          </div>
        </div>
      </header>

      <div id="mobile-menu" ref={menuRef} className={`mobile-menu${open ? " is-open" : ""}`} aria-hidden={!open} inert={!open ? true : undefined}>
        <nav aria-label="Mobile">
          <ul className="mobile-menu__list">
            {nav.main.map((l, i) => (
              <li key={l.to + l.label}>
                <NavItem l={l} style={{ transitionDelay: open ? `${120 + i * 45}ms` : "0ms" }}>
                  <small>{String(i + 1).padStart(2, "0")}</small>
                  {l.label}
                </NavItem>
              </li>
            ))}
          </ul>
          <div className="mobile-menu__secondary">
            {secondary.map((l) => (
              <NavItem key={l.to + l.label} l={l} />
            ))}
          </div>
        </nav>
        <div className="mobile-menu__foot">
          {cta && (
            <Button {...linkProps(cta.link)} variant="light">
              {cta.label}
            </Button>
          )}
          {phone && (
            <Button href={`tel:${phone.tel}`} variant="outline-light" arrow={false}>
              Call {phone.display}
            </Button>
          )}
        </div>
      </div>
    </>
  );
}

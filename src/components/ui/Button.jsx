import { Link } from "react-router-dom";

/** Button-styled link. Internal paths use the router; others are anchors. */
export default function Button({ to, href, variant, children, arrow = true, className = "", ...rest }) {
  const cls = `btn${variant ? ` btn--${variant}` : ""} ${className}`;
  const inner = (
    <>
      <span>{children}</span>
      {arrow && <span className="btn__arrow" aria-hidden="true" />}
    </>
  );
  if (to) {
    return (
      <Link to={to} className={cls} {...rest}>
        {inner}
      </Link>
    );
  }
  const external = href && /^https?:/.test(href);
  return (
    <a href={href} className={cls} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})} {...rest}>
      {inner}
    </a>
  );
}

export function LineLink({ to, href, children, className = "", ...rest }) {
  const content = (
    <>
      {children}
      <span aria-hidden="true">→</span>
    </>
  );
  return to ? (
    <Link to={to} className={`link-line ${className}`} {...rest}>
      {content}
    </Link>
  ) : (
    <a href={href} className={`link-line ${className}`} {...rest}>
      {content}
    </a>
  );
}

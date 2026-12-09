import { Fragment, createElement, useRef } from "react";
import { useInView } from "../../lib/motion.js";

/**
 * Reveal wrapper. Variants: "fade" (rise + fade), "mask" (image wipe),
 * "line" (rule draws in). Content is fully visible without JS
 * (styles only apply under html.js) and with reduced motion.
 */
export function Reveal({ as = "div", variant = "fade", delay = 0, className = "", children, style, ...rest }) {
  const ref = useRef(null);
  const inView = useInView(ref);
  const cls = { fade: "reveal", mask: "reveal-mask", line: "reveal-line" }[variant];
  return createElement(
    as,
    { ref, className: `${cls}${inView ? " is-in" : ""} ${className}`, style: { "--delay": `${delay}ms`, ...style }, ...rest },
    children
  );
}

/**
 * Splits a heading into words that rise from a mask (custom, no SplitText).
 * Screen readers get the plain string via aria-label.
 */
export function SplitText({ as = "h2", text, className = "", delay = 0, italic = [], id }) {
  const ref = useRef(null);
  const inView = useInView(ref);
  const words = text.split(" ");
  return createElement(
    as,
    { ref, id, className: `split${inView ? " is-in" : ""} ${className}`, "aria-label": text, style: { "--delay": `${delay}ms` } },
    words.map((w, i) => (
      <Fragment key={i}>
        <span className="split-word" aria-hidden="true">
          <span className="split-word__inner" style={{ "--i": i }}>
            {italic.includes(i) ? <em className="serif">{w}</em> : w}
          </span>
        </span>
        {i < words.length - 1 ? " " : null}
      </Fragment>
    ))
  );
}

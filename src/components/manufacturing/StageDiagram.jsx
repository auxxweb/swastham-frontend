/**
 * Line-art process diagrams for the four manufacturing stages.
 * Used in place of facility photography until real photos are supplied
 * (set `photo` on a stage in data/content.js to switch to a photograph).
 * Animations run only while the parent has `.is-in` and respect reduced motion.
 */
export default function StageDiagram({ id, title }) {
  return (
    <svg className={`diagram diagram--${id}`} viewBox="0 0 320 220" role="img" aria-label={`Diagram: ${title}`}>
      <defs>
        <pattern id={`grain-${id}`} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
          <line x1="0" y1="0" x2="0" y2="6" stroke="currentColor" strokeOpacity="0.18" strokeWidth="1" />
        </pattern>
      </defs>
      {id === "pressing" && (
        <g>
          <rect className="d-frame" x="40" y="30" width="240" height="160" />
          <g className="d-press-top">
            <rect className="d-solid" x="60" y="44" width="200" height="22" />
            <line className="d-line" x1="160" y1="20" x2="160" y2="44" />
          </g>
          <rect className="d-laminate" x="70" y="118" width="180" height="5" />
          <rect className="d-board" x="70" y="123" width="180" height="26" fill={`url(#grain-${id})`} />
          <rect className="d-solid" x="60" y="149" width="200" height="22" />
          <g className="d-arrows">
            <path className="d-line" d="M110 82 v18 m-5 -6 l5 6 5 -6" />
            <path className="d-line" d="M210 82 v18 m-5 -6 l5 6 5 -6" />
          </g>
        </g>
      )}
      {id === "cnc" && (
        <g>
          <rect className="d-board" x="40" y="40" width="240" height="140" fill={`url(#grain-${id})`} />
          <rect className="d-frame" x="40" y="40" width="240" height="140" />
          <path className="d-cut" pathLength="1" d="M70 70 H170 V150 H70 Z M195 70 H250 V110 H195 Z M195 128 H250 V150 H195 Z" />
          <g className="d-spindle">
            <circle className="d-solid-ring" r="9" />
            <circle className="d-dot" r="3" />
          </g>
        </g>
      )}
      {id === "edge" && (
        <g>
          <rect className="d-board" x="40" y="80" width="200" height="60" fill={`url(#grain-${id})`} />
          <rect className="d-frame" x="40" y="80" width="200" height="60" />
          <rect className="d-band" x="236" y="80" width="6" height="60" />
          <line className="d-tape" x1="242" y1="40" x2="242" y2="180" pathLength="1" />
          <g className="d-roller">
            <circle className="d-solid-ring" cx="268" cy="110" r="18" />
            <line className="d-line" x1="268" y1="94" x2="268" y2="126" />
            <line className="d-line" x1="252" y1="110" x2="284" y2="110" />
          </g>
          <path className="d-line d-feed" d="M60 60 h120 m-8 -6 l8 6 -8 6" />
        </g>
      )}
      {id === "boring" && (
        <g>
          <rect className="d-board" x="40" y="70" width="240" height="120" fill={`url(#grain-${id})`} />
          <rect className="d-frame" x="40" y="70" width="240" height="120" />
          {[[80, 100], [80, 160], [240, 100], [240, 160], [130, 130], [160, 130], [190, 130]].map(([x, y], i) => (
            <circle key={i} className="d-hole" cx={x} cy={y} r={i < 4 ? 9 : 4} style={{ "--i": i }} />
          ))}
          <g className="d-drill">
            <rect className="d-solid" x="70" y="12" width="20" height="26" />
            <line className="d-line" x1="80" y1="38" x2="80" y2="60" />
          </g>
        </g>
      )}
    </svg>
  );
}

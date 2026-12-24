const guide = "#0a84ff";

/** Two misaligned blocks with a guide dragged from the ruler to the shared edge. */
export function AlignDiagram() {
  const ticks = Array.from({ length: 45 }, (_, index) => index * 12 + 24);

  return (
    <svg
      viewBox="0 0 560 280"
      className="h-auto w-full lg:h-80"
      preserveAspectRatio="xMidYMid slice"
      role="img"
      aria-label="A guide dragged from the ruler, snapped to the left edge of two blocks"
    >
      <rect width="560" height="280" fill="#fff" />
      <rect x="120" y="72" width="248" height="72" rx="8" fill="#e3e5e6" />
      <rect x="120" y="168" width="168" height="72" rx="8" fill="#e3e5e6" />
      <rect x="392" y="72" width="120" height="168" rx="8" fill="#e3e5e6" />
      <rect width="560" height="24" fill="#1c1c1f" />
      {ticks.map((x, index) => (
        <path
          key={x}
          d={`M${x} 24v-${index % 4 === 0 ? 10 : 5}`}
          stroke="#fff"
          strokeOpacity="0.5"
        />
      ))}
      <path d="M120 0v280" stroke={guide} strokeWidth="1.5" />
      <rect x="128" y="36" width="44" height="22" rx="5" fill={guide} />
      <text
        x="150"
        y="51"
        textAnchor="middle"
        fontSize="12"
        fontWeight="500"
        fill="#fff"
      >
        120
      </text>
    </svg>
  );
}

/** The distance between a pinned block and a hovered one. */
export function MeasureDiagram() {
  return (
    <svg
      viewBox="0 0 400 280"
      className="h-auto w-full lg:h-80"
      preserveAspectRatio="xMidYMid slice"
      role="img"
      aria-label="Two blocks with the 16 pixel gap between them marked"
    >
      <rect width="400" height="280" fill="#fff" />
      <rect x="40" y="64" width="136" height="152" rx="8" fill="#e3e5e6" />
      <rect x="224" y="64" width="136" height="152" rx="8" fill="#e3e5e6" />
      <rect
        x="40"
        y="64"
        width="136"
        height="152"
        fill="none"
        stroke="#ec4899"
        strokeWidth="1.5"
      />
      <path
        d="M176 140h48M176 132v16M224 132v16"
        stroke="#ec4899"
        strokeWidth="1.5"
      />
      <rect x="182" y="104" width="36" height="22" rx="5" fill="#ec4899" />
      <text
        x="200"
        y="119"
        textAnchor="middle"
        fontSize="12"
        fontWeight="500"
        fill="#fff"
      >
        16
      </text>
    </svg>
  );
}

/** Night-time horizon across the top of an author's card, drawn here so it needs no upload. */

const HORIZON = 138;

const STARS: [number, number, number][] = [
  [42, 30, 1.4], [118, 68, 1], [190, 24, 1.8], [262, 84, 1], [330, 40, 1.2], [398, 18, 1],
  [455, 66, 1.6], [520, 34, 1], [588, 14, 1.3], [640, 56, 1], [884, 22, 1.5], [940, 62, 1],
  [1002, 30, 1.8], [1060, 80, 1], [1118, 44, 1.3], [1170, 16, 1], [78, 102, 1], [1150, 100, 1.2],
];

export default function CoverBanner() {
  return (
    <svg
      className="block w-full h-36 md:h-52"
      viewBox="0 0 1200 210"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden
    >
      <defs>
        <linearGradient id="cover-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#070b1f" />
          <stop offset="0.6" stopColor="#14235a" />
          <stop offset="1" stopColor="#1f5f8b" />
        </linearGradient>
        <linearGradient id="cover-sun" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#62e3a5" />
          <stop offset="0.55" stopColor="#22d3ee" />
          <stop offset="1" stopColor="#3b82f6" />
        </linearGradient>
        <radialGradient id="cover-glow">
          <stop offset="0" stopColor="#22d3ee" stopOpacity="0.55" />
          <stop offset="1" stopColor="#22d3ee" stopOpacity="0" />
        </radialGradient>
        {/* Cuts the stripes out of the lower half of the sun. */}
        <mask id="cover-stripes">
          <rect width="1200" height="210" fill="#fff" />
          {[96, 108, 118, 127, 134].map((y, i) => (
            <rect key={y} x="0" y={y} width="1200" height={2 + i * 0.6} fill="#000" />
          ))}
        </mask>
      </defs>

      <rect width="1200" height="210" fill="url(#cover-sky)" />
      {STARS.map(([x, y, r]) => <circle key={x} cx={x} cy={y} r={r} fill="#fff" opacity="0.75" />)}

      <circle cx="750" cy="100" r="140" fill="url(#cover-glow)" />
      <circle cx="750" cy="100" r="62" fill="url(#cover-sun)" mask="url(#cover-stripes)" />

      {/* Far ridge, then the near one. */}
      <path d={`M0 ${HORIZON} L0 108 L90 82 L170 112 L260 70 L370 118 L450 96 L560 ${HORIZON} L930 ${HORIZON} L1010 92 L1080 116 L1140 84 L1200 104 L1200 ${HORIZON} Z`} fill="#1b2f66" />
      <path d={`M0 ${HORIZON} L0 126 L120 100 L230 130 L320 108 L440 ${HORIZON} L870 ${HORIZON} L970 114 L1060 132 L1130 110 L1200 124 L1200 ${HORIZON} Z`} fill="#0d1838" />

      <rect y={HORIZON} width="1200" height={210 - HORIZON} fill="#080d22" />
      <g stroke="#22d3ee" strokeWidth="1.2" opacity="0.55">
        {/* Lines running to the horizon. */}
        {Array.from({ length: 21 }, (_, i) => (i - 10) * 150).map((dx) => (
          <line key={dx} x1={600 + dx * 0.18} y1={HORIZON} x2={600 + dx} y2="210" />
        ))}
        {/* Cross lines, spread further apart as they come closer. */}
        {[138, 144, 153, 166, 184, 208].map((y) => <line key={y} x1="0" y1={y} x2="1200" y2={y} />)}
      </g>
    </svg>
  );
}

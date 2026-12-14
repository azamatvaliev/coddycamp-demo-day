/** Hero'dagi jonli marshrutlar xaritasi (dekorativ) */
const CITIES: [number, number, string, boolean?][] = [[430, 250, 'Toshkent', true], [120, 70, 'Moskva'], [468, 120, 'Olmaota'], [60, 250, 'Istanbul'], [250, 160, 'Qozon']];
const ROUTES = ['M430 250 C360 170 260 110 120 70', 'M430 250 C470 200 500 160 530 120', 'M430 250 C330 270 200 280 60 250', 'M430 250 C380 200 330 175 250 160'];

export function RouteMap({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 560 330" className={className} aria-hidden>
      <defs>
        <linearGradient id="rm-g" x1="0" x2="1"><stop offset="0" stopColor="#2dd4bf" /><stop offset="1" stopColor="#7dd3fc" /></linearGradient>
        <radialGradient id="rm-dot"><stop offset="0" stopColor="#2dd4bf" stopOpacity=".6" /><stop offset="1" stopColor="#2dd4bf" stopOpacity="0" /></radialGradient>
      </defs>
      {ROUTES.map((d, i) => <path key={i} id={`rm-r${i}`} className="route-dash" d={d} stroke="url(#rm-g)" strokeWidth={i ? 2 : 2.5} fill="none" opacity={i ? 0.65 : 1} />)}
      {CITIES.map(([x, y, n, big]) => (
        <g key={n}>
          <circle cx={x} cy={y} r={big ? 26 : 16} fill="url(#rm-dot)" />
          <circle cx={x} cy={y} r={big ? 6 : 4.5} fill={big ? '#2dd4bf' : '#fff'} />
          <text x={x + 12} y={y - 10} fill="rgba(255,255,255,.8)" fontSize="12" fontWeight="600" fontFamily="var(--font-inter)">{n}</text>
        </g>
      ))}
      {ROUTES.map((_, i) => (
        <circle key={i} r="4" fill="#fff">
          <animateMotion dur={`${7 + i * 2.3}s`} repeatCount="indefinite" keyPoints="1;0" keyTimes="0;1" calcMode="linear"><mpath href={`#rm-r${i}`} /></animateMotion>
        </circle>
      ))}
    </svg>
  );
}

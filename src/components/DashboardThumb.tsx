import type { DashboardCard } from "@/data/dashboards";

export default function DashboardThumb({
  thumb,
}: {
  thumb: DashboardCard["thumb"];
}) {
  const common = "h-full w-full";
  switch (thumb) {
    case "map":
      return (
        <svg viewBox="0 0 160 90" className={common} aria-hidden>
          <rect width="160" height="90" fill="#F9F4EB" />
          <path
            d="M20 55 L45 40 L70 48 L95 35 L120 42 L140 38"
            fill="none"
            stroke="#102E48"
            strokeWidth="1.5"
            opacity="0.35"
          />
          <circle cx="48" cy="52" r="4" fill="#61926B" />
          <circle cx="72" cy="46" r="5.5" fill="#0072B2" />
          <circle cx="98" cy="40" r="3.5" fill="#E69F00" />
          <circle cx="118" cy="48" r="4.5" fill="#D55E00" />
        </svg>
      );
    case "eu":
      return (
        <svg viewBox="0 0 160 90" className={common} aria-hidden>
          <rect width="160" height="90" fill="#F9F4EB" />
          <ellipse cx="80" cy="48" rx="38" ry="28" fill="#E8E2D6" stroke="#334878" strokeWidth="1" />
          <circle cx="70" cy="42" r="3" fill="#61926B" />
          <circle cx="90" cy="50" r="4" fill="#0072B2" />
          <circle cx="78" cy="58" r="2.5" fill="#E69F00" />
        </svg>
      );
    case "tri":
      return (
        <svg viewBox="0 0 160 90" className={common} aria-hidden>
          <rect width="160" height="90" fill="#F9F4EB" />
          {[0, 1, 2, 3, 4].map((r) =>
            [0, 1, 2, 3, 4, 5].map((c) => (
              <rect
                key={`${r}-${c}`}
                x={18 + c * 22}
                y={14 + r * 14}
                width="18"
                height="10"
                fill={((r + c) % 3 === 0) ? "#D55E00" : ((r + c) % 3 === 1) ? "#E69F00" : "#E8E2D6"}
                opacity={0.9}
              />
            )),
          )}
        </svg>
      );
    case "bars":
      return (
        <svg viewBox="0 0 160 90" className={common} aria-hidden>
          <rect width="160" height="90" fill="#F9F4EB" />
          <rect x="28" y="48" width="14" height="28" fill="#334878" />
          <rect x="52" y="32" width="14" height="44" fill="#61926B" />
          <rect x="76" y="22" width="14" height="54" fill="#102E48" />
          <rect x="100" y="38" width="14" height="38" fill="#5E9083" />
          <rect x="124" y="28" width="14" height="48" fill="#0072B2" />
        </svg>
      );
    case "crop":
      return (
        <svg viewBox="0 0 160 90" className={common} aria-hidden>
          <rect width="160" height="90" fill="#F9F4EB" />
          <path d="M20 70 Q50 20 80 55 T140 40" fill="none" stroke="#789C66" strokeWidth="8" opacity="0.5" />
          <path d="M20 70 Q50 20 80 55 T140 40" fill="none" stroke="#61926B" strokeWidth="2" />
        </svg>
      );
    case "grid":
      return (
        <svg viewBox="0 0 160 90" className={common} aria-hidden>
          <rect width="160" height="90" fill="#F9F4EB" />
          <circle cx="50" cy="45" r="22" fill="#61926B" opacity="0.35" />
          <circle cx="100" cy="50" r="28" fill="#D55E00" opacity="0.3" />
          <circle cx="75" cy="40" r="8" fill="#102E48" />
        </svg>
      );
    case "solar":
      return (
        <svg viewBox="0 0 160 90" className={common} aria-hidden>
          <rect width="160" height="90" fill="#F9F4EB" />
          <circle cx="80" cy="40" r="16" fill="#E69F00" />
          {[0, 45, 90, 135].map((deg) => (
            <line
              key={deg}
              x1="80"
              y1="40"
              x2={80 + Math.cos((deg * Math.PI) / 180) * 32}
              y2={40 + Math.sin((deg * Math.PI) / 180) * 32}
              stroke="#E69F00"
              strokeWidth="2"
            />
          ))}
          <rect x="30" y="62" width="100" height="10" fill="#334878" opacity="0.5" />
        </svg>
      );
    default:
      return null;
  }
}

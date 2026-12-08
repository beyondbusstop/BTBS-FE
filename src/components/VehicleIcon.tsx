import { useId } from "react";

interface VehicleIconProps {
  type: string | undefined;
  /** Rendered size in px (square). */
  size?: number;
  className?: string;
}

export const vehicleLabel = (type?: string) =>
  type === "bus" || !type ? "Danfo" : type === "brt" ? "BRT" : type.charAt(0).toUpperCase() + type.slice(1);

/**
 * Illustrated Lagos vehicles (danfo, BRT, keke, taxi, train) in the same lightly 3D
 * style as PlaceIcon: inline SVG, gradients for depth, a soft ground shadow.
 */
const VehicleIcon = ({ type, size = 40, className }: VehicleIconProps) => {
  const uid = useId().replace(/:/g, "");
  const id = (name: string) => `${uid}-${name}`;
  const kind = type === "brt" || type === "keke" || type === "taxi" || type === "train" ? type : "bus";

  return (
    <svg width={size} height={size} viewBox="0 0 48 48" className={className} role="img" aria-label={vehicleLabel(type)}>
      <defs>
        <radialGradient id={id("shadow")} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#0f172a" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#0f172a" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={id("shine")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fff" stopOpacity="0.6" />
          <stop offset="100%" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={id("glass")} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#d6ecff" />
          <stop offset="100%" stopColor="#7fa9d1" />
        </linearGradient>
        <radialGradient id={id("tyre")} cx="40%" cy="40%" r="60%">
          <stop offset="0%" stopColor="#4b5563" />
          <stop offset="100%" stopColor="#111827" />
        </radialGradient>
      </defs>
      <ellipse cx="24" cy="42.5" rx="17" ry="3" fill={`url(#${id("shadow")})`} />
      {kind === "bus" && <Danfo id={id} />}
      {kind === "brt" && <Brt id={id} />}
      {kind === "keke" && <Keke id={id} />}
      {kind === "taxi" && <Taxi id={id} />}
      {kind === "train" && <Train id={id} />}
    </svg>
  );
};

type Part = { id: (name: string) => string };

const Wheel = ({ id, cx, cy, r = 4 }: Part & { cx: number; cy: number; r?: number }) => (
  <g>
    <circle cx={cx} cy={cy} r={r} fill={`url(#${id("tyre")})`} />
    <circle cx={cx} cy={cy} r={r * 0.42} fill="#cbd5e1" />
  </g>
);

/** Yellow Lagos danfo with the black stripes. */
const Danfo = ({ id }: Part) => (
  <g>
    <defs>
      <linearGradient id={id("d-body")} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#ffd84d" />
        <stop offset="100%" stopColor="#f2a900" />
      </linearGradient>
    </defs>
    <path d="M5 33 V19 C5 15.5 7 13 10.5 13 H33 C36 13 38 14.5 39.5 17.5 L43 25 V33 C43 35 42 36 40 36 H8 C6 36 5 35 5 33 Z" fill={`url(#${id("d-body")})`} />
    {/* black band */}
    <rect x="5" y="27.5" width="38" height="2.6" fill="#1f2937" />
    <rect x="5" y="31.6" width="38" height="1.2" fill="#1f2937" />
    {/* windows */}
    <rect x="8" y="16" width="7" height="7.5" rx="1.4" fill={`url(#${id("glass")})`} />
    <rect x="17" y="16" width="7" height="7.5" rx="1.4" fill={`url(#${id("glass")})`} />
    <rect x="26" y="16" width="7" height="7.5" rx="1.4" fill={`url(#${id("glass")})`} />
    <path d="M35 16 H37.5 C38.3 16 38.9 16.4 39.3 17.1 L42 23.5 H35 Z" fill={`url(#${id("glass")})`} />
    <path d="M8 13 H33 C35 13 36.5 13.7 37.6 15 H6.6 C7 13.8 7.5 13.3 8 13 Z" fill={`url(#${id("shine")})`} />
    {/* lights */}
    <rect x="40.6" y="25.4" width="2.4" height="1.8" rx="0.6" fill="#fff6c2" />
    <Wheel id={id} cx={13} cy={36} />
    <Wheel id={id} cx={35} cy={36} />
  </g>
);

/** Long BRT bus: blue body, red band, big windows. */
const Brt = ({ id }: Part) => (
  <g>
    <defs>
      <linearGradient id={id("b-body")} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#3b82f6" />
        <stop offset="100%" stopColor="#1e40af" />
      </linearGradient>
    </defs>
    <path d="M3 33 V15 C3 12.8 4.8 11 7 11 H40 C43 11 45 13 45 16 V33 C45 35 44 36 42 36 H6 C4 36 3 35 3 33 Z" fill={`url(#${id("b-body")})`} />
    {/* window strip */}
    <rect x="6" y="14.5" width="33" height="9" rx="1.6" fill={`url(#${id("glass")})`} />
    {[13, 20, 27, 34].map((x) => (
      <rect key={x} x={x} y="14.5" width="1.2" height="9" fill="#1e40af" opacity="0.7" />
    ))}
    <path d="M40.5 14.5 H42 C42.8 14.5 43.4 15.1 43.4 15.9 V27 H40.5 Z" fill={`url(#${id("glass")})`} />
    {/* red band + BRT plate */}
    <rect x="3" y="27" width="42" height="3" fill="#ef4444" />
    <rect x="17" y="30.6" width="12" height="3.8" rx="1" fill="#fff" />
    <text x="23" y="33.6" textAnchor="middle" fontSize="3.4" fontWeight="800" fill="#1e40af" fontFamily="system-ui, sans-serif">
      BRT
    </text>
    <path d="M7 11 H40 C42 11 43.6 11.8 44.4 13 H3.6 C4.3 11.8 5.5 11 7 11 Z" fill={`url(#${id("shine")})`} />
    <rect x="42.6" y="31" width="2" height="1.8" rx="0.6" fill="#fff6c2" />
    <Wheel id={id} cx={11} cy={36} />
    <Wheel id={id} cx={37} cy={36} />
  </g>
);

/** Keke (tricycle) with a canvas roof. */
const Keke = ({ id }: Part) => (
  <g>
    <defs>
      <linearGradient id={id("k-body")} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#4ade80" />
        <stop offset="100%" stopColor="#15803d" />
      </linearGradient>
      <linearGradient id={id("k-roof")} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#ffe066" />
        <stop offset="100%" stopColor="#f2b705" />
      </linearGradient>
    </defs>
    {/* roof */}
    <path d="M9 13 C9 10.5 11 9 13.5 9 H31 C35 9 38 11 39.5 14.5 L40.5 17 H9 Z" fill={`url(#${id("k-roof")})`} />
    <path d="M11 9.6 H31 C33 9.6 35 10.2 36.4 11.4 H10.2 C10.4 10.6 10.7 10 11 9.6 Z" fill={`url(#${id("shine")})`} />
    {/* pillars */}
    <rect x="10" y="17" width="2" height="11" fill="#1f2937" />
    <rect x="25" y="17" width="2" height="11" fill="#1f2937" />
    {/* windscreen */}
    <path d="M29 17 H39.8 L42 26 H29 Z" fill={`url(#${id("glass")})`} />
    {/* body */}
    <path d="M7 28 H43 L42 34 C41.8 35.2 41 36 39.8 36 H9 C7.8 36 7 35.2 7 34 Z" fill={`url(#${id("k-body")})`} />
    <path d="M7 28 H43 L42.8 29.5 H7 Z" fill="#bbf7d0" opacity="0.6" />
    {/* seat */}
    <rect x="13" y="23" width="11" height="5" rx="1.5" fill="#7c2d12" />
    <Wheel id={id} cx={14} cy={36} r={3.8} />
    <Wheel id={id} cx={37} cy={36} r={3.8} />
  </g>
);

/** Yellow taxi with a roof sign. */
const Taxi = ({ id }: Part) => (
  <g>
    <defs>
      <linearGradient id={id("t-body")} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#ffd84d" />
        <stop offset="100%" stopColor="#e89b00" />
      </linearGradient>
    </defs>
    <rect x="19" y="9.5" width="10" height="4" rx="1.2" fill="#1f2937" />
    <rect x="20.5" y="10.6" width="7" height="1.8" rx="0.6" fill="#ffd84d" />
    <path d="M12 21 L15.5 14.8 C16.2 13.7 17.3 13 18.6 13 H29.6 C30.9 13 32 13.7 32.7 14.8 L36.5 21 Z" fill={`url(#${id("t-body")})`} />
    <path d="M15.4 20.4 L17.6 16 C18 15.3 18.6 15 19.3 15 H23.2 V20.4 Z M25 15 H29 C29.7 15 30.3 15.3 30.7 16 L33.1 20.4 H25 Z" fill={`url(#${id("glass")})`} />
    <path d="M6 30 V25.5 C6 22.5 8 21 11 21 H37 C40 21 42 22.5 42 25.5 V30 C42 32.5 40.8 34 38.5 34 H9.5 C7.2 34 6 32.5 6 30 Z" fill={`url(#${id("t-body")})`} />
    {/* checker strip */}
    {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
      <rect key={i} x={7 + i * 3.8} y={26} width={1.9} height={1.9} fill="#1f2937" />
    ))}
    {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
      <rect key={`b${i}`} x={8.9 + i * 3.8} y={27.9} width={1.9} height={1.9} fill="#1f2937" />
    ))}
    <path d="M11 21 H37 C39 21 40.5 21.7 41.3 23 H6.7 C7.5 21.7 9 21 11 21 Z" fill={`url(#${id("shine")})`} />
    <rect x="38.8" y="23.4" width="3" height="1.8" rx="0.6" fill="#fff6c2" />
    <Wheel id={id} cx={14} cy={34.5} />
    <Wheel id={id} cx={34} cy={34.5} />
  </g>
);

/** Blue light-rail carriage. */
const Train = ({ id }: Part) => (
  <g>
    <defs>
      <linearGradient id={id("r-body")} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#60a5fa" />
        <stop offset="100%" stopColor="#1d4ed8" />
      </linearGradient>
    </defs>
    <path d="M11 6 H37 C40 6 42 8 42 11 V33 C42 35 40.5 36.5 38.5 36.5 H9.5 C7.5 36.5 6 35 6 33 V11 C6 8 8 6 11 6 Z" fill={`url(#${id("r-body")})`} />
    <rect x="10" y="10" width="28" height="11" rx="2.5" fill={`url(#${id("glass")})`} />
    <rect x="6" y="24" width="36" height="2.2" fill="#facc15" />
    <circle cx="13" cy="31" r="2" fill="#fff6c2" />
    <circle cx="35" cy="31" r="2" fill="#fff6c2" />
    <path d="M11 6 H37 C39 6 40.5 7 41.3 8.5 H6.7 C7.5 7 9 6 11 6 Z" fill={`url(#${id("shine")})`} />
    <path d="M12 36.5 L8 41 M36 36.5 L40 41" stroke="#475569" strokeWidth="2" strokeLinecap="round" />
  </g>
);

export default VehicleIcon;

import { useId } from "react";

export type PlaceIconKind = "hospital" | "police" | "market" | "vendor" | "place";

interface PlaceIconProps {
  kind: string | undefined;
  /** Rendered size in px (square). */
  size?: number;
  className?: string;
}

/**
 * Illustrated, lightly 3D icons for nearby essentials. Drawn as inline SVG
 * (gradients for depth, a soft ground shadow) so they stay crisp at any size
 * and need no image downloads.
 */
const PlaceIcon = ({ kind, size = 44, className }: PlaceIconProps) => {
  const uid = useId().replace(/:/g, "");
  const id = (name: string) => `${uid}-${name}`;
  const k: PlaceIconKind =
    kind === "hospital" || kind === "police" || kind === "market" || kind === "vendor" ? kind : "place";

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      className={className}
      role="img"
      aria-label={LABELS[k]}
    >
      <defs>
        <radialGradient id={id("shadow")} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#0f172a" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#0f172a" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={id("shine")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fff" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
      </defs>
      <ellipse cx="24" cy="43" rx="15" ry="3" fill={`url(#${id("shadow")})`} />
      {k === "hospital" && <Hospital id={id} />}
      {k === "police" && <Police id={id} />}
      {k === "market" && <Market id={id} />}
      {k === "vendor" && <Vendor id={id} />}
      {k === "place" && <Pin id={id} />}
    </svg>
  );
};

const LABELS: Record<PlaceIconKind, string> = {
  hospital: "Hospital",
  police: "Police station",
  market: "Market",
  vendor: "Vendor",
  place: "Place",
};

type Part = { id: (name: string) => string };

/** White clinic block with a glossy red cross badge. */
const Hospital = ({ id }: Part) => (
  <g>
    <defs>
      <linearGradient id={id("h-front")} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#ffffff" />
        <stop offset="100%" stopColor="#dbe4ee" />
      </linearGradient>
      <linearGradient id={id("h-side")} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stopColor="#c3cfdc" />
        <stop offset="100%" stopColor="#a7b6c7" />
      </linearGradient>
      <linearGradient id={id("h-cross")} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#ff6b6b" />
        <stop offset="100%" stopColor="#d62839" />
      </linearGradient>
    </defs>
    {/* side face for depth */}
    <path d="M34 14 L40 11 L40 38 L34 41 Z" fill={`url(#${id("h-side")})`} />
    {/* roof */}
    <path d="M8 14 L14 11 L40 11 L34 14 Z" fill="#eef3f8" />
    {/* front */}
    <rect x="8" y="14" width="26" height="27" rx="2" fill={`url(#${id("h-front")})`} />
    {/* windows */}
    {[11, 18, 25].map((x) => (
      <rect key={x} x={x} y="31" width="4.5" height="4" rx="1" fill="#8fb4d9" />
    ))}
    {/* door */}
    <rect x="18.5" y="35.5" width="5" height="5.5" rx="1" fill="#6b8fb5" />
    {/* cross badge */}
    <circle cx="21" cy="22" r="7.5" fill={`url(#${id("h-cross")})`} />
    <path d="M19.2 17.6h3.6v2.6h2.6v3.6h-2.6v2.6h-3.6v-2.6h-2.6v-3.6h2.6z" fill="#fff" />
    <ellipse cx="19" cy="18.6" rx="4.5" ry="2.4" fill={`url(#${id("shine")})`} />
  </g>
);

/** Navy shield badge with a gold star and a glossy rim. */
const Police = ({ id }: Part) => (
  <g>
    <defs>
      <linearGradient id={id("p-rim")} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#ffe08a" />
        <stop offset="100%" stopColor="#c99a1e" />
      </linearGradient>
      <linearGradient id={id("p-body")} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#3b6fd8" />
        <stop offset="100%" stopColor="#14306e" />
      </linearGradient>
      <linearGradient id={id("p-star")} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#fff3c4" />
        <stop offset="100%" stopColor="#f2b818" />
      </linearGradient>
    </defs>
    <path
      d="M24 4 L39 9.5 V21 C39 31 32.5 37.5 24 41 C15.5 37.5 9 31 9 21 V9.5 Z"
      fill={`url(#${id("p-rim")})`}
    />
    <path
      d="M24 7.2 L36 11.6 V21 C36 29.2 30.8 34.6 24 37.7 C17.2 34.6 12 29.2 12 21 V11.6 Z"
      fill={`url(#${id("p-body")})`}
    />
    <path
      d="M24 13.5 l2.6 5.3 5.8 .8 -4.2 4.1 1 5.8 -5.2-2.7 -5.2 2.7 1-5.8 -4.2-4.1 5.8-.8z"
      fill={`url(#${id("p-star")})`}
      stroke="#b8860b"
      strokeWidth="0.6"
      strokeLinejoin="round"
    />
    <path d="M24 7.2 L36 11.6 V17 C30 15 18 15 12 17 V11.6 Z" fill={`url(#${id("shine")})`} />
  </g>
);

/** Woven market basket with fresh produce: reads clearly even at chip size. */
const Market = ({ id }: Part) => (
  <g>
    <defs>
      <linearGradient id={id("m-basket")} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#e3a85f" />
        <stop offset="100%" stopColor="#a8652a" />
      </linearGradient>
      <linearGradient id={id("m-rim")} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#c98544" />
        <stop offset="100%" stopColor="#8a4f1d" />
      </linearGradient>
      <radialGradient id={id("m-tomato")} cx="35%" cy="35%" r="70%">
        <stop offset="0%" stopColor="#ff8a7a" />
        <stop offset="100%" stopColor="#d92b2b" />
      </radialGradient>
      <radialGradient id={id("m-orange")} cx="35%" cy="35%" r="70%">
        <stop offset="0%" stopColor="#ffd27a" />
        <stop offset="100%" stopColor="#f08a12" />
      </radialGradient>
      <radialGradient id={id("m-green")} cx="40%" cy="35%" r="70%">
        <stop offset="0%" stopColor="#8be08b" />
        <stop offset="100%" stopColor="#2f9e44" />
      </radialGradient>
    </defs>
    {/* handle */}
    <path d="M13 24 C13 9 35 9 35 24" fill="none" stroke="#8a4f1d" strokeWidth="2.6" strokeLinecap="round" />
    {/* produce */}
    <circle cx="27" cy="19.5" r="6" fill={`url(#${id("m-green")})`} />
    <path d="M27 14.5 C25 17 25 21 27 24.5 M27 14.5 C29 17 29 21 27 24.5" stroke="#237a35" strokeWidth="0.8" fill="none" />
    <circle cx="18" cy="21" r="5.2" fill={`url(#${id("m-tomato")})`} />
    <path d="M16.3 16.3 L18 17.6 L19.7 16.3 L19.2 18.3 L18 17.9 L16.8 18.3 Z" fill="#2f9e44" />
    <circle cx="33.5" cy="21.5" r="4.6" fill={`url(#${id("m-orange")})`} />
    <circle cx="16.4" cy="19.4" r="1.3" fill="#fff" opacity="0.7" />
    <circle cx="32.2" cy="20.2" r="1.1" fill="#fff" opacity="0.7" />
    {/* basket body */}
    <path d="M9 25 H39 L35.5 40.5 C35.3 41.4 34.6 42 33.7 42 H14.3 C13.4 42 12.7 41.4 12.5 40.5 Z" fill={`url(#${id("m-basket")})`} />
    {/* weave */}
    {[29.5, 34, 38.5].map((y) => (
      <path key={y} d={`M${10 + (y - 25) * 0.22} ${y} H${38 - (y - 25) * 0.22}`} stroke="#8a4f1d" strokeOpacity="0.45" strokeWidth="1" />
    ))}
    {[16, 20, 24, 28, 32].map((x) => (
      <path key={x} d={`M${x} 27 L${x + (24 - x) * 0.12} 41`} stroke="#8a4f1d" strokeOpacity="0.3" strokeWidth="1" />
    ))}
    {/* rim */}
    <rect x="7" y="22.5" width="34" height="5" rx="2.5" fill={`url(#${id("m-rim")})`} />
    <rect x="9" y="23.2" width="30" height="1.6" rx="0.8" fill={`url(#${id("shine")})`} />
  </g>
);

/** Small shop front in brand green. */
const Vendor = ({ id }: Part) => (
  <g>
    <defs>
      <linearGradient id={id("v-wall")} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#ffffff" />
        <stop offset="100%" stopColor="#e3ebe6" />
      </linearGradient>
      <linearGradient id={id("v-roof")} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#34c38f" />
        <stop offset="100%" stopColor="#0f7a55" />
      </linearGradient>
    </defs>
    <rect x="10" y="18" width="28" height="22" rx="2" fill={`url(#${id("v-wall")})`} />
    <path d="M7 11 H41 L39 20 H9 Z" fill={`url(#${id("v-roof")})`} />
    <path d="M7 11 H41 L40.4 14 H7.6 Z" fill={`url(#${id("shine")})`} />
    <rect x="13" y="24" width="10" height="8" rx="1.2" fill="#9fd8c2" />
    <rect x="26" y="24" width="8" height="16" rx="1.2" fill="#0f7a55" />
    <circle cx="32" cy="32.5" r="0.9" fill="#ffd166" />
  </g>
);

/** Generic map pin. */
const Pin = ({ id }: Part) => (
  <g>
    <defs>
      <linearGradient id={id("pin")} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#7c8ea3" />
        <stop offset="100%" stopColor="#3d4b5c" />
      </linearGradient>
    </defs>
    <path d="M24 5 C16 5 11 11 11 18 C11 28 24 40 24 40 C24 40 37 28 37 18 C37 11 32 5 24 5 Z" fill={`url(#${id("pin")})`} />
    <circle cx="24" cy="18" r="5" fill="#fff" />
    <ellipse cx="20" cy="11" rx="5" ry="2.5" fill={`url(#${id("shine")})`} />
  </g>
);

export default PlaceIcon;

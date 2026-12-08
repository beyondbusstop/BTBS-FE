/**
 * Hero illustration: a soft, light 3D city block with a live danfo route.
 * Pure SVG tilted with CSS perspective, so it's crisp at any size and costs
 * almost nothing to load.
 *
 * The route's white dashes drift along it (switched off for reduced motion
 * by the global rule in index.css).
 */

// Blocks sit between streets. Street centrelines: x = 185, 385, 565, 785
// and y = 145, 325, 495 (plus the outer ring).
const BLOCKS: Array<[number, number, number, number, "b" | "g" | "w"]> = [
  // x, y, w, h, kind (b = building lot, g = park, w = water)
  [20, 20, 150, 110, "b"], [200, 20, 170, 110, "g"], [400, 20, 150, 110, "b"], [580, 20, 190, 110, "b"], [800, 20, 180, 110, "w"],
  [20, 160, 150, 150, "b"], [200, 160, 170, 150, "b"], [400, 160, 150, 150, "g"], [580, 160, 190, 150, "b"], [800, 160, 180, 150, "b"],
  [20, 340, 150, 140, "g"], [200, 340, 170, 140, "b"], [400, 340, 150, 140, "b"], [580, 340, 190, 140, "g"], [800, 340, 180, 140, "b"],
  [20, 510, 150, 130, "b"], [200, 510, 170, 130, "b"], [400, 510, 150, 130, "b"], [580, 510, 190, 130, "b"], [800, 510, 180, 130, "g"],
];

const TOWERS: Array<[number, number, number, number]> = [
  [45, 45, 46, 52], [110, 70, 40, 40], [425, 45, 60, 48], [610, 40, 54, 70], [690, 60, 50, 50],
  [40, 190, 52, 60], [230, 190, 60, 50], [300, 240, 46, 46], [610, 200, 64, 64], [830, 190, 56, 70],
  [230, 370, 54, 60], [430, 370, 70, 50], [840, 370, 60, 56], [50, 540, 56, 60], [230, 540, 50, 56], [430, 540, 64, 52], [620, 540, 60, 60],
];

const TREES: Array<[number, number]> = [
  [230, 60], [270, 90], [320, 50], [440, 210], [480, 260], [60, 380], [110, 420], [620, 380], [700, 420], [850, 560], [900, 590],
];

const STREETS_V = [185, 385, 565, 785];
const STREETS_H = [145, 325, 495];

// Route: Ojota → Obalende → CMS, all on streets
const ROUTE = "M185 640 L185 495 L385 495 L385 325 L785 325 L785 145 L905 145";

const CityMap = () => (
    <div
      className="relative h-[320px] w-full overflow-hidden [mask-image:radial-gradient(60%_75%_at_50%_35%,#000_55%,transparent_100%)] sm:h-[460px]"
      aria-hidden="true"
    >
      <div className="absolute left-1/2 top-0 w-[1000px] -translate-x-1/2 [perspective:1600px]">
        <svg
          viewBox="0 0 1000 660"
          className="w-[1000px] origin-top [transform:rotateX(55deg)_rotateZ(-16deg)_scale(0.9)] sm:[transform:rotateX(55deg)_rotateZ(-16deg)_scale(1.05)]"
        >
          {/* Asphalt */}
          <rect width="1000" height="660" fill="#E2E5E9" />

          {BLOCKS.map(([x, y, w, h, kind], i) => (
            <g key={i}>
              {/* kerb */}
              <rect x={x - 3} y={y - 3} width={w + 6} height={h + 6} rx="12" fill="#F1F3F5" />
              <rect
                x={x}
                y={y}
                width={w}
                height={h}
                rx="10"
                fill={kind === "g" ? "#DDEFD9" : kind === "w" ? "#D6E8F5" : "#F7F8F9"}
              />
            </g>
          ))}

          {/* Lane markings */}
          <g stroke="#FFFFFF" strokeWidth="2" strokeDasharray="12 14" opacity="0.9">
            {STREETS_V.map((x) => (
              <line key={`v${x}`} x1={x} y1="0" x2={x} y2="660" />
            ))}
            {STREETS_H.map((y) => (
              <line key={`h${y}`} x1="0" y1={y} x2="1000" y2={y} />
            ))}
          </g>

          {/* Zebra crossings at a couple of junctions */}
          {[
            [385, 495],
            [785, 325],
          ].map(([cx, cy]) => (
            <g key={`z${cx}`} fill="#FFFFFF" opacity="0.85">
              {[-10, -4, 2, 8].map((dx) => (
                <rect key={dx} x={cx + dx} y={cy - 34} width="3" height="12" rx="1" />
              ))}
            </g>
          ))}

          {/* Buildings: top face + side shadow for a 3D feel */}
          {TOWERS.map(([x, y, w, h], i) => (
            <g key={i}>
              <rect x={x + 6} y={y + 8} width={w} height={h} rx="5" fill="#D9DDE2" />
              <rect x={x} y={y} width={w} height={h} rx="5" fill="#FFFFFF" stroke="#E3E6EA" />
            </g>
          ))}

          {TREES.map(([x, y], i) => (
            <g key={i}>
              <circle cx={x + 3} cy={y + 4} r="11" fill="#C9D8C4" />
              <circle cx={x} cy={y} r="11" fill="#8CCB8A" />
            </g>
          ))}

          {/* Route: base line */}
          <path d={ROUTE} fill="none" stroke="#111827" strokeWidth="14" strokeLinecap="round" strokeLinejoin="round" />

          {/* Route: moving dashes on top */}
          <path
            d={ROUTE}
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="3"
            strokeDasharray="10 12"
            className="route-dash"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Stops */}
          <circle cx="185" cy="600" r="16" fill="#FFFFFF" stroke="#111827" strokeWidth="6" />
          <circle cx="385" cy="325" r="12" fill="#FFFFFF" stroke="#111827" strokeWidth="5" />
          <circle cx="905" cy="145" r="18" fill="#0D8A74" stroke="#FFFFFF" strokeWidth="6" />
        </svg>
      </div>
    </div>
);

export default CityMap;

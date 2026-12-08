import { useEffect, useRef, useState, type ReactNode } from "react";
import { AppTabBar, AppTopBar, GuideScreen, NearbyScreen, SearchScreen, ShareScreen } from "./AppScreens";

/**
 * Features as a scroll story: a phone stays pinned on one side while each
 * feature's copy scrolls past on the other, and the phone switches to the
 * matching screen of the real app (see AppScreens.tsx).
 * On phones there's no pinning; each feature shows its own screen under the copy.
 */

// ── Phone frame ──────────────────────────────────────────────────────────────

// The screen is laid out at a real phone's width (375pt) and scaled to fit the frame
const SCREEN_W = 375;
const FRAME_W = 280;
const SCALE = FRAME_W / SCREEN_W;

const Phone = ({ children, tab, className = "" }: { children: ReactNode; tab: number; className?: string }) => (
  <div className={`relative w-[300px] rounded-[52px] bg-ink p-[10px] shadow-[0_50px_100px_-30px_rgba(17,24,39,0.55)] ring-1 ring-black/10 ${className}`}>
    {/* Decorative: the app's real UI, but nothing in it is focusable or clickable */}
    <div className="relative h-[610px] overflow-hidden rounded-[42px] bg-surface text-ink" inert aria-hidden="true">
      <div
        className="absolute left-0 top-0 origin-top-left"
        style={{ width: SCREEN_W, height: 610 / SCALE, transform: `scale(${SCALE})` }}
      >
        {/* Status bar + island */}
        <div className="relative flex items-center justify-between bg-white px-9 pb-2 pt-[18px] text-[15px] font-semibold">
          <span>8:21</span>
          <span className="absolute left-1/2 top-3 h-[35px] w-[124px] -translate-x-1/2 rounded-full bg-ink" />
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-4 rounded-[3px] bg-ink/80" />
            <span className="h-3.5 w-7 rounded-[4px] border border-ink/60 p-[2px]">
              <span className="block h-full w-3/4 rounded-[2px] bg-ink/80" />
            </span>
          </span>
        </div>
        <AppTopBar />
        <div className="relative h-full">{children}</div>
        <AppTabBar active={tab} />
        {/* Home indicator */}
        <span className="absolute bottom-2 left-1/2 h-[5px] w-36 -translate-x-1/2 rounded-full bg-ink/80" />
      </div>
    </div>
  </div>
);

// ── Content ─────────────────────────────────────────────────────────────────

const FEATURES = [
  {
    kicker: "Fares",
    title: "Know the fair fare before you board",
    body: "See the range riders actually paid on your route and how sure we are, so you carry the right cash and can tell when a price is off.",
    screen: <SearchScreen />,
    tab: 0,
  },
  {
    kicker: "Directions",
    title: "Know exactly where to stop",
    body: "Where to board, where to change and where to get off, with what each leg should cost.",
    screen: <GuideScreen />,
    tab: 1,
  },
  {
    kicker: "Safety",
    title: "Help is never far from your stop",
    body: "Hospitals, police stations and markets near every stop on your route, one tap away.",
    screen: <NearbyScreen />,
    tab: 1,
  },
  {
    kicker: "Trip sharing",
    title: "Let someone follow your trip",
    body: "Share your route, fare and arrival time with a trusted contact. They follow along live in their browser, no app needed.",
    screen: <ShareScreen />,
    tab: 1,
  },
];

const FeatureShowcase = () => {
  const [active, setActive] = useState(0);
  const steps = useRef<Array<HTMLDivElement | null>>([]);

  // The step crossing the middle of the viewport is the active one
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(Number((entry.target as HTMLElement).dataset.step));
        }
      },
      { rootMargin: "-50% 0px -50% 0px" },
    );
    steps.current.forEach((el) => el && observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <div className="grid gap-16 md:grid-cols-2 md:gap-10">
      {/* Pinned phone (tablet and up) */}
      <div className="relative hidden md:block">
        <div className="sticky top-0 flex h-dvh items-center justify-center">
          <Phone tab={FEATURES[active].tab}>
            {FEATURES.map((f, i) => (
              <div
                key={f.kicker}
                className={`absolute inset-x-0 top-0 transition-all duration-500 ease-out ${
                  i === active ? "translate-y-0 opacity-100" : i < active ? "-translate-y-4 opacity-0" : "translate-y-4 opacity-0"
                }`}
              >
                {f.screen}
              </div>
            ))}
          </Phone>
        </div>
      </div>

      {/* Scrolling copy */}
      <div className="space-y-20 md:space-y-0">
        {FEATURES.map((f, i) => (
          <div
            key={f.kicker}
            ref={(el) => {
              steps.current[i] = el;
            }}
            data-step={i}
            className="flex flex-col justify-center md:min-h-[85dvh]"
          >
            <div className={`transition-opacity duration-500 md:max-w-md ${i === active ? "md:opacity-100" : "md:opacity-25"}`}>
              <p className="text-sm font-medium text-ink-muted">{f.kicker}</p>
              <h3 className="mt-4 text-[30px] font-semibold leading-[1.08] tracking-[-0.03em] sm:text-[40px]">{f.title}</h3>
              <p className="mt-4 text-[17px] leading-relaxed text-ink-muted">{f.body}</p>
            </div>

            {/* Phones: each feature brings its own screen */}
            <div className="mt-10 flex justify-center md:hidden">
              <div className="-mb-[95px] origin-top scale-[0.85]">
                <Phone tab={f.tab}>{f.screen}</Phone>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default FeatureShowcase;

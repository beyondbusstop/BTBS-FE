import { useEffect, useState } from "react";
import { ArrowRight } from "lucide-react";

/**
 * Loud landing hero: a big black stage, danfo-yellow accents, a word that keeps
 * swapping, a few tilted cards bobbing around the headline, and two bus-stop
 * marquees crossing under it like tape.
 */

const WORDS = ["board", "enter danfo", "pay conductor", "hit Ojota", "drop for CMS"];

const STOPS = [
  "Ojota", "Obalende", "CMS", "Ikeja Along", "Oshodi", "Yaba", "Lekki Phase 1", "Mile 2",
  "Berger", "Egbeda", "Ketu", "Costain", "Ajah", "Iyana Ipaja", "Maryland", "Ojuelegba",
];

// Road behind the hero: enters bottom-left, bends under the headline, exits top-right
const ROAD = "M-100 760 C 250 700, 300 470, 600 470 S 980 260, 1320 120";

const RotatingWord = () => {
  const [i, setI] = useState(0);
  useEffect(() => {
    const id = window.setInterval(() => setI((n) => (n + 1) % WORDS.length), 2200);
    return () => window.clearInterval(id);
  }, []);
  return (
    <span className="relative inline-block whitespace-nowrap">
      <span
        aria-hidden="true"
        className="absolute inset-x-[-0.12em] inset-y-[0.08em] -skew-x-6 rounded-[0.18em] bg-accent"
      />
      <span key={i} className="word-in relative inline-block px-[0.04em] text-ink">
        {WORDS[i]}
      </span>
      <span className="sr-only">board</span>
    </span>
  );
};

const Sticker = ({
  className,
  tilt,
  bob,
  children,
}: {
  className: string;
  tilt: number;
  bob: number;
  children: React.ReactNode;
}) => (
  <div
    className={`sticker absolute z-10 hidden xl:block ${className}`}
    style={{ "--tilt": `${tilt}deg`, "--bob": `${bob}s` } as React.CSSProperties}
  >
    {children}
  </div>
);

/** The fare as a torn bus ticket: route on top, fare and a confidence stamp below the tear. */
const FareSticker = () => (
  <div className="relative w-[264px] text-left text-ink drop-shadow-[0_28px_36px_rgba(0,0,0,0.55)]">
    {/* Top half */}
    <div className="rounded-t-[18px] bg-white px-5 pb-4 pt-4">
      <div className="flex items-center justify-between">
        <span className="rounded-[4px] bg-accent px-1.5 py-0.5 text-[10px] font-black uppercase tracking-[0.14em]">Danfo</span>
        <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink-muted">One way</span>
      </div>
      <div className="mt-4 flex items-end justify-between gap-2">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink-muted">From</p>
          <p className="text-[26px] font-black uppercase leading-none tracking-[-0.03em]">Ojota</p>
        </div>
        <svg viewBox="0 0 40 12" className="mb-1.5 h-3 w-10 shrink-0 text-ink" aria-hidden="true">
          <path d="M0 6h34M29 1l6 5-6 5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <div className="text-right">
          <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink-muted">To</p>
          <p className="text-[26px] font-black uppercase leading-none tracking-[-0.03em]">CMS</p>
        </div>
      </div>
      <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.14em] text-ink-muted">Change at Obalende</p>
    </div>

    {/* Tear line with punched notches */}
    <div className="relative h-0 bg-white">
      <span className="absolute -left-2.5 -top-2.5 h-5 w-5 rounded-full bg-ink" />
      <span className="absolute -right-2.5 -top-2.5 h-5 w-5 rounded-full bg-ink" />
      <span className="absolute inset-x-4 top-0 border-t-2 border-dashed border-ink/15" />
    </div>

    {/* Stub */}
    <div className="relative flex items-center justify-between rounded-b-[18px] bg-white px-5 pb-4 pt-4">
      <div>
        <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink-muted">Fare</p>
        <p className="text-[30px] font-black leading-none tracking-[-0.04em]">₦600–700</p>
      </div>
      <div className="-rotate-12 rounded-md border-2 border-brand-600 px-2 py-1 text-center text-brand-600">
        <p className="text-[15px] font-black leading-none">81%</p>
        <p className="mt-0.5 text-[8px] font-bold uppercase tracking-[0.16em]">Sure</p>
      </div>
    </div>
  </div>
);

const Marquee = ({ reverse = false, className = "" }: { reverse?: boolean; className?: string }) => (
  <div className={`overflow-hidden py-3 ${className}`} aria-hidden="true">
    <div className={`marquee-track ${reverse ? "reverse" : ""}`}>
      {[0, 1].map((copy) => (
        <div key={copy} className="flex shrink-0 items-center">
          {STOPS.map((stop) => (
            <span key={stop} className="flex items-center whitespace-nowrap px-5 text-2xl font-black uppercase tracking-tight sm:text-3xl">
              {stop}
              <span className="ml-10 text-xl">✦</span>
            </span>
          ))}
        </div>
      ))}
    </div>
  </div>
);

const LandingHero = () => (
  <section className="relative pb-24 sm:pb-32">
    <div className="relative mx-3 overflow-hidden rounded-[36px] bg-ink text-white sm:mx-5 sm:rounded-[48px]">
      {/* Backdrop: one wide road sweeping across the stage, plus a little film grain */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <svg viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full">
          <path d={ROAD} fill="none" stroke="#2A3245" strokeWidth="158" strokeLinecap="round" />
          <path d={ROAD} fill="none" stroke="#1A2131" strokeWidth="150" strokeLinecap="round" />
          <path d={ROAD} fill="none" stroke="#FFC72C" strokeWidth="5" strokeDasharray="24 20" opacity="0.55" />
        </svg>
        <div className="absolute inset-0 opacity-[0.18] mix-blend-overlay [background-image:url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%22160%22 height=%22160%22><filter id=%22n%22><feTurbulence type=%22fractalNoise%22 baseFrequency=%220.9%22 numOctaves=%222%22 stitchTiles=%22stitch%22/></filter><rect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23n)%22/></svg>')]" />
      </div>

      <Sticker className="left-[3%] top-[34%]" tilt={-8} bob={6.5}>
        <FareSticker />
      </Sticker>
      <div className="stagger relative mx-auto flex max-w-5xl flex-col items-center px-5 pb-28 pt-14 text-center sm:pb-36 sm:pt-24">
        <h1 className="text-[52px] font-black leading-[0.92] tracking-[-0.045em] sm:text-[96px] lg:text-[120px]">
          Know the fare
          <br />
          <span className="text-white/45">before you</span>
          <br />
          <RotatingWord />
        </h1>

        <p className="mt-8 max-w-md text-[17px] leading-relaxed text-white/70 sm:text-lg">
          Real fares Lagos riders actually paid, how sure we are, and exactly where to drop. Carry the right cash.
        </p>

        <div className="mt-9 flex flex-col items-center gap-3 sm:flex-row">
          <a
            href="#plan"
            className="group inline-flex items-center gap-2 rounded-full bg-accent px-8 py-4 text-base font-bold text-ink shadow-[0_15px_40px_-10px_rgba(255,199,44,0.8)] transition hover:-translate-y-0.5 hover:shadow-[0_20px_50px_-10px_rgba(255,199,44,0.9)]"
          >
            Find a route
            <ArrowRight className="h-5 w-5 transition group-hover:translate-x-1" />
          </a>
          <a
            href="#business"
            className="rounded-full px-6 py-4 text-[15px] font-semibold text-white/80 ring-1 ring-white/20 transition hover:bg-white/10 hover:text-white"
          >
            I run a business
          </a>
        </div>

        {/* Phones and tablets: the fare card sits under the buttons */}
        <div className="mt-12 xl:hidden">
          <div className="-rotate-3">
            <FareSticker />
          </div>
        </div>
      </div>
    </div>

    {/* Two bus-stop tapes crossing over the bottom of the stage */}
    <div className="pointer-events-none absolute inset-x-0 bottom-6 sm:bottom-10">
      <Marquee reverse className="-mx-4 -rotate-2 bg-ink text-white/90" />
      <Marquee className="-mx-4 -mt-7 rotate-[2.5deg] bg-accent text-ink shadow-[0_20px_40px_-20px_rgba(0,0,0,0.5)]" />
    </div>
  </section>
);

export default LandingHero;

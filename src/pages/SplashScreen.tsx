import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { ArrowRight, ArrowUpRight, Check, Menu, X } from "lucide-react";
import { useAuth } from "../contexts/AuthContext";
import RouteSearchBox from "../components/RouteSearchBox";
import Reveal from "../components/Reveal";
import LandingHero from "../components/landing/LandingHero";
import FeatureShowcase from "../components/landing/FeatureShowcase";
import { buildSearchParams } from "../lib/search";
import type { LocationPlace } from "../types/routes";

// Design reference: light, monochrome mobility landing (Dribbble "Ride Sharing
// App Landing Page"): centred headline, black pill CTA, soft 3D city map with a
// route and a floating trip card. Grey panels and lots of white space below.

const NAV = [
  { href: "#plan", label: "Plan a trip" },
  { href: "#features", label: "Features" },
  { href: "#confidence", label: "How fares work" },
  { href: "#business", label: "Business" },
];

const Container = ({ children, className = "" }: { children: React.ReactNode; className?: string }) => (
  <div className={`mx-auto w-full max-w-6xl px-5 sm:px-8 ${className}`}>{children}</div>
);

const PillLink = ({ to, children, light = false }: { to: string; children: React.ReactNode; light?: boolean }) => (
  <Link
    to={to}
    className={`inline-flex items-center justify-center gap-2 rounded-full px-6 py-3.5 text-[15px] font-medium transition ${
      light ? "bg-white text-ink ring-1 ring-line hover:ring-ink-faint" : "bg-ink text-white shadow-[0_10px_30px_-10px_rgba(17,24,39,0.6)] hover:bg-black"
    }`}
  >
    {children}
  </Link>
);

const SectionTitle = ({ kicker, title, sub }: { kicker: string; title: string; sub?: string }) => (
  <div className="mx-auto max-w-2xl text-center">
    <p className="text-sm font-medium text-ink-muted">{kicker}</p>
    <h2 className="mt-3 text-[32px] font-semibold leading-[1.1] tracking-[-0.02em] text-ink sm:text-[44px]">{title}</h2>
    {sub && <p className="mt-4 text-[17px] leading-relaxed text-ink-muted">{sub}</p>}
  </div>
);

const SplashScreen = () => {
  const navigate = useNavigate();
  const { isAuthenticated, session } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  if (isAuthenticated) {
    return <Navigate to={session?.role === "business" ? "/vendor/home" : "/home"} replace />;
  }

  // Searching needs no account (PRD): straight to results
  const handleSearch = (origin: LocationPlace, destination: LocationPlace) => {
    navigate(`/search?${buildSearchParams(origin, destination).toString()}`, { state: { origin, destination } });
  };

  return (
    <div className="min-h-dvh bg-white text-ink antialiased">
      {/* ── Navigation ─────────────────────────────────────────────────── */}
      <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-xl safe-top">
        <Container className="flex h-16 items-center justify-between sm:h-20">
          <Link to="/" className="flex items-center gap-2" aria-label="Beyond the Bus Stop home">
            <img src="/icons/logo-mark.svg" alt="" className="h-7 w-7" />
            <span className="text-[17px] font-semibold tracking-tight">BTBS</span>
          </Link>

          <nav className="hidden items-center gap-8 md:flex" aria-label="Main">
            {NAV.map((item) => (
              <a key={item.href} href={item.href} className="text-sm text-ink-soft transition hover:text-ink">
                {item.label}
              </a>
            ))}
          </nav>

          <div className="hidden items-center gap-5 md:flex">
            <Link to="/auth/login" className="text-sm font-medium text-ink-soft hover:text-ink">
              Log in
            </Link>
            <Link to="/auth/role-select" className="rounded-full bg-ink px-5 py-2.5 text-sm font-medium text-white hover:bg-black">
              Sign up
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            className="-mr-2 rounded-full p-2 md:hidden"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </Container>

        {menuOpen && (
          <div className="border-t border-line bg-white md:hidden">
            <Container className="flex flex-col py-2">
              {NAV.map((item) => (
                <a key={item.href} href={item.href} onClick={() => setMenuOpen(false)} className="py-3.5 text-[17px] text-ink">
                  {item.label}
                </a>
              ))}
              <div className="mb-3 mt-2 grid grid-cols-2 gap-3">
                <Link to="/auth/login" className="rounded-full py-3 text-center font-medium ring-1 ring-line">
                  Log in
                </Link>
                <Link to="/auth/role-select" className="rounded-full bg-ink py-3 text-center font-medium text-white">
                  Sign up
                </Link>
              </div>
            </Container>
          </div>
        )}
      </header>

      <main>
        {/* ── Hero ───────────────────────────────────────────────────────── */}
        <LandingHero />

        {/* ── Plan a trip ────────────────────────────────────────────────── */}
        <section id="plan" className="scroll-mt-24 py-20 sm:py-28">
          <Container>
            <Reveal><SectionTitle kicker="Plan a trip" title="Where are you going?" sub="Free, and you don't need an account to search." /></Reveal>
            <div className="mx-auto mt-10 max-w-xl rounded-[28px] bg-surface p-3 sm:p-4">
              <div className="rounded-[22px] bg-white p-1 ring-1 ring-black/5">
                <RouteSearchBox onSearch={handleSearch} />
              </div>
            </div>
          </Container>
        </section>

        {/* ── Features ───────────────────────────────────────────────────── */}
        <section id="features" className="scroll-mt-24 pb-20 sm:pb-28">
          <Container>
            <Reveal className="mb-12 grid gap-6 md:mb-16 md:grid-cols-2 md:items-end">
              <div>
                <p className="text-sm font-medium text-ink-muted">Features</p>
                <h2 className="mt-3 text-[32px] font-semibold leading-[1.05] tracking-[-0.03em] sm:text-[48px]">
                  Everything you need before you step out
                </h2>
              </div>
              <p className="max-w-md text-[17px] leading-relaxed text-ink-muted md:justify-self-end">
                Fares, stops and safety for danfo and keke routes across Lagos, from the riders who take them every day.
              </p>
            </Reveal>
            <FeatureShowcase />
          </Container>
        </section>

        {/* ── Confidence ─────────────────────────────────────────────────── */}
        <section id="confidence" className="scroll-mt-24 border-t border-line py-20 sm:py-28">
          <Container className="grid items-center gap-12 md:grid-cols-2">
            <Reveal>
              <p className="text-sm font-medium text-ink-muted">How fares work</p>
              <h2 className="mt-3 text-[32px] font-semibold leading-[1.1] tracking-[-0.02em] sm:text-[44px]">
                Prices from riders, not guesses
              </h2>
              <p className="mt-4 text-[17px] leading-relaxed text-ink-muted">
                After a trip, riders confirm what they paid. Each route gets a confidence score from how closely those
                fares agree, how many riders confirmed and how recently.
              </p>
              <ul className="mt-6 space-y-3 text-[15px]">
                {["Updated the moment someone confirms", "One confirmation per rider per route, to stop gaming", "Outliers can't drag the range"].map((line) => (
                  <li key={line} className="flex items-center gap-3">
                    <Check className="h-4 w-4 text-brand-600" /> {line}
                  </li>
                ))}
              </ul>
            </Reveal>

            <Reveal delay={120} className="rounded-[28px] bg-surface p-3">
              {[
                { level: "High", note: "Many recent riders agree", score: 81, bar: "bg-brand-600" },
                { level: "Medium", note: "A good guide; carry a little extra", score: 55, bar: "bg-ink-soft" },
                { level: "Unconfirmed", note: "Be the first to confirm", score: 12, bar: "bg-ink-faint" },
              ].map((row) => (
                <div key={row.level} className="m-1 rounded-2xl bg-white p-5 ring-1 ring-black/5">
                  <div className="flex items-baseline justify-between">
                    <p className="font-semibold">{row.level}</p>
                    <p className="text-sm text-ink-muted">{row.score}/100</p>
                  </div>
                  <div className="mt-3 h-1.5 rounded-full bg-line">
                    <div className={`h-1.5 rounded-full ${row.bar}`} style={{ width: `${row.score}%` }} />
                  </div>
                  <p className="mt-2 text-sm text-ink-muted">{row.note}</p>
                </div>
              ))}
            </Reveal>
          </Container>
        </section>

        {/* ── Business ───────────────────────────────────────────────────── */}
        <section id="business" className="scroll-mt-24 pb-20 sm:pb-28">
          <Container>
            <Reveal className="grid gap-10 rounded-[32px] bg-surface p-8 sm:p-14 md:grid-cols-[1.3fr_1fr] md:items-center">
              <div>
                <p className="text-sm font-medium text-ink-muted">For local businesses</p>
                <h2 className="mt-3 text-[32px] font-semibold leading-[1.1] tracking-[-0.02em] sm:text-[44px]">
                  Be found by the commuters passing your door
                </h2>
                <p className="mt-4 max-w-lg text-[17px] leading-relaxed text-ink-muted">
                  Boosted Placement shows your shop first to riders on nearby routes, clearly labelled, with views and
                  reach you can track.
                </p>
                <div className="mt-8 flex flex-wrap gap-3">
                  <PillLink to="/auth/vendor/register">
                    Start a free week <ArrowRight className="h-4 w-4" />
                  </PillLink>
                  <PillLink to="/auth/login" light>
                    Business log in
                  </PillLink>
                </div>
              </div>
              <div className="rounded-3xl bg-white p-7 ring-1 ring-black/5">
                <p className="text-sm text-ink-muted">Boosted Placement</p>
                <p className="mt-2 text-5xl font-semibold tracking-tight">
                  ₦1,500<span className="text-base font-normal text-ink-muted"> /week</span>
                </p>
                <ul className="mt-6 space-y-3 text-[15px]">
                  {["First week free", "Top of nearby results", "Views and reach analytics", "Secure payment with Paystack"].map((perk) => (
                    <li key={perk} className="flex items-center gap-3">
                      <Check className="h-4 w-4 text-brand-600" /> {perk}
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
          </Container>
        </section>

        {/* ── Closing CTA ────────────────────────────────────────────────── */}
        <section className="px-3 pb-16 sm:px-5 sm:pb-24">
          <div className="relative overflow-hidden rounded-[36px] bg-accent px-6 py-20 text-center text-ink sm:rounded-[48px] sm:py-28">
            <div className="pointer-events-none absolute inset-0 opacity-[0.12] [background-image:radial-gradient(#111827_1.5px,transparent_1.5px)] [background-size:22px_22px]" aria-hidden="true" />
            <div className="relative">
              <h2 className="text-[48px] font-black leading-[0.92] tracking-[-0.045em] sm:text-[96px]">
                Your next trip
                <br />
                starts <span className="inline-block -rotate-3 rounded-2xl bg-ink px-4 text-accent">here.</span>
              </h2>
              <div className="mt-10 flex justify-center">
                <Link
                  to="/auth/commuter/register"
                  className="group inline-flex items-center gap-2 rounded-full bg-ink px-8 py-4 text-base font-bold text-white shadow-[0_15px_40px_-12px_rgba(17,24,39,0.8)] transition hover:-translate-y-0.5"
                >
                  Create a free account
                  <ArrowUpRight className="h-5 w-5 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </Link>
              </div>
              <p className="mt-5 text-sm font-medium text-ink/70">Add it to your home screen and it works like an app.</p>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-line py-10 safe-bottom">
        <Container className="flex flex-col gap-4 text-sm text-ink-muted sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2 text-ink">
            <img src="/icons/logo-mark.svg" alt="" className="h-6 w-6" />
            <span className="font-semibold">Beyond the Bus Stop</span>
          </div>
          <div className="flex flex-wrap gap-x-6 gap-y-2">
            <a href="#plan" className="hover:text-ink">Plan a trip</a>
            <a href="#business" className="hover:text-ink">Advertise</a>
            <Link to="/auth/login" className="hover:text-ink">Log in</Link>
            <span>© {new Date().getFullYear()} BTBS</span>
          </div>
        </Container>
      </footer>
    </div>
  );
};

export default SplashScreen;

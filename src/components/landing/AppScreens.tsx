import { ArrowRight, Bell, Bookmark, Clock, Coins, Home, Share2, TrendingUp, User, Waypoints } from "lucide-react";
import RouteCard from "../RouteCard";
import ConfidenceBadge from "../ConfidenceBadge";
import PlaceIcon from "../PlaceIcon";
import BackButton from "../BackButton";
import type { Route } from "../../types/routes";

/**
 * The app's own screens, laid out as they appear on a phone, for the landing
 * page's feature story. They use the app's real components (RouteCard,
 * ConfidenceBadge, PlaceIcon, BackButton) and copy the phone markup of the
 * pages they come from, with sample data and no network calls:
 *   SearchScreen  ← pages/commuter/SearchResults
 *   GuideScreen   ← pages/commuter/RouteDetails (fare summary + guidance)
 *   NearbyScreen  ← components/NearbyEssentialsSection
 *   ShareScreen   ← pages/commuter/ShareTrip (live sharing)
 * When those pages change, update these to match.
 */

const hoursAgo = (h: number) => new Date(Date.now() - h * 3_600_000).toISOString();

const SAMPLE_ROUTES: Route[] = [
  {
    _id: "sample-1",
    origin: "Ojota",
    destination: "CMS",
    vehicleType: "bus",
    fareLow: 600,
    fareHigh: 700,
    confidenceLevel: "High",
    totalConfirmations: 23,
    lastConfirmedAt: hoursAgo(2),
  },
  {
    _id: "sample-2",
    origin: "Ojota",
    destination: "Obalende",
    vehicleType: "bus",
    fareLow: 500,
    fareHigh: 600,
    confidenceLevel: "Medium",
    totalConfirmations: 6,
    lastConfirmedAt: hoursAgo(26),
  },
  {
    _id: "sample-3",
    origin: "Obalende",
    destination: "CMS",
    vehicleType: "keke",
    fareLow: 200,
    fareHigh: 200,
    confidenceLevel: "High",
    totalConfirmations: 11,
    lastConfirmedAt: hoursAgo(5),
  },
];

const noop = () => {};

// ── App chrome ──────────────────────────────────────────────────────────────

/** Slim phone header from BottomNavBar: logo + notifications bell. */
export const AppTopBar = () => (
  <div className="flex h-16 items-center justify-between border-b border-line/80 bg-white/85 px-4">
    <span className="flex items-center gap-2">
      <img src="/icons/logo-mark.svg" alt="" className="h-7 w-7" />
      <span className="text-[17px] font-semibold tracking-tight text-ink">BTBS</span>
    </span>
    <span className="relative flex h-10 w-10 items-center justify-center text-ink-soft">
      <Bell className="h-5 w-5" />
      <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-danger ring-2 ring-white" />
    </span>
  </div>
);

const TABS = [
  { label: "Home", Icon: Home },
  { label: "Routes", Icon: Waypoints },
  { label: "Saved", Icon: Bookmark },
  { label: "Profile", Icon: User },
];

/** Floating glass tab bar from BottomNavBar. */
export const AppTabBar = ({ active }: { active: number }) => (
  <div className="absolute inset-x-4 bottom-5">
    <div className="glass-bar relative grid h-[62px] grid-cols-4 rounded-full p-1">
      <span
        aria-hidden="true"
        className="glass-lens absolute inset-y-1 left-1 w-[calc((100%-0.5rem)/4)] rounded-full transition-transform duration-500 ease-[cubic-bezier(0.32,1.4,0.5,1)]"
        style={{ transform: `translateX(${active * 100}%)` }}
      />
      {TABS.map(({ label, Icon }, i) => (
        <span
          key={label}
          className={`relative z-10 flex flex-col items-center justify-center gap-0.5 text-[10.5px] font-medium transition-colors duration-300 ${
            i === active ? "text-ink" : "text-ink-soft/80"
          }`}
        >
          <Icon className="h-[22px] w-[22px]" />
          {label}
        </span>
      ))}
    </div>
  </div>
);

// ── Screens ─────────────────────────────────────────────────────────────────

export const SearchScreen = () => (
  <div className="flex flex-col gap-3 px-4 pt-5">
    <div className="flex items-center gap-2">
      <BackButton tabIndex={-1} className="-ml-1" />
      <div className="min-w-0">
        <p className="flex items-center gap-1.5 text-lg font-semibold text-ink">
          Ojota <ArrowRight className="h-4 w-4 text-ink-faint" /> CMS
        </p>
        <p className="text-xs text-ink-muted">3 routes found</p>
      </div>
    </div>
    <RouteCard route={SAMPLE_ROUTES[0]} onSelect={noop} variant="search" className="p-4!" />
    <RouteCard route={SAMPLE_ROUTES[1]} onSelect={noop} />
    <RouteCard route={SAMPLE_ROUTES[2]} onSelect={noop} />
  </div>
);

export const GuideScreen = () => (
  <div className="flex flex-col gap-3 px-4 pt-5">
    <div className="flex items-center justify-between">
      <span className="flex items-center gap-2">
        <BackButton tabIndex={-1} className="-ml-1" />
        <span className="text-lg font-semibold text-ink">Route Details</span>
      </span>
      <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-neutral-200 bg-white">
        <Share2 className="h-4 w-4 text-brand-700" />
      </span>
    </div>

    <section className="flex flex-col gap-3 rounded-2xl border border-neutral-200/80 bg-white p-5 shadow-xs">
      <div className="flex flex-col gap-1 border-b border-neutral-100 pb-3">
        <ConfidenceBadge level="High" confirmations={23} />
        <p className="m-0 flex items-center gap-2 text-xl font-bold text-ink">
          Ojota <ArrowRight className="h-5 w-5 text-ink-faint" /> CMS
        </p>
        <span className="flex items-center gap-1.5 text-xs text-ink-muted">
          <Clock className="h-3.5 w-3.5 text-brand-700" /> Confirmed 2h ago
        </span>
      </div>
      <div className="grid grid-cols-2 gap-3 rounded-xl border border-black/5 bg-surface p-3">
        <div className="flex flex-col">
          <span className="flex items-center gap-1 text-[10px] font-bold text-ink-muted">
            <Coins className="h-3 w-3 text-brand-600" /> Estimated Fare
          </span>
          <span className="text-lg font-black text-ink">₦600 – ₦700</span>
        </div>
        <div className="flex flex-col border-l border-neutral-200/80 pl-3">
          <span className="flex items-center gap-1 text-[10px] font-bold text-ink-muted">
            <TrendingUp className="h-3 w-3 text-brand-700" /> Avg. Confirmed
          </span>
          <span className="text-lg font-black text-brand-700">₦650</span>
        </div>
      </div>
    </section>

    <section className="flex flex-col gap-3 rounded-2xl border border-neutral-200/80 bg-white p-4 shadow-xs">
      <div className="flex items-center justify-between">
        <p className="m-0 text-sm font-bold text-ink-muted">Boarding & Drop-Off Guidance</p>
        <span className="rounded bg-surface px-2 py-0.5 text-[10px] font-semibold text-ink-soft">Step-by-Step</span>
      </div>
      <div className="flex flex-col pl-1">
        {[
          { n: "1", dot: "bg-brand-700 text-brand-100", line: "bg-brand-700/30", label: "Boarding Point", labelColor: "text-brand-700", place: "Ojota Bus Stop", note: "Catch bus here towards CMS" },
          { n: "2", dot: "bg-brand-600 text-white", line: "bg-neutral-300", label: "Transfer Junction", labelColor: "text-brand-700", place: "Obalende", note: "Corridor connection / interchange point" },
          { n: "3", dot: "bg-ink text-white", line: "", label: "Drop-Off / Final Stop", labelColor: "text-ink-muted", place: "CMS", note: "Destination bus stop & terminal area" },
        ].map((s) => (
          <div key={s.n} className={`flex items-start gap-3 ${s.line ? "pb-3" : ""}`}>
            <div className="flex flex-col items-center self-stretch">
              <div className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold shadow-xs ${s.dot}`}>{s.n}</div>
              {s.line && <div className={`my-1 min-h-4 w-0.5 flex-1 ${s.line}`} />}
            </div>
            <div className="flex flex-col">
              <span className={`text-[11px] font-bold ${s.labelColor}`}>{s.label}</span>
              <span className="text-sm font-bold text-ink">{s.place}</span>
              <span className="text-xs text-ink-muted">{s.note}</span>
            </div>
          </div>
        ))}
      </div>
    </section>
  </div>
);

const NEARBY = [
  { kind: "hospital", bg: "bg-linear-to-br from-rose-50 to-white", name: "Lagos Island General Hospital", address: "Broad Street, Lagos Island", distance: "0.4", open: true },
  { kind: "police", bg: "bg-linear-to-br from-blue-50 to-white", name: "Police Station", address: "Obalende Road", distance: "1.1", open: undefined },
  { kind: "market", bg: "bg-linear-to-br from-amber-50 to-white", name: "Obalende Market", address: "Obalende, Lagos Island", distance: "0.9", open: true },
];

export const NearbyScreen = () => (
  <div className="flex flex-col gap-3 px-4 pt-5">
    <div className="flex items-center justify-between">
      <div>
        <span className="text-[10px] font-bold text-brand-300">Safety & Surroundings</span>
        <p className="m-0 text-base font-bold leading-tight text-ink">Nearby Essentials Along Route</p>
      </div>
      <span className="shrink-0 rounded-full bg-surface px-2.5 py-1 text-xs font-semibold text-ink-soft ring-1 ring-black/5">
        12 Found
      </span>
    </div>
    <div className="-mr-4 flex items-center gap-2 overflow-hidden pb-1">
      <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-brand-700 px-3 py-1.5 text-xs font-semibold text-white shadow-xs">
        All Essentials
      </span>
      {[
        ["hospital", "Hospitals"],
        ["police", "Police Stations"],
        ["market", "Markets"],
      ].map(([kind, label]) => (
        <span key={kind} className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-neutral-200 bg-white px-3 py-1.5 text-xs font-semibold text-ink-soft">
          <PlaceIcon kind={kind} size={18} />
          {label}
        </span>
      ))}
    </div>
    {NEARBY.map((p) => (
      <article key={p.name} className="flex items-start gap-3 rounded-xl border border-neutral-100 bg-white p-3.5 shadow-xs">
        <div className={`flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-black/5 shadow-2xs ${p.bg}`}>
          <PlaceIcon kind={p.kind} size={38} />
        </div>
        <div className="flex min-w-0 flex-1 flex-col">
          <span className="truncate text-xs font-bold text-ink">{p.name}</span>
          <span className="truncate text-[11px] text-ink-muted">{p.address}</span>
          <div className="mt-1 flex items-center gap-2 text-[11px] font-medium text-ink-soft">
            <span className="font-bold text-brand-700">{p.distance} km away</span>
            {p.open && <span className="font-semibold text-brand-600">• Open Now</span>}
          </div>
        </div>
      </article>
    ))}
  </div>
);

// Icons copied from pages/commuter/ShareTrip so the screen matches it exactly
const ClockIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="12" cy="12" r="10" />
    <path d="M12 6v6l4 2" />
  </svg>
);
const FareIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="2" y="6" width="20" height="12" rx="2" />
    <circle cx="12" cy="12" r="2" />
  </svg>
);
const ShieldIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" stroke="none" aria-hidden="true">
    <path d="M12 2L4 6v6c0 5.25 3.5 10.15 8 11 4.5-.85 8-5.75 8-11V6l-8-4z" />
  </svg>
);
const WhatsAppIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
  </svg>
);

export const ShareScreen = () => (
  <div className="flex flex-col gap-3 px-4 pt-5">
    <div className="flex items-center gap-2">
      <BackButton tabIndex={-1} className="-ml-1" />
      <div>
        <p className="m-0 text-base font-semibold text-ink">Share Trip</p>
        <p className="m-0 text-xs text-ink-muted">Let someone follow your journey</p>
      </div>
    </div>

    <div className="flex flex-col gap-4 rounded-2xl bg-brand-500 p-5">
      <div className="flex items-start justify-between gap-2">
        <div className="flex flex-col gap-1">
          <span className="text-[10px] font-bold text-brand-700">Active Trip</span>
          <div className="flex items-center gap-2 text-lg font-bold text-white">
            <span>Ojota</span>
            <span className="text-white/60">→</span>
            <span>CMS</span>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-1 rounded-full bg-ink px-3 py-1.5 text-xs font-semibold text-white">
          <ClockIcon />
          <span>8:21 AM</span>
        </div>
      </div>
      <div className="flex items-center gap-2 text-sm font-medium text-white/90">
        <FareIcon />
        <span>
          Est. Fare: <span className="font-bold">₦600 – ₦700</span>
        </span>
      </div>
      <div className="flex w-fit items-center gap-2 rounded-full bg-white/20 px-3 py-1.5 text-xs font-bold text-white">
        <span className="h-2 w-2 animate-pulse rounded-full bg-white" />
        Live — Tracking Active
      </div>
    </div>

    <div className="flex items-start gap-3 rounded-xl bg-brand-700 p-4 text-white">
      <span className="mt-0.5 shrink-0 text-brand-100">
        <ShieldIcon />
      </span>
      <p className="m-0 text-xs leading-relaxed text-white/90">
        Your trip is live. Share the link via WhatsApp or copy it to send through any channel.
      </p>
    </div>

    <section className="flex flex-col gap-3 rounded-2xl border border-black/5 bg-white p-5">
      <p className="m-0 text-xs font-semibold text-ink-muted">Your Live Tracking Link</p>
      <div className="truncate rounded-xl border border-black/5 bg-surface px-4 py-3 font-mono text-xs text-ink-soft">
        btbs.tomisin.site/trip/7f3k2q
      </div>
      <div className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#25D366] px-5 py-3.5 text-sm font-bold text-white shadow-sm">
        <WhatsAppIcon />
        Share on WhatsApp
      </div>
    </section>
  </div>
);

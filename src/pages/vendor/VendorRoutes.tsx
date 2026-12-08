import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Plus, Search, X } from "lucide-react";
import {
  BottomNavBar,
  PrimaryButton,
  CreateRouteModal,
  RouteCard,
  Toast,
  VENDOR_NAV_ITEMS,
} from "../../components";
import VehicleIcon, { vehicleLabel } from "../../components/VehicleIcon";
import { useAuth } from "../../contexts/AuthContext";
import { useRoutes } from "../../hooks/useRoutes";
import { useSafeTimeout } from "../../hooks/useSubscription";
import { getRoutePlaceName, type Route } from "../../types/routes";

type VehicleFilter = "all" | Route["vehicleType"];

/** Bus-stop illustration for the empty state. */
const EmptyIllustration = () => (
  <svg width="168" height="112" viewBox="0 0 168 112" aria-hidden="true">
    <defs>
      <linearGradient id="routes-empty-sign" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#34c38f" />
        <stop offset="100%" stopColor="#0f7a55" />
      </linearGradient>
      <radialGradient id="routes-empty-ground" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#0f172a" stopOpacity="0.14" />
        <stop offset="100%" stopColor="#0f172a" stopOpacity="0" />
      </radialGradient>
    </defs>
    <ellipse cx="84" cy="100" rx="74" ry="7" fill="url(#routes-empty-ground)" />
    {/* road dashes */}
    <path d="M14 100 H154" stroke="#e5e7eb" strokeWidth="3" strokeDasharray="10 8" strokeLinecap="round" />
    {/* stop pole + sign */}
    <rect x="31" y="34" width="3" height="64" rx="1.5" fill="#64748b" />
    <rect x="18" y="14" width="29" height="24" rx="6" fill="url(#routes-empty-sign)" />
    <path d="M25 22 h15 v8 h-15z" fill="none" stroke="#fff" strokeWidth="2" strokeLinejoin="round" />
    <circle cx="28" cy="33" r="1.6" fill="#fff" />
    <circle cx="37" cy="33" r="1.6" fill="#fff" />
    {/* danfo pulling in */}
    <g transform="translate(62 46) scale(1.7)">
      <path d="M5 33 V19 C5 15.5 7 13 10.5 13 H33 C36 13 38 14.5 39.5 17.5 L43 25 V33 C43 35 42 36 40 36 H8 C6 36 5 35 5 33 Z" fill="#fbc531" />
      <rect x="5" y="27.5" width="38" height="2.6" fill="#1f2937" />
      <rect x="8" y="16" width="7" height="7.5" rx="1.4" fill="#bcdcf5" />
      <rect x="17" y="16" width="7" height="7.5" rx="1.4" fill="#bcdcf5" />
      <rect x="26" y="16" width="7" height="7.5" rx="1.4" fill="#bcdcf5" />
      <path d="M35 16 H37.5 C38.3 16 38.9 16.4 39.3 17.1 L42 23.5 H35 Z" fill="#bcdcf5" />
      <circle cx="13" cy="36" r="4" fill="#1f2937" />
      <circle cx="35" cy="36" r="4" fill="#1f2937" />
      <circle cx="13" cy="36" r="1.7" fill="#cbd5e1" />
      <circle cx="35" cy="36" r="1.7" fill="#cbd5e1" />
    </g>
  </svg>
);

/**
 * Routes: every route riders have added, with the fares they paid.
 * Search narrows the list by stop; chips narrow it by vehicle.
 */
const VendorRoutes = () => {
  const navigate = useNavigate();
  const { session } = useAuth();
  const isBusiness = session?.role === "business";

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [vehicle, setVehicle] = useState<VehicleFilter>("all");

  const scheduleToastClear = useSafeTimeout();
  const showToast = (msg: string) => {
    setToastMessage(msg);
    scheduleToastClear(() => setToastMessage(null), 3500);
  };

  const { data: allRoutes = [], isLoading, isError, refetch } = useRoutes();
  const currentUserId = session?.user?._id || session?.user?.id;

  // Only offer chips for vehicles that actually have routes
  const vehicleCounts = useMemo(() => {
    const counts = new Map<Route["vehicleType"], number>();
    for (const r of allRoutes) counts.set(r.vehicleType, (counts.get(r.vehicleType) ?? 0) + 1);
    return counts;
  }, [allRoutes]);

  const routes = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allRoutes
      .filter((r) => vehicle === "all" || r.vehicleType === vehicle)
      .filter((r) => {
        if (!q) return true;
        return [r.origin, r.destination, r.boardingPoint, r.transferPoint, r.dropOffPoint]
          .filter(Boolean)
          .some((p) => getRoutePlaceName(p!).toLowerCase().includes(q));
      })
      // Most-ridden first: those fares are the most reliable
      .sort((a, b) => (b.totalConfirmations ?? 0) - (a.totalConfirmations ?? 0));
  }, [allRoutes, query, vehicle]);

  const hasRoutes = allRoutes.length > 0;
  const isFiltering = Boolean(query.trim()) || vehicle !== "all";

  return (
    <div className="flex min-h-dvh flex-col bg-surface">
      <BottomNavBar items={isBusiness ? VENDOR_NAV_ITEMS : undefined} />

      <main
        id="routes-main"
        className="mx-auto w-full flex-1 pt-16"
        style={{ maxWidth: "min(100%, 48rem)" }}
        aria-labelledby="routes-heading"
      >
        <div className="flex flex-col gap-5 px-4 pb-32 pt-8 sm:px-6">
          {/* Header */}
          <header className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <h1 id="routes-heading" className="m-0 text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
                Routes
              </h1>
              <p className="m-0 mt-1 text-sm text-ink-soft">
                {hasRoutes
                  ? `${allRoutes.length} ${allRoutes.length === 1 ? "route" : "routes"} across Lagos, with the fares riders paid.`
                  : "Danfo, keke and taxi routes across Lagos, with the fares riders paid."}
              </p>
            </div>
            {hasRoutes && (
              <button
                type="button"
                id="create-route-btn"
                onClick={() => setShowCreateModal(true)}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-ink px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-black active:scale-[0.98]"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                Add route
              </button>
            )}
          </header>

          {hasRoutes && (
            <>
              {/* Search */}
              <label className="relative block">
                <span className="sr-only">Filter routes by stop</span>
                <Search
                  className="pointer-events-none absolute left-4 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-ink-faint"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Filter by a stop, e.g. Ojota or CMS"
                  className="w-full rounded-2xl border border-line bg-white py-3.5 pl-11 pr-11 text-sm text-ink placeholder:text-ink-faint focus:border-ink focus:outline-none"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery("")}
                    className="absolute right-3 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-ink-muted hover:bg-surface hover:text-ink"
                    aria-label="Clear filter"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </label>

              {/* Vehicle chips */}
              {vehicleCounts.size > 1 && (
                <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 no-scrollbar sm:mx-0 sm:px-0" role="group" aria-label="Filter by vehicle">
                  <Chip active={vehicle === "all"} onClick={() => setVehicle("all")}>
                    All
                    <Count>{allRoutes.length}</Count>
                  </Chip>
                  {[...vehicleCounts.entries()].map(([type, count]) => (
                    <Chip key={type} active={vehicle === type} onClick={() => setVehicle(type)}>
                      <VehicleIcon type={type} size={22} />
                      {vehicleLabel(type)}
                      <Count>{count}</Count>
                    </Chip>
                  ))}
                </div>
              )}
            </>
          )}

          {/* List */}
          {isLoading ? (
            <div className="flex flex-col gap-3" aria-busy="true" aria-label="Loading routes">
              {[0, 1, 2].map((i) => (
                <div key={i} className="h-24 animate-pulse rounded-2xl border border-line bg-white" />
              ))}
            </div>
          ) : isError ? (
            <div role="alert" className="flex flex-col items-center gap-3 rounded-2xl border border-line bg-white p-8 text-center">
              <p className="m-0 text-sm text-ink-soft">Couldn't load routes. Check your connection.</p>
              <button
                type="button"
                onClick={() => refetch()}
                className="rounded-xl border border-line px-4 py-2 text-sm font-semibold text-ink hover:bg-surface"
              >
                Try again
              </button>
            </div>
          ) : !hasRoutes ? (
            <div className="flex flex-col items-center gap-4 rounded-3xl border border-line bg-white px-6 py-10 text-center">
              <EmptyIllustration />
              <div>
                <h2 className="m-0 text-lg font-semibold text-ink">No routes yet</h2>
                <p className="m-0 mx-auto mt-1 max-w-xs text-sm text-ink-soft">
                  Add a route you take and what you paid. The next rider will know the fare before they board.
                </p>
              </div>
              <PrimaryButton id="create-route-btn" onClick={() => setShowCreateModal(true)} width="auto">
                <Plus className="h-4.5 w-4.5" />
                Add a route
              </PrimaryButton>
            </div>
          ) : routes.length === 0 ? (
            <div className="flex flex-col items-center gap-2 rounded-2xl border border-line bg-white p-8 text-center">
              <p className="m-0 text-sm font-semibold text-ink">
                {query.trim() ? `Nothing stops at "${query.trim()}"` : `No ${vehicleLabel(vehicle).toLowerCase()} routes`}
              </p>
              <p className="m-0 text-sm text-ink-soft">
                Try another stop, or{" "}
                <button
                  type="button"
                  onClick={() => navigate("/search")}
                  className="font-semibold text-brand-700 underline-offset-2 hover:underline"
                >
                  search by address
                </button>
                .
              </p>
            </div>
          ) : (
            <section aria-label={isFiltering ? "Matching routes" : "All routes"} className="flex flex-col gap-3">
              {routes.map((route) => (
                <RouteCard
                  key={route._id}
                  route={route}
                  badgeText={route.createdBy && route.createdBy === currentUserId ? "Added by you" : undefined}
                  onSelect={(r) => navigate(`/routes/${r._id || r.id}`)}
                />
              ))}
            </section>
          )}
        </div>
      </main>

      <CreateRouteModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onSuccess={() => {
          showToast("Route added. Thanks for helping other riders.");
          refetch();
        }}
      />

      <Toast message={toastMessage} />
    </div>
  );
};

const Chip = ({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) => (
  <button
    type="button"
    onClick={onClick}
    aria-pressed={active}
    className={`inline-flex shrink-0 items-center gap-1.5 rounded-full py-1.5 pl-2.5 pr-3 text-sm font-semibold transition-colors ${
      active ? "bg-ink text-white" : "border border-line bg-white text-ink-soft hover:border-ink-faint"
    }`}
  >
    {children}
  </button>
);

const Count = ({ children }: { children: React.ReactNode }) => (
  <span className="text-xs font-medium opacity-60">{children}</span>
);

export default VendorRoutes;

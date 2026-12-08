import { useState, useEffect } from "react";
import { ArrowRight, Bookmark, Search, X } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { BottomNavBar, ConfidenceBadge, Toast } from "../../components";
import VehicleIcon, { vehicleLabel } from "../../components/VehicleIcon";
import { useAuth } from "../../contexts/AuthContext";
import { useRoutes } from "../../hooks/useRoutes";
import { useToast } from "../../hooks/useToast";
import {
  getRoutePlaceName,
  formatFareRange,
  formatTimeAgo,
  type Route,
} from "../../types/routes";
import {
  getSavedRouteIds,
  syncSavedRoutesFromServer,
  removeRouteId,
} from "../../services/savedRoutes";

/**
 * Saved: the routes a rider bookmarked. Ids live in localStorage per user and
 * are synced with GET /api/users/me/saved-routes so they follow the account.
 */

/** Bookmark illustration for the empty state. */
const EmptyIllustration = () => (
  <svg width="120" height="104" viewBox="0 0 120 104" aria-hidden="true">
    <defs>
      <linearGradient id="saved-empty-mark" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#34c38f" />
        <stop offset="100%" stopColor="#0f7a55" />
      </linearGradient>
      <radialGradient id="saved-empty-ground" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#0f172a" stopOpacity="0.14" />
        <stop offset="100%" stopColor="#0f172a" stopOpacity="0" />
      </radialGradient>
    </defs>
    <ellipse cx="60" cy="96" rx="44" ry="6" fill="url(#saved-empty-ground)" />
    {/* card stack */}
    <rect x="18" y="30" width="70" height="48" rx="10" fill="#e9eef3" transform="rotate(-8 53 54)" />
    <rect x="26" y="26" width="72" height="50" rx="10" fill="#fff" stroke="#e5e7eb" />
    <circle cx="38" cy="42" r="3.2" fill="none" stroke="#111827" strokeWidth="2" />
    <path d="M38 46 v12" stroke="#e5e7eb" strokeWidth="2" strokeLinecap="round" />
    <circle cx="38" cy="62" r="3.2" fill="#22b07d" />
    <rect x="47" y="39" width="30" height="5" rx="2.5" fill="#cbd5e1" />
    <rect x="47" y="59" width="22" height="5" rx="2.5" fill="#cbd5e1" />
    {/* bookmark */}
    <path d="M82 8 h20 a3 3 0 0 1 3 3 v34 l-13 -9 -13 9 v-34 a3 3 0 0 1 3 -3z" fill="url(#saved-empty-mark)" />
    <path d="M82 8 h20 a3 3 0 0 1 3 3 v5 h-26 v-5 a3 3 0 0 1 3 -3z" fill="#fff" opacity="0.35" />
  </svg>
);

const SavedRoutes = () => {
  const navigate = useNavigate();
  const { session } = useAuth();
  const userId = session?.user?._id || session?.user?.id;

  const { data: allRoutes = [], isLoading } = useRoutes();

  // Saved ids for this user (re-read when the user changes, no effect needed)
  const [savedState, setSavedState] = useState(() => ({
    userId,
    ids: getSavedRouteIds(userId),
  }));
  if (savedState.userId !== userId) {
    setSavedState({ userId, ids: getSavedRouteIds(userId) });
  }
  // Pull the account's saved routes (synced across devices)
  useEffect(() => {
    let cancelled = false;
    syncSavedRoutesFromServer(userId).then((ids) => {
      if (!cancelled) setSavedState({ userId, ids });
    });
    return () => {
      cancelled = true;
    };
  }, [userId]);
  const savedIds = savedState.ids;
  const [query, setQuery] = useState("");
  const { toastMessage, showToast } = useToast();

  const savedRoutes: Route[] = allRoutes.filter(
    (r) => savedIds.includes(r._id) || (r.id && savedIds.includes(r.id))
  );

  const handleRemove = (routeId: string) => {
    setSavedState({ userId, ids: removeRouteId(routeId, userId) });
    showToast("Removed from saved");
  };

  const q = query.trim().toLowerCase();
  const routes = savedRoutes.filter((r) => {
    if (!q) return true;
    return (
      getRoutePlaceName(r.origin).toLowerCase().includes(q) ||
      getRoutePlaceName(r.destination).toLowerCase().includes(q) ||
      vehicleLabel(r.vehicleType).toLowerCase().includes(q)
    );
  });

  return (
    <div className="flex min-h-dvh flex-col bg-surface text-ink">
      <BottomNavBar />

      <main
        id="saved-routes-main"
        className="mx-auto w-full flex-1 pt-16"
        style={{ maxWidth: "min(100%, 48rem)" }}
        aria-labelledby="saved-heading"
      >
        <div className="flex flex-col gap-5 px-4 pb-32 pt-8 sm:px-6">
          <header>
            <h1 id="saved-heading" className="m-0 text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
              Saved
            </h1>
            <p className="m-0 mt-1 text-sm text-ink-soft">
              {savedRoutes.length > 0
                ? `${savedRoutes.length} ${savedRoutes.length === 1 ? "route" : "routes"} you take. Fares update as riders confirm them.`
                : "Routes you bookmark show up here."}
            </p>
          </header>

          {savedRoutes.length > 1 && (
            <label className="relative block">
              <span className="sr-only">Filter saved routes</span>
              <Search
                className="pointer-events-none absolute left-4 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-ink-faint"
                aria-hidden="true"
              />
              <input
                id="saved-routes-filter"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Filter by a stop or vehicle"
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
          )}

          {isLoading ? (
            <div className="flex flex-col gap-3" aria-busy="true" aria-label="Loading saved routes">
              {[0, 1].map((i) => (
                <div key={i} className="h-24 animate-pulse rounded-2xl border border-line bg-white" />
              ))}
            </div>
          ) : savedRoutes.length === 0 ? (
            <div className="flex flex-col items-center gap-4 rounded-3xl border border-line bg-white px-6 py-10 text-center">
              <EmptyIllustration />
              <div>
                <h2 className="m-0 text-lg font-semibold text-ink">Nothing saved yet</h2>
                <p className="m-0 mx-auto mt-1 max-w-xs text-sm text-ink-soft">
                  Tap the bookmark on any route you take often. It'll be one tap away next time.
                </p>
              </div>
              <button
                type="button"
                id="explore-routes-btn"
                onClick={() => navigate("/routes")}
                className="inline-flex items-center gap-1.5 rounded-full bg-ink px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-black"
              >
                Browse routes
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          ) : routes.length === 0 ? (
            <div className="rounded-2xl border border-line bg-white p-8 text-center">
              <p className="m-0 text-sm font-semibold text-ink">No saved route matches "{query.trim()}"</p>
              <p className="m-0 mt-1 text-sm text-ink-soft">Try another stop name.</p>
            </div>
          ) : (
            <section aria-label="Saved routes" className="flex flex-col gap-3">
              {routes.map((route) => {
                const originName = getRoutePlaceName(route.origin);
                const destName = getRoutePlaceName(route.destination);
                const routeKey = route._id || route.id || "";
                const updated = route.lastConfirmedAt ?? route.createdAt;

                return (
                  <article
                    key={routeKey}
                    className="group flex items-center gap-1 rounded-2xl border border-line bg-white pr-2 transition-[border-color,box-shadow] duration-200 hover:border-ink-faint hover:shadow-[0_10px_24px_-18px_rgba(17,24,39,0.35)]"
                  >
                    <button
                      type="button"
                      onClick={() => navigate(`/routes/${encodeURIComponent(routeKey)}`)}
                      className="flex min-w-0 flex-1 items-center gap-3.5 p-3.5 text-left sm:p-4"
                      aria-label={`${originName} to ${destName}, ${formatFareRange(route.fareLow, route.fareHigh)}`}
                    >
                      <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-linear-to-br from-amber-50 to-white ring-1 ring-black/5">
                        <VehicleIcon type={route.vehicleType} size={46} />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex min-w-0 items-center gap-1.5 font-semibold text-ink">
                          <span className="truncate">{originName}</span>
                          <ArrowRight className="h-3.5 w-3.5 shrink-0 text-ink-faint" aria-hidden="true" />
                          <span className="truncate">{destName}</span>
                        </span>
                        <span className="mt-2 flex flex-wrap items-center gap-x-2.5 gap-y-1.5 text-xs text-ink-muted">
                          <span className="font-semibold text-ink">{formatFareRange(route.fareLow, route.fareHigh)}</span>
                          <ConfidenceBadge level={route.confidenceLevel} confirmations={route.totalConfirmations} />
                          {updated && <span>{formatTimeAgo(updated)}</span>}
                        </span>
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRemove(routeKey)}
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-brand-600 transition-colors hover:bg-surface"
                      aria-label={`Remove ${originName} to ${destName} from saved`}
                      title="Remove from saved"
                    >
                      <Bookmark className="h-5 w-5 fill-current" />
                    </button>
                  </article>
                );
              })}
            </section>
          )}
        </div>
      </main>

      <Toast message={toastMessage} />
    </div>
  );
};

export default SavedRoutes;

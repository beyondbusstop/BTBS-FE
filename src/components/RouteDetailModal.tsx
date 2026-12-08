import { getRoutePlaceName, formatFareRange, type Route } from "../types/routes";
import ConfidenceBadge from "./ConfidenceBadge";

interface RouteDetailModalProps {
  route: Route | null;
  onClose: () => void;
}

/**
 * Shared Route Detail Preview Modal.
 * Legacy modal component maintained for backwards compatibility.
 */
export const RouteDetailModal = ({ route, onClose }: RouteDetailModalProps) => {
  if (!route) return null;

  const originName = getRoutePlaceName(route.origin);
  const destName = getRoutePlaceName(route.destination);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="route-detail-title"
      className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-t-3xl sm:rounded-2xl p-6 max-w-lg w-full shadow-2xl border border-black/10 flex flex-col gap-4 max-h-[90vh] overflow-y-auto animate-in slide-in-from-bottom-5 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-black/8 pb-3">
          <div>
            <span className="text-xs font-bold text-ink-muted">
              Route Corridor Details
            </span>
            <h3 id="route-detail-title" className="text-lg font-bold text-ink m-0">
              {originName} → {destName}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-surface flex items-center justify-center text-ink-soft hover:bg-line transition-colors"
            aria-label="Close route details"
          >
            ✕
          </button>
        </div>

        {/* Metrics Grid */}
        <div className="grid grid-cols-2 gap-3 bg-surface p-4 rounded-xl border border-black/5 text-center">
          <div>
            <span className="text-xs text-ink-muted block">Fare Range</span>
            <span className="text-base font-bold text-ink">
              {formatFareRange(route.fareLow, route.fareHigh)}
            </span>
          </div>
          <div>
            <span className="text-xs text-ink-muted block">Transit Mode</span>
            <span className="text-base font-bold text-ink capitalize">
              {route.vehicleType}
            </span>
          </div>
        </div>

        {/* Confidence & Additional Details */}
        <div className="flex flex-col gap-2 text-sm text-ink-soft">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-ink">Confidence Score</span>
            <ConfidenceBadge level={route.confidenceLevel} confirmations={route.totalConfirmations} />
          </div>
          {typeof route.averageFare === "number" && (
            <div className="flex items-center justify-between">
              <span className="font-semibold text-ink">Average Confirmed Fare</span>
              <span className="font-bold text-brand-700">
                ₦{route.averageFare.toLocaleString()}
              </span>
            </div>
          )}
        </div>


        {/* Close Button */}
        <div className="pt-2">
          <button
            type="button"
            onClick={onClose}
            className="w-full py-3 px-4 rounded-xl bg-ink text-white font-semibold text-sm hover:bg-black transition-colors"
          >
            Close Preview
          </button>
        </div>
      </div>
    </div>
  );
};

export default RouteDetailModal;

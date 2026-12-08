import { useState, useRef } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ChevronDown, Loader2 } from "lucide-react";
import VehicleIcon, { vehicleLabel } from "./VehicleIcon";
import { createRoute } from "../services/routes";
import { searchPlaces, getPlaceDetails, resolveCoordinates } from "../services/locations";
import type { VehicleType, CreateRoutePayload, Route, LocationPlace } from "../types/routes";
import { useDialogA11y } from "../hooks/useDialogA11y";

const CloseIcon = () => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
    <path d="M5 5L15 15M5 15L15 5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
  </svg>
);

const VEHICLES: VehicleType[] = ["bus", "brt", "keke", "taxi"];

/** Keeps digits only, so the box can be emptied and never shows a stray 0. */
const digitsOnly = (value: string) => value.replace(/\D/g, "").replace(/^0+(?=\d)/, "").slice(0, 7);
const withCommas = (digits: string) => (digits ? Number(digits).toLocaleString("en-NG") : "");

export interface CreateRouteModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: (route: Route) => void;
  initialOrigin?: LocationPlace;
  initialDestination?: LocationPlace;
}

/**
 * Shared CreateRouteModal component for both Commuter and Business/Vendor users.
 * Connects directly to POST /api/routes/create via createRoute service.
 * Enforces backend schema: structured origin/destination { placeId, name, lat, lng },
 * boardingPoint, dropOffPoint, and valid vehicle types ('bus' | 'brt' | 'keke' | 'taxi').
 */
const isGenericGpsName = (val?: string | null): boolean => {
  if (!val) return false;
  return val.trim().toLowerCase() === "current location";
};

export const CreateRouteModal = (props: CreateRouteModalProps) =>
  // Mount the form only while open so its state is initialised fresh from the
  // initial props on every open (no prop → state syncing effects needed).
  props.isOpen ? <CreateRouteModalContent {...props} /> : null;

const CreateRouteModalContent = ({
  onClose,
  onSuccess,
  initialOrigin,
  initialDestination,
}: CreateRouteModalProps) => {
  const queryClient = useQueryClient();

  const initialOriginIsGps = isGenericGpsName(initialOrigin?.name);
  const [originName, setOriginName] = useState(initialOriginIsGps ? "" : (initialOrigin?.name ?? ""));
  const [originPlaceId, setOriginPlaceId] = useState(initialOriginIsGps ? "" : (initialOrigin?.placeId ?? ""));
  const [originLat, setOriginLat] = useState<number | undefined>(initialOrigin?.latitude);
  const [originLng, setOriginLng] = useState<number | undefined>(initialOrigin?.longitude);

  const initialDestIsGps = isGenericGpsName(initialDestination?.name);
  const [destName, setDestName] = useState(initialDestIsGps ? "" : (initialDestination?.name ?? ""));
  const [destPlaceId, setDestPlaceId] = useState(initialDestIsGps ? "" : (initialDestination?.placeId ?? ""));
  const [destLat, setDestLat] = useState<number | undefined>(initialDestination?.latitude);
  const [destLng, setDestLng] = useState<number | undefined>(initialDestination?.longitude);

  const [boardingPoint, setBoardingPoint] = useState(initialOriginIsGps ? "" : (initialOrigin?.name ?? ""));
  const [dropOffPoint, setDropOffPoint] = useState(initialDestIsGps ? "" : (initialDestination?.name ?? ""));

  const [vehicleType, setVehicleType] = useState<VehicleType>("bus");
  // Kept as digit strings: a number state turns an emptied box back into "0"
  const [fareLow, setFareLow] = useState("");
  const [fareHigh, setFareHigh] = useState("");
  const [showStops, setShowStops] = useState(false);

  const [formError, setFormError] = useState(
    initialOriginIsGps
      ? "We couldn't tell your street from GPS. Type where you start."
      : ""
  );

  // True for the whole submit flow (place/coordinate resolution + mutation)
  const [isResolving, setIsResolving] = useState(false);
  const submittingRef = useRef(false);

  const createRouteMutation = useMutation({
    mutationFn: createRoute,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["routes"] });
      setFormError("");
      onClose();
      if (onSuccess && data.route) {
        onSuccess(data.route);
      }
    },
    onError: (err: unknown) => {
      const e = err as { response?: { data?: { message?: string } }; message?: string };
      const msg =
        e?.response?.data?.message || e?.message || "Couldn't add the route. Try again.";
      setFormError(msg);
    },
  });

  const isSubmitting = isResolving || createRouteMutation.isPending;
  // Escape must not close the modal mid-submit (matches the other modals).
  const dialogRef = useDialogA11y<HTMLDivElement>(true, () => {
    if (!isSubmitting) onClose();
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submittingRef.current || createRouteMutation.isPending) return;
    setFormError("");

    const oName = originName.trim();
    const dName = destName.trim();
    const bName = boardingPoint.trim() || oName;
    const dpName = dropOffPoint.trim() || dName;

    if (!oName || !dName) {
      setFormError("Add where the route starts and where it ends.");
      return;
    }
    if (isGenericGpsName(oName)) {
      setFormError("Name the bus stop or street you start from.");
      return;
    }
    if (isGenericGpsName(dName)) {
      setFormError("Name the bus stop or street you're going to.");
      return;
    }
    if (isGenericGpsName(bName)) {
      setFormError("Name the stop where you board.");
      return;
    }
    if (isGenericGpsName(dpName)) {
      setFormError("Name the stop where you get off.");
      return;
    }
    const low = Number(fareLow);
    // A single fare is fine: leave "highest" empty and it matches the lowest
    const high = fareHigh ? Number(fareHigh) : low;
    if (!low) {
      setFormError("Add what you paid for this trip.");
      return;
    }
    if (high < low) {
      setFormError("The highest fare can't be less than the lowest.");
      return;
    }

    submittingRef.current = true;
    setIsResolving(true);
    try {
      let resolvedOriginPlaceId = originPlaceId;
      let resolvedOriginLat = originLat;
      let resolvedOriginLng = originLng;

      let resolvedDestPlaceId = destPlaceId;
      let resolvedDestLat = destLat;
      let resolvedDestLng = destLng;

      // If origin place ID is missing, attempt to resolve via backend places search
      if (!resolvedOriginPlaceId) {
        const places = await searchPlaces(oName);
        if (places.length > 0 && places[0].placeId) {
          resolvedOriginPlaceId = places[0].placeId;
        } else {
          resolvedOriginPlaceId = `place_${Date.now()}_orig`;
        }
      }

      // Ensure origin coordinates
      if (resolvedOriginLat === undefined || resolvedOriginLng === undefined) {
        if (resolvedOriginPlaceId && !resolvedOriginPlaceId.startsWith("place_")) {
          const details = await getPlaceDetails(resolvedOriginPlaceId);
          if (details) {
            resolvedOriginLat = details.lat;
            resolvedOriginLng = details.lng;
          }
        }
        if (resolvedOriginLat === undefined || resolvedOriginLng === undefined) {
          const coords = await resolveCoordinates(oName);
          if (!coords) {
            setFormError(`We couldn't find "${oName}" on the map. Try a nearby landmark or bus stop.`);
            return;
          }
          resolvedOriginLat = coords.lat;
          resolvedOriginLng = coords.lng;
        }
      }

      // If destination place ID is missing, attempt to resolve via backend places search
      if (!resolvedDestPlaceId) {
        const places = await searchPlaces(dName);
        if (places.length > 0 && places[0].placeId) {
          resolvedDestPlaceId = places[0].placeId;
        } else {
          resolvedDestPlaceId = `place_${Date.now()}_dest`;
        }
      }

      // Ensure destination coordinates
      if (resolvedDestLat === undefined || resolvedDestLng === undefined) {
        if (resolvedDestPlaceId && !resolvedDestPlaceId.startsWith("place_")) {
          const details = await getPlaceDetails(resolvedDestPlaceId);
          if (details) {
            resolvedDestLat = details.lat;
            resolvedDestLng = details.lng;
          }
        }
        if (resolvedDestLat === undefined || resolvedDestLng === undefined) {
          const coords = await resolveCoordinates(dName);
          if (!coords) {
            setFormError(`We couldn't find "${dName}" on the map. Try a nearby landmark or bus stop.`);
            return;
          }
          resolvedDestLat = coords.lat;
          resolvedDestLng = coords.lng;
        }
      }

      // Backend accepts bus, brt, keke, taxi
      const safeVehicleType: VehicleType = VEHICLES.includes(vehicleType) ? vehicleType : "bus";

      const payload: CreateRoutePayload = {
        origin: {
          placeId: resolvedOriginPlaceId,
          name: oName,
          lat: resolvedOriginLat,
          lng: resolvedOriginLng,
        },
        destination: {
          placeId: resolvedDestPlaceId,
          name: dName,
          lat: resolvedDestLat,
          lng: resolvedDestLng,
        },
        boardingPoint: {
          name: bName,
          placeId: resolvedOriginPlaceId,
        },
        dropOffPoint: {
          name: dpName,
          placeId: resolvedDestPlaceId,
        },
        vehicleType: safeVehicleType,
        fareLow: low,
        fareHigh: high,
      };

      await createRouteMutation.mutateAsync(payload).catch(() => {
        // Error is surfaced via the mutation's onError handler
      });
    } finally {
      submittingRef.current = false;
      setIsResolving(false);
    }
  };

  const stopInput =
    "w-full rounded-xl border border-line bg-white px-3.5 py-3 text-[15px] text-ink placeholder:text-ink-faint focus:border-ink focus:outline-none";

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 backdrop-blur-xs sm:items-center sm:p-4"
      onClick={() => {
        if (!isSubmitting) onClose();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="create-route-title"
        className="flex max-h-[92dvh] w-full max-w-md flex-col overflow-hidden rounded-t-3xl bg-surface shadow-xl sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 px-5 pb-3 pt-5">
          <div>
            <h2 id="create-route-title" className="m-0 text-xl font-semibold tracking-tight text-ink">
              Add a route
            </h2>
            <p className="m-0 mt-0.5 text-sm text-ink-soft">Share a trip you take and what you paid.</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-ink-muted transition-colors hover:bg-line hover:text-ink disabled:opacity-40"
            aria-label="Close"
          >
            <CloseIcon />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col" noValidate>
          <div className="flex flex-col gap-5 overflow-y-auto px-5 pb-4">
            {formError && (
              <div role="alert" className="rounded-xl border border-danger/20 bg-danger-50 px-3.5 py-3 text-sm text-danger">
                {formError}
              </div>
            )}

            {/* Trip: start and end on one connected line */}
            <fieldset className="m-0 rounded-2xl border border-line bg-white p-3.5">
              <legend className="sr-only">Trip</legend>
              <div className="flex gap-3">
                <div className="flex flex-col items-center pt-4" aria-hidden="true">
                  <span className="h-3 w-3 rounded-full border-[2.5px] border-ink bg-white" />
                  <span className="my-1 w-0.5 flex-1 rounded bg-line" />
                  <span className="h-3 w-3 rounded-full bg-brand-500 ring-4 ring-brand-500/15" />
                </div>
                <div className="flex min-w-0 flex-1 flex-col gap-2">
                  <label className="flex flex-col gap-1">
                    <span className="text-xs font-semibold text-ink-muted">From</span>
                    <input
                      data-autofocus
                      className={stopInput}
                      placeholder="e.g. Ojota"
                      value={originName}
                      onChange={(e) => {
                        setOriginName(e.target.value);
                        // Edited text no longer matches the pre-filled place: drop stale ids
                        setOriginPlaceId("");
                        if (!initialOriginIsGps) {
                          // (GPS-detected coords stay valid; the user is only naming the spot)
                          setOriginLat(undefined);
                          setOriginLng(undefined);
                        }
                      }}
                      autoComplete="off"
                      required
                    />
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="text-xs font-semibold text-ink-muted">To</span>
                    <input
                      className={stopInput}
                      placeholder="e.g. CMS"
                      value={destName}
                      onChange={(e) => {
                        setDestName(e.target.value);
                        setDestPlaceId("");
                        if (!initialDestIsGps) {
                          setDestLat(undefined);
                          setDestLng(undefined);
                        }
                      }}
                      autoComplete="off"
                      required
                    />
                  </label>
                </div>
              </div>

              {/* Exact stops are optional: they default to From / To */}
              <button
                type="button"
                onClick={() => setShowStops((v) => !v)}
                aria-expanded={showStops}
                className="mt-3 flex w-full items-center justify-between rounded-xl px-1 py-1 text-left text-sm font-semibold text-brand-700"
              >
                {showStops ? "Hide exact stops" : "Add exact boarding and drop-off stops"}
                <ChevronDown className={`h-4 w-4 transition-transform ${showStops ? "rotate-180" : ""}`} aria-hidden="true" />
              </button>
              {showStops && (
                <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <label className="flex flex-col gap-1">
                    <span className="text-xs font-semibold text-ink-muted">Where you board</span>
                    <input
                      className={stopInput}
                      placeholder="e.g. Ojota under-bridge park"
                      value={boardingPoint}
                      onChange={(e) => setBoardingPoint(e.target.value)}
                    />
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="text-xs font-semibold text-ink-muted">Where you get off</span>
                    <input
                      className={stopInput}
                      placeholder="e.g. CMS bus stop"
                      value={dropOffPoint}
                      onChange={(e) => setDropOffPoint(e.target.value)}
                    />
                  </label>
                </div>
              )}
            </fieldset>

            {/* Vehicle */}
            <fieldset className="m-0 flex flex-col gap-2 border-0 p-0">
              <legend className="mb-2 text-sm font-semibold text-ink">What did you ride?</legend>
              <div className="grid grid-cols-4 gap-2" role="radiogroup">
                {VEHICLES.map((type) => {
                  const active = vehicleType === type;
                  return (
                    <button
                      key={type}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => setVehicleType(type)}
                      className={`flex flex-col items-center gap-1 rounded-2xl border bg-white px-2 pb-2.5 pt-2 text-sm font-semibold transition-all ${
                        active
                          ? "border-ink text-ink shadow-[0_0_0_1px_var(--color-ink,#111827)]"
                          : "border-line text-ink-soft hover:border-ink-faint"
                      }`}
                    >
                      <VehicleIcon type={type} size={44} />
                      {vehicleLabel(type)}
                    </button>
                  );
                })}
              </div>
            </fieldset>

            {/* Fare */}
            <fieldset className="m-0 flex flex-col gap-2 border-0 p-0">
              <legend className="mb-2 text-sm font-semibold text-ink">What did you pay?</legend>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { label: "Lowest", value: fareLow, set: setFareLow, placeholder: "600" },
                  { label: "Highest", value: fareHigh, set: setFareHigh, placeholder: "Optional" },
                ].map((f) => (
                  <label key={f.label} className="flex flex-col gap-1">
                    <span className="text-xs font-semibold text-ink-muted">{f.label}</span>
                    <span className="flex items-center rounded-xl border border-line bg-white focus-within:border-ink">
                      <span className="pl-3.5 text-[15px] font-semibold text-ink-muted" aria-hidden="true">
                        ₦
                      </span>
                      <input
                        inputMode="numeric"
                        autoComplete="off"
                        className="w-full min-w-0 bg-transparent py-3 pl-1.5 pr-3.5 text-[15px] font-semibold text-ink placeholder:font-normal placeholder:text-ink-faint focus:outline-none"
                        placeholder={f.placeholder}
                        value={withCommas(f.value)}
                        onChange={(e) => f.set(digitsOnly(e.target.value))}
                        aria-label={`${f.label} fare in naira`}
                      />
                    </span>
                  </label>
                ))}
              </div>
              <p className="m-0 text-xs text-ink-muted">
                Fares change with time of day. If you've paid different amounts, add the range.
              </p>
            </fieldset>
          </div>

          {/* Footer */}
          <div className="border-t border-line bg-white px-5 py-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-ink py-3.5 text-[15px] font-semibold text-white transition-colors hover:bg-black disabled:opacity-60"
            >
              {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
              {isResolving && !createRouteMutation.isPending
                ? "Finding places…"
                : isSubmitting
                  ? "Adding…"
                  : "Add route"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateRouteModal;


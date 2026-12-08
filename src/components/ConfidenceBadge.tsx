import type { ConfidenceLevel } from "../types/routes";

interface ConfidenceBadgeProps {
  level: ConfidenceLevel;
  /** Riders who confirmed this fare. When given, the label says so plainly. */
  confirmations?: number;
  /** "pill" is slightly larger, for detail pages. */
  variant?: "default" | "pill";
  className?: string;
}

const LEVELS: Record<ConfidenceLevel, { bars: number; color: string; text: string; fallback: string }> = {
  High: { bars: 3, color: "bg-brand-500", text: "text-brand-700", fallback: "Reliable fare" },
  Medium: { bars: 2, color: "bg-amber-500", text: "text-amber-700", fallback: "Fairly reliable" },
  Low: { bars: 1, color: "bg-danger", text: "text-danger", fallback: "Few reports" },
  Unconfirmed: { bars: 0, color: "bg-ink-faint", text: "text-ink-muted", fallback: "Not confirmed yet" },
};

const describe = (level: ConfidenceLevel, confirmations?: number) => {
  if (confirmations === undefined) return LEVELS[level].fallback;
  if (confirmations === 0) return "No one's confirmed yet";
  if (confirmations === 1) return "1 rider confirmed";
  return `${confirmations} riders confirmed`;
};

/**
 * How much to trust a fare, as a phone-style signal meter plus plain words
 * ("5 riders confirmed") instead of a "Medium confidence" label.
 */
export const ConfidenceBadge = ({ level, confirmations, variant = "default", className = "" }: ConfidenceBadgeProps) => {
  const normalized: ConfidenceLevel = (level as string) === "Moderate" ? "Medium" : level || "Unconfirmed";
  const s = LEVELS[normalized] ?? LEVELS.Unconfirmed;
  const label = describe(normalized, confirmations);
  const large = variant === "pill";

  return (
    <span
      className={`inline-flex items-center gap-1.5 font-medium ${s.text} ${large ? "text-sm" : "text-xs"} ${className}`}
      title={`${s.fallback}: based on fares riders reported`}
    >
      <span className={`inline-flex items-end gap-[2px] ${large ? "h-3.5" : "h-3"}`} aria-hidden="true">
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className={`w-[3px] rounded-full ${i < s.bars ? s.color : "bg-line"}`}
            style={{ height: `${45 + i * 27.5}%` }}
          />
        ))}
      </span>
      {label}
    </span>
  );
};

export default ConfidenceBadge;

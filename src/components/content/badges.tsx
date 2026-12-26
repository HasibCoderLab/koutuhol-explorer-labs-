import { LuFlaskConical, LuSparkles } from "react-icons/lu";
import { getResearchTier, type ResearchTierKey } from "@/content/research";

/** Clearly marks sample content so it is never mistaken for published output. */
export function SampleBadge({ label }: { label: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-brand-purple/35 bg-brand-purple/12 px-2.5 py-1 text-[11px] font-semibold tracking-wide text-brand-purple">
      <LuSparkles aria-hidden="true" className="size-3" />
      {label}
    </span>
  );
}

export function ClaimTierBadge({
  tier,
  label,
  tierLabel,
}: {
  tier: ResearchTierKey;
  label: string;
  tierLabel?: string;
}) {
  const color = getResearchTier(tier).color;

  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium text-foreground/90"
      style={{ borderColor: `${color}55`, backgroundColor: `${color}14` }}
    >
      <LuFlaskConical aria-hidden="true" className="size-3" style={{ color }} />
      {tierLabel ? `${tierLabel}: ` : ""}
      <span style={{ color }}>{label}</span>
    </span>
  );
}

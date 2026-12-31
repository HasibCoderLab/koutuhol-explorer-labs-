import { cn } from "@/lib/utils";

interface StaticSpaceFallbackProps {
  visible: boolean;
}

/**
 * Lightweight static solar-system composition.
 *
 * Shown before the WebGL scene resolves, and kept permanently for
 * `prefers-reduced-motion`, devices without WebGL and context-loss fallbacks.
 * Pure CSS: no images, no JavaScript, no animation.
 */
export function StaticSpaceFallback({ visible }: StaticSpaceFallbackProps) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none fixed inset-0 -z-10 overflow-hidden transition-opacity duration-[1400ms] ease-out",
        visible ? "opacity-100" : "opacity-0",
      )}
    >
      {/* Desktop / wide composition — Sun right of the copy column */}
      <div className="absolute inset-0 hidden lg:block">
        <div className="absolute top-[44%] left-[68%] aspect-square w-[74vw] max-w-[70rem] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/[0.06]" />
        <div className="absolute top-[44%] left-[68%] aspect-square w-[48vw] max-w-[46rem] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/[0.07]" />
        <div className="absolute top-[44%] left-[68%] aspect-square w-[28vw] max-w-[26rem] -translate-x-1/2 -translate-y-1/2 rounded-full border border-brand-cyan/10" />
        <div className="absolute top-[44%] left-[68%] size-[32rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(255,166,77,0.34)_0%,rgba(255,120,35,0.16)_36%,transparent_70%)] blur-2xl" />
        <div className="absolute top-[44%] left-[68%] size-[15rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle_at_34%_30%,#fff4c7_0%,#ffc15a_34%,#ff8b28_66%,#b8490e_100%)] shadow-[0_0_120px_36px_rgba(255,140,40,0.32)]" />

        {/* Outer planets, placed to echo the 3D hero framing */}
        <div className="absolute top-[28%] left-[82.5%] h-3 w-16 -rotate-[18deg] rounded-[50%] border border-[#e3c68f]/55" />
        <div className="absolute top-[27%] left-[83%] size-9 rounded-full bg-[radial-gradient(circle_at_34%_30%,#f7dfb5,#c99a62_62%,#6f4b2a_100%)] shadow-[0_0_30px_rgba(255,200,140,0.25)]" />
        <div className="absolute top-[22%] left-[90%] size-4 rounded-full bg-[#9be2e8]/90 shadow-[0_0_18px_rgba(155,226,232,0.35)]" />
        <div className="absolute top-[61%] left-[86%] size-16 rounded-full bg-[radial-gradient(circle_at_32%_28%,#c9ecff_0%,#3a8fdc_38%,#134878_72%,#071c34_100%)] shadow-[0_0_46px_rgba(108,196,255,0.28)] ring-1 ring-white/15" />
        <div className="absolute top-[66%] left-[81.5%] size-3 rounded-full bg-[#cbd5e1]/80 shadow-[0_0_12px_rgba(255,255,255,0.25)]" />
        <div className="absolute top-[57%] left-[54%] size-4 rounded-full bg-[#e07a4f]/90 shadow-[0_0_18px_rgba(224,122,79,0.25)]" />

        {/* Faint asteroid belt hints */}
        <div className="absolute top-[35%] left-[61%] size-1 rounded-full bg-[#a39a8f]/60" />
        <div className="absolute top-[62%] left-[64%] size-1.5 rounded-full bg-[#7d746a]/60" />
        <div className="absolute top-[70%] left-[74%] size-1 rounded-full bg-[#94897d]/60" />
        <div className="absolute top-[38%] left-[78%] size-1 rounded-full bg-[#857b70]/60" />
      </div>

      {/* Phone / tablet composition — Sun above the copy */}
      <div className="absolute inset-0 lg:hidden">
        <div className="absolute top-[30%] left-[48%] aspect-square w-[92vw] max-w-[26rem] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/[0.06]" />
        <div className="absolute top-[30%] left-[48%] aspect-square w-[64vw] max-w-[18rem] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/[0.07]" />
        <div className="absolute top-[30%] left-[48%] size-[21rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(255,166,77,0.32)_0%,rgba(255,120,35,0.14)_38%,transparent_70%)] blur-2xl" />
        <div className="absolute top-[30%] left-[48%] size-[9.5rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle_at_34%_30%,#fff4c7_0%,#ffc15a_34%,#ff8b28_66%,#b8490e_100%)] shadow-[0_0_80px_24px_rgba(255,140,40,0.28)]" />
        <div className="absolute top-[14%] left-[82%] size-6 rounded-full bg-[radial-gradient(circle_at_34%_30%,#f7dfb5,#c99a62_62%,#6f4b2a_100%)]" />
        <div className="absolute top-[26%] left-[88%] size-10 rounded-full bg-[radial-gradient(circle_at_32%_28%,#c9ecff_0%,#3a8fdc_38%,#134878_72%,#071c34_100%)] ring-1 ring-white/15" />
        <div className="absolute top-[38%] left-[10%] size-3 rounded-full bg-[#9be2e8]/80" />
      </div>

      {/* Fade into the next section at the bottom of the hero */}
      <div className="absolute inset-x-0 bottom-0 h-44 bg-gradient-to-b from-transparent via-[#050711]/70 to-[#050711]" />
    </div>
  );
}

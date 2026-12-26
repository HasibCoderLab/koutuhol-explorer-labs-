import { cva } from "class-variance-authority";

/**
 * Brand CTA styles shared by buttons and links across the site.
 * The signature gradient is Cyan → Blue → Purple with dark text for contrast.
 */
export const brandButton = cva(
  "group inline-flex shrink-0 items-center justify-center gap-2 rounded-full font-medium whitespace-nowrap transition-all duration-300 outline-none select-none focus-visible:ring-2 focus-visible:ring-brand-cyan/70 focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-55 active:translate-y-px [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        gradient:
          "bg-gradient-to-r from-[#00D9FF] via-[#168BFF] to-[#A855F7] font-semibold text-[#050711] shadow-[0_10px_34px_-10px_rgba(0,217,255,0.7)] hover:brightness-110 hover:shadow-[0_14px_40px_-8px_rgba(0,217,255,0.55)]",
        outline:
          "border border-brand-cyan/35 bg-brand-cyan/[0.08] text-brand-cyan hover:border-brand-cyan/60 hover:bg-brand-cyan/[0.14]",
        glass:
          "border border-white/12 bg-white/[0.05] text-foreground backdrop-blur hover:border-white/20 hover:bg-white/[0.09]",
        ghost:
          "text-muted-foreground hover:bg-white/[0.06] hover:text-foreground",
      },
      size: {
        sm: "h-9 px-3.5 text-[13px] [&_svg]:size-4",
        md: "h-11 px-5 text-sm [&_svg]:size-4",
        lg: "h-12 px-6 text-[15px] [&_svg]:size-[18px]",
        icon: "size-10 [&_svg]:size-[18px]",
      },
    },
    defaultVariants: {
      variant: "gradient",
      size: "md",
    },
  },
);

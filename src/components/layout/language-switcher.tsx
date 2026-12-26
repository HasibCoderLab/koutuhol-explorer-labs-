"use client";

import { useCallback, useEffect, useState } from "react";
import { useLocale } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { routing, type AppLocale } from "@/i18n/routing";
import { cn } from "@/lib/utils";

interface LanguageSwitcherProps {
  /** Accessible group label, already translated. */
  label: string;
  labels: Record<AppLocale, string>;
  shortLabels?: Record<AppLocale, string>;
  className?: string;
  /** Compact pill used on small screens. */
  compact?: boolean;
  onSwitch?: () => void;
}

/**
 * Segmented বাংলা / English toggle. `pathname` comes from next-intl's localized
 * navigation, so the current page is preserved when switching languages.
 * The active hash (#ask, etc.) is kept in client state after mount.
 */
export function LanguageSwitcher({
  label,
  labels,
  shortLabels,
  className,
  compact = false,
  onSwitch,
}: LanguageSwitcherProps) {
  const locale = useLocale() as AppLocale;
  const pathname = usePathname();
  const [hash, setHash] = useState("");

  useEffect(() => {
    const update = () => setHash(window.location.hash);
    update();
    window.addEventListener("hashchange", update);
    return () => window.removeEventListener("hashchange", update);
  }, []);

  const handleSwitch = useCallback(() => {
    onSwitch?.();
  }, [onSwitch]);

  return (
    <div
      role="group"
      aria-label={label}
      className={cn(
        "inline-flex items-center gap-0.5 rounded-full border border-white/10 bg-white/[0.04] p-0.5",
        className,
      )}
    >
      {routing.locales.map((l) => {
        const active = l === locale;
        return (
          <Link
            key={l}
            href={`${pathname}${hash}`}
            locale={l}
            hrefLang={l}
            lang={l}
            aria-current={active ? "true" : undefined}
            onClick={active ? (e) => e.preventDefault() : handleSwitch}
            className={cn(
              "relative inline-flex h-7 items-center justify-center rounded-full px-2.5 text-xs font-semibold transition-all duration-200 outline-none select-none focus-visible:ring-2 focus-visible:ring-brand-cyan/70",
              active
                ? "bg-gradient-to-r from-brand-cyan via-brand-blue to-brand-purple text-[#050711] shadow-[0_0_18px_-6px_rgba(0,217,255,0.8)]"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {compact ? (shortLabels ?? labels)[l] : labels[l]}
          </Link>
        );
      })}
    </div>
  );
}

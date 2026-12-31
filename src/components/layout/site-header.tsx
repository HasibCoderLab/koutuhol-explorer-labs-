"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { SiYoutube } from "react-icons/si";
import { LuArrowUpRight, LuMenu, LuX } from "react-icons/lu";
import { BrandLogo } from "@/components/brand/brand-logo";
import { LanguageSwitcher } from "@/components/layout/language-switcher";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { siteConfig } from "@/content/site";
import { Link, usePathname } from "@/i18n/navigation";
import { brandButton } from "@/lib/button-styles";
import { cn } from "@/lib/utils";

const PRIMARY_NAV = [
  { key: "home", href: "/" },
  { key: "explore", href: "/explore" },
  { key: "categories", href: "/categories" },
  { key: "blog", href: "/blog" },
  { key: "about", href: "/about" },
] as const;

const SECONDARY_NAV = [
  { key: "mindLab", href: "/mind-lab" },
  { key: "discovery", href: "/discovery" },
  { key: "research", href: "/research-policy" },
  { key: "contact", href: "/contact" },
] as const;

function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function SiteHeader() {
  const t = useTranslations("Nav");
  const common = useTranslations("Common");
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const languageLabels = {
    bn: common("languageBengali"),
    en: common("languageEnglish"),
  };
  const shortLabels = { bn: "বাং", en: "EN" };
  const youtubeAria = `${common("youtube")} — ${common("youtubeNewTab")}`;

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-all duration-300",
        scrolled
          ? "border-b border-white/[0.07] bg-[#050711]/80 shadow-[0_10px_36px_-18px_rgba(0,0,0,0.9)] backdrop-blur-xl"
          : "border-b border-white/[0.04] bg-[#050711]/40 backdrop-blur-md",
      )}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-4 sm:gap-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          aria-label={common("brandName")}
          onClick={() => setOpen(false)}
          className="shrink-0 rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-brand-cyan/70"
        >
          <BrandLogo name={common("brandShort")} suffix={common("brandSuffix")} />
        </Link>

        <nav aria-label={t("primary")} className="hidden items-center gap-0.5 lg:flex">
          {PRIMARY_NAV.map((item) => {
            const active = isActive(pathname, item.href);
            return (
              <Link
                key={item.key}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative rounded-full px-3.5 py-2 text-[13.5px] font-medium transition-colors duration-200 outline-none focus-visible:ring-2 focus-visible:ring-brand-cyan/70",
                  active
                    ? "bg-white/[0.06] text-foreground"
                    : "text-muted-foreground hover:bg-white/[0.04] hover:text-foreground",
                )}
              >
                {t(item.key)}
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute -bottom-[3px] left-1/2 h-[2px] w-4 -translate-x-1/2 rounded-full bg-gradient-to-r from-brand-cyan to-brand-purple"
                  />
                )}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-2.5">
          <LanguageSwitcher
            compact
            className="sm:hidden"
            label={common("switchLanguage")}
            labels={languageLabels}
            shortLabels={shortLabels}
          />
          <LanguageSwitcher
            className="hidden sm:inline-flex"
            label={common("switchLanguage")}
            labels={languageLabels}
          />

          {siteConfig.youtubeUrl && (
            <a
              href={siteConfig.youtubeUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={youtubeAria}
              className={cn(brandButton({ variant: "outline", size: "sm" }), "hidden md:inline-flex")}
            >
              <SiYoutube aria-hidden="true" />
              <span>{common("youtube")}</span>
              <LuArrowUpRight aria-hidden="true" className="opacity-70" />
            </a>
          )}

          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger
              aria-label={common("openMenu")}
              className={cn(
                brandButton({ variant: "ghost", size: "icon" }),
                "lg:hidden",
              )}
            >
              <LuMenu aria-hidden="true" />
            </SheetTrigger>
            <SheetContent
              side="right"
              showCloseButton={false}
              className="w-[88vw] max-w-sm gap-0 border-white/10 bg-[#070b1a]/95 p-0 backdrop-blur-2xl sm:max-w-sm"
            >
              <SheetHeader className="flex-row items-start justify-between gap-4 border-b border-white/[0.07] p-5">
                <div className="space-y-2">
                  <SheetTitle className="font-heading text-lg font-bold text-foreground">
                    {common("brandName")}
                  </SheetTitle>
                  <SheetDescription className="text-[13px] leading-relaxed text-muted-foreground">
                    {t("menuDescription")}
                  </SheetDescription>
                </div>
                <SheetClose
                  aria-label={t("menuTitle")}
                  className={brandButton({ variant: "ghost", size: "icon" })}
                >
                  <LuX aria-hidden="true" />
                </SheetClose>
              </SheetHeader>

              <nav aria-label={t("mobileNavLabel")} className="flex-1 overflow-y-auto p-4">
                <ul className="space-y-1">
                  {PRIMARY_NAV.map((item, index) => {
                    const active = isActive(pathname, item.href);
                    return (
                      <li key={item.key}>
                        <Link
                          href={item.href}
                          onClick={() => setOpen(false)}
                          aria-current={active ? "page" : undefined}
                          className={cn(
                            "flex items-center justify-between rounded-xl px-4 py-3 text-[15px] font-medium transition-colors",
                            active
                              ? "bg-gradient-to-r from-brand-cyan/15 via-brand-blue/10 to-brand-purple/10 text-foreground ring-1 ring-brand-cyan/25"
                              : "text-muted-foreground hover:bg-white/[0.05] hover:text-foreground",
                          )}
                        >
                          <span>{t(item.key)}</span>
                          <span className="font-mono text-[11px] text-muted-foreground/60">
                            0{index + 1}
                          </span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>

                <div className="my-4 h-px bg-white/[0.07]" />

                <ul className="space-y-1">
                  {SECONDARY_NAV.map((item) => {
                    const active = isActive(pathname, item.href);
                    return (
                      <li key={item.key}>
                        <Link
                          href={item.href}
                          onClick={() => setOpen(false)}
                          aria-current={active ? "page" : undefined}
                          className={cn(
                            "flex items-center justify-between rounded-xl px-4 py-3 text-sm font-medium transition-colors",
                            active
                              ? "bg-white/[0.06] text-foreground"
                              : "text-muted-foreground hover:bg-white/[0.05] hover:text-foreground",
                          )}
                        >
                          <span>{t(item.key)}</span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </nav>

              <div className="space-y-4 border-t border-white/[0.07] p-5">
                {siteConfig.youtubeUrl && (
                  <a
                    href={siteConfig.youtubeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setOpen(false)}
                    aria-label={youtubeAria}
                    className={cn(brandButton({ variant: "gradient", size: "lg" }), "w-full")}
                  >
                    <SiYoutube aria-hidden="true" />
                    <span>{common("youtube")}</span>
                    <LuArrowUpRight aria-hidden="true" />
                  </a>
                )}
                <div className="flex items-center justify-between gap-3">
                  <span className="text-xs text-muted-foreground">{common("switchLanguage")}</span>
                  <LanguageSwitcher
                    label={common("switchLanguage")}
                    labels={languageLabels}
                    onSwitch={() => setOpen(false)}
                  />
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}

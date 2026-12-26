import { getLocale, getTranslations } from "next-intl/server";
import { LuArrowRight, LuArrowUpRight, LuCompass, LuGlobe, LuLayers, LuShieldCheck } from "react-icons/lu";
import { SiYoutube } from "react-icons/si";
import { siteConfig } from "@/content/site";
import { asLocale } from "@/content/types";
import { Link } from "@/i18n/navigation";
import { brandButton } from "@/lib/button-styles";
import { cn } from "@/lib/utils";

/**
 * Full-viewport hero. The 3D space scene (SpaceBackdrop) sits behind this
 * section as a fixed layer, with the sun and planets composed on the right so
 * the copy column here never competes with them. CSS scrims keep text contrast
 * high on every screen size.
 */
export async function HeroSection() {
  const t = await getTranslations("Home.Hero");
  const common = await getTranslations("Common");
  const locale = asLocale(await getLocale());

  const chips = [
    { icon: LuLayers, label: t("chipCategories") },
    { icon: LuShieldCheck, label: t("chipResearch") },
    { icon: LuGlobe, label: t("chipLanguages") },
  ];

  return (
    <section
      id="hero"
      className="relative flex min-h-[100svh] items-center overflow-hidden pt-[42svh] pb-12 lg:pt-28 lg:pb-28 xl:pt-32 xl:pb-32"
    >
      {/* Legibility scrims: soft dark gradient on the copy side (desktop) and
          a lower fade behind the copy on phones, where the scene sits above. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[64%] bg-[linear-gradient(180deg,transparent_0%,rgba(5,7,17,0.55)_28%,rgba(5,7,17,0.9)_62%,#050711_100%)] lg:hidden"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 hidden bg-[linear-gradient(90deg,rgba(5,7,17,0.96)_0%,rgba(5,7,17,0.88)_28%,rgba(5,7,17,0.56)_48%,rgba(5,7,17,0.18)_62%,transparent_76%)] lg:block"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-44 bg-gradient-to-b from-transparent via-[#050711]/70 to-[#050711]"
      />

      <div className="relative mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-[44rem] lg:max-w-[36rem] xl:max-w-[43rem]">
          <p
            className="hero-rise inline-flex items-center gap-2 rounded-full border border-brand-cyan/25 bg-brand-cyan/[0.07] px-3.5 py-1.5 text-xs font-medium text-brand-cyan backdrop-blur sm:text-[13px]"
            style={{ animationDelay: "0.05s" }}
          >
            <span aria-hidden="true" className="pulse-dot size-1.5 rounded-full bg-brand-cyan" />
            {t("badge")}
          </p>

          <h1
            className="hero-rise font-heading mt-6 text-[clamp(2.3rem,6.2vw,4.5rem)] leading-[1.14] font-bold text-balance text-foreground [text-shadow:0_2px_28px_rgba(5,7,17,0.85)] sm:leading-[1.1]"
            style={{ animationDelay: "0.14s" }}
          >
            <span className="block">{t("titleLine1")}</span>
            <span className="text-gradient-brand block pb-1.5">{t("titleAccent")}</span>
          </h1>

          <p
            className="hero-rise font-latin mt-5 inline-flex items-center gap-2.5 text-[11px] font-semibold tracking-[0.26em] text-foreground/75 uppercase sm:text-xs"
            style={{ animationDelay: "0.22s" }}
          >
            <span
              aria-hidden="true"
              className="h-px w-7 bg-gradient-to-r from-brand-cyan to-brand-purple"
            />
            {t("tagline")}
          </p>

          <p
            className="hero-rise mt-5 max-w-xl text-[15.5px] leading-8 text-foreground/80 sm:text-[17px] sm:leading-9"
            style={{ animationDelay: "0.3s" }}
          >
            {t("description")}
          </p>

          <div
            className="hero-rise mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center"
            style={{ animationDelay: "0.38s" }}
          >
            <Link href="/explore" className={cn(brandButton({ variant: "gradient", size: "lg" }), "w-full sm:w-auto")}>
              <LuCompass aria-hidden="true" />
              <span>{t("primaryCta")}</span>
              <LuArrowRight
                aria-hidden="true"
                className="transition-transform duration-300 group-hover:translate-x-0.5"
              />
            </Link>
            {siteConfig.youtubeUrl && (
              <a
                href={siteConfig.youtubeUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${t("secondaryCta")} — ${common("youtubeNewTab")}`}
                className={cn(brandButton({ variant: "outline", size: "lg" }), "w-full backdrop-blur sm:w-auto")}
              >
                <SiYoutube aria-hidden="true" />
                <span>{t("secondaryCta")}</span>
                <LuArrowUpRight aria-hidden="true" className="opacity-70" />
              </a>
            )}
          </div>

          <ul
            className="hero-rise mt-9 flex flex-wrap gap-x-5 gap-y-2.5 text-[13px] text-muted-foreground"
            style={{ animationDelay: "0.46s" }}
          >
            {chips.map((chip) => (
              <li key={chip.label} className="inline-flex items-center gap-2">
                <chip.icon aria-hidden="true" className="size-4 text-brand-cyan/90" />
                <span>{chip.label}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <a
        href="#documentaries"
        className="scroll-bob absolute inset-x-0 bottom-6 mx-auto hidden w-fit flex-col items-center gap-2 text-[10.5px] font-medium tracking-[0.22em] text-muted-foreground/80 uppercase transition-colors hover:text-brand-cyan sm:flex"
        aria-label={t("scrollHint")}
      >
        <span>{t("scrollHint")}</span>
        <span
          aria-hidden="true"
          className="flex h-8 w-5 items-start justify-center rounded-full border border-white/15 p-1"
        >
          <span className="size-1.5 rounded-full bg-brand-cyan" />
        </span>
      </a>

      {/* Hidden locale hint for screen readers / hydration consistency */}
      <span className="sr-only" lang={locale}>
        {t("tagline")}
      </span>
    </section>
  );
}

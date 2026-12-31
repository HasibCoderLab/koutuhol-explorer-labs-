import { getLocale, getTranslations } from "next-intl/server";
import { LuArrowRight, LuArrowUpRight, LuCompass, LuGlobe, LuLayers, LuShieldCheck } from "react-icons/lu";
import { SiYoutube } from "react-icons/si";
import { siteConfig } from "@/content/site";
import { asLocale } from "@/content/types";
import { Link } from "@/i18n/navigation";
import { brandButton } from "@/lib/button-styles";
import { cn } from "@/lib/utils";

/**
 * Full-viewport hero inside the ~150vh scroll journey.
 *
 * The stage is sticky, so native scrolling drives the scroll-linked blast
 * (see ScrollController + scroll-progress.ts) while the next section rises
 * over it. All copy stays real HTML: the marked text lines are sampled into
 * canvas particles inside the shared WebGL scene, and the copy itself fades
 * with CSS. Without JavaScript or with reduced motion the journey collapses
 * back to a normal hero with everything visible.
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
    <div id="hero-journey" className="hero-journey relative">
      <section
        id="hero"
        className="hero-stage sticky top-0 flex min-h-[100svh] items-center overflow-hidden pt-[42svh] pb-12 lg:pt-28 lg:pb-28 xl:pt-32 xl:pb-32"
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

        {/* CSS light layers, driven by --hero-* variables from ScrollController.
            The veil + core add a light flood in both WebGL and static modes;
            rays + ring are shown only when the static fallback is active, so
            the WebGL blast shader is never doubled. */}
        <div
          aria-hidden="true"
          className="hero-blast pointer-events-none absolute inset-0 z-0 overflow-hidden"
        >
          <div className="hero-blast-veil" />
          <div className="hero-blast-rays" />
          <div className="hero-blast-ring" />
          <div className="hero-blast-core" />
        </div>

        <div
          data-hero-copy
          className="hero-copy relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8"
        >
          <div className="max-w-[44rem] lg:max-w-[36rem] xl:max-w-[43rem]">
            <p
              className="hero-rise inline-flex items-center gap-2 rounded-full border border-brand-cyan/25 bg-brand-cyan/[0.07] px-3.5 py-1.5 text-xs font-medium text-brand-cyan backdrop-blur sm:text-[13px]"
              style={{ animationDelay: "0.05s" }}
            >
              <span aria-hidden="true" className="pulse-dot size-1.5 rounded-full bg-brand-cyan" />
              <span data-hero-particles>{t("badge")}</span>
            </p>

            <h1
              className="hero-rise font-heading mt-6 text-[clamp(2.3rem,6.2vw,4.5rem)] leading-[1.14] font-bold text-balance text-foreground [text-shadow:0_2px_28px_rgba(5,7,17,0.85)] sm:leading-[1.1]"
              style={{ animationDelay: "0.14s" }}
            >
              <span className="block" data-hero-particles>
                {t("titleLine1")}
              </span>
              <span className="text-gradient-brand block pb-1.5" data-hero-particles>
                {t("titleAccent")}
              </span>
            </h1>

            <p
              className="hero-rise font-latin mt-5 inline-flex items-center gap-2.5 text-[11px] font-semibold tracking-[0.26em] text-foreground/75 uppercase sm:text-xs"
              style={{ animationDelay: "0.22s" }}
            >
              <span
                aria-hidden="true"
                className="h-px w-7 bg-gradient-to-r from-brand-cyan to-brand-purple"
              />
              <span data-hero-particles>{t("tagline")}</span>
            </p>

            <p
              className="hero-rise mt-5 max-w-xl text-[15.5px] leading-8 text-foreground/80 sm:text-[17px] sm:leading-9"
              style={{ animationDelay: "0.3s" }}
              data-hero-particles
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

        <div className="hero-scroll-hint absolute inset-x-0 bottom-6 z-20 hidden justify-center sm:flex">
          <a
            href="#documentaries"
            className="scroll-bob flex w-fit flex-col items-center gap-2 text-[10.5px] font-medium tracking-[0.22em] text-muted-foreground/80 uppercase transition-colors hover:text-brand-cyan"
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
        </div>

        {/* Hidden locale hint for screen readers / hydration consistency */}
        <span className="sr-only" lang={locale}>
          {t("tagline")}
        </span>
      </section>

      {/* Extra native scroll distance that drives the blast. The wrapper is
          therefore hero height + 50svh (≈150svh on desktop); on tall phones
          the extra height keeps the next section from peeking in early. */}
      <div aria-hidden="true" className="hero-journey-spacer" />
    </div>
  );
}

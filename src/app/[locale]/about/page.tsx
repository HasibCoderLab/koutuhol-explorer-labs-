import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getLocale, getTranslations } from "next-intl/server";
import {
  LuCompass,
  LuFileCheck,
  LuLightbulb,
  LuQuote,
  LuRocket,
  LuTelescope,
} from "react-icons/lu";
import { Reveal } from "@/components/motion/reveal";
import { PageHero } from "@/components/site/page-hero";
import { SectionHeading } from "@/components/site/section-heading";
import { siteConfig } from "@/content/site";
import { asLocale } from "@/content/types";
import { routing } from "@/i18n/routing";
import { buildPageMetadata } from "@/lib/metadata";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  const t = await getTranslations({ locale, namespace: "AboutPage" });
  const meta = await getTranslations({ locale, namespace: "Metadata" });

  return buildPageMetadata({
    locale,
    path: "/about",
    title: meta("aboutTitle"),
    description: t("description"),
    ogAlt: meta("ogAlt"),
  });
}

const PALETTE = [
  { name: "Deep Space", hex: "#050711" },
  { name: "Midnight Navy", hex: "#0B1024" },
  { name: "Electric Cyan", hex: "#00D9FF" },
  { name: "Neon Blue", hex: "#168BFF" },
  { name: "Explorer Purple", hex: "#A855F7" },
  { name: "Magenta", hex: "#D946EF" },
  { name: "Pure White", hex: "#F8FAFC" },
  { name: "Muted Silver", hex: "#9CA3AF" },
] as const;

export default async function AboutPage() {
  const t = await getTranslations("AboutPage");
  const common = await getTranslations("Common");
  const locale = asLocale(await getLocale());
  const brandName = locale === "bn" ? siteConfig.name.bn : siteConfig.name.en;

  const values = [
    { icon: LuLightbulb, title: t("value1Title"), text: t("value1Text") },
    { icon: LuFileCheck, title: t("value2Title"), text: t("value2Text") },
    { icon: LuQuote, title: t("value3Title"), text: t("value3Text") },
  ];

  return (
    <>
      <PageHero
        eyebrow={t("eyebrow")}
        title={t("title")}
        accent={t("titleAccent")}
        description={t("description")}
      />

      <div className="relative bg-[linear-gradient(180deg,#0b1024_0%,#050711_18%,#050711_100%)]">
        {/* Story + mission/vision */}
        <section className="py-10 sm:py-14">
          <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8">
            <Reveal className="lg:col-span-6">
              <p className="font-latin text-[11px] font-semibold tracking-[0.22em] text-brand-cyan uppercase">
                {t("storyTitle")}
              </p>
              <h2 className="font-heading mt-4 text-[1.8rem] leading-tight font-bold text-balance text-foreground sm:text-[2.2rem]">
                {t("title")}{" "}
                <span className="text-gradient-brand">{t("titleAccent")}</span>
              </h2>
              <p className="mt-5 text-[15.5px] leading-8 text-foreground/80 sm:leading-9">
                {t("storyP1")}
              </p>
              <p className="mt-4 text-[15.5px] leading-8 text-muted-foreground sm:leading-9">
                {t("storyP2")}
              </p>
            </Reveal>

            <div className="flex flex-col gap-5 lg:col-span-6">
              <Reveal delay={0.08}>
                <div className="glass-panel relative overflow-hidden rounded-3xl p-6 sm:p-8">
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-20 -right-14 size-56 rounded-full bg-brand-cyan/15 blur-3xl"
                  />
                  <span className="relative flex size-11 items-center justify-center rounded-2xl border border-brand-cyan/25 bg-brand-cyan/[0.08] text-brand-cyan">
                    <LuRocket aria-hidden="true" className="size-5" />
                  </span>
                  <h3 className="font-heading relative mt-5 text-xl font-bold text-foreground">
                    {t("missionTitle")}
                  </h3>
                  <p className="relative mt-2.5 text-[15px] leading-8 text-muted-foreground">
                    {t("missionText")}
                  </p>
                </div>
              </Reveal>

              <Reveal delay={0.14}>
                <div className="glass-panel relative overflow-hidden rounded-3xl p-6 sm:p-8">
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -bottom-20 -left-14 size-56 rounded-full bg-brand-purple/20 blur-3xl"
                  />
                  <span className="relative flex size-11 items-center justify-center rounded-2xl border border-brand-purple/30 bg-brand-purple/[0.1] text-brand-purple">
                    <LuTelescope aria-hidden="true" className="size-5" />
                  </span>
                  <h3 className="font-heading relative mt-5 text-xl font-bold text-foreground">
                    {t("visionTitle")}
                  </h3>
                  <p className="relative mt-2.5 text-[15px] leading-8 text-muted-foreground">
                    {t("visionText")}
                  </p>
                </div>
              </Reveal>
            </div>
          </div>
        </section>

        {/* Values */}
        <section className="py-14 sm:py-18">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <Reveal>
              <SectionHeading
                eyebrow={t("valuesEyebrow")}
                title={t("valuesTitle")}
              />
            </Reveal>
            <div className="mt-10 grid gap-5 md:grid-cols-3">
              {values.map((value, index) => (
                <Reveal key={value.title} delay={index * 0.08} className="h-full">
                  <article className="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-white/[0.08] bg-[#0B1024]/75 p-6 transition-all duration-500 hover:-translate-y-1 hover:border-brand-cyan/25 sm:p-7">
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute -top-16 -right-12 size-40 rounded-full bg-brand-blue/20 blur-3xl transition-opacity duration-500 group-hover:opacity-80"
                    />
                    <span className="font-latin relative text-xs font-semibold tracking-[0.2em] text-muted-foreground/60 tabular-nums">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="relative mt-5 flex size-12 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.05] text-brand-cyan">
                      <value.icon aria-hidden="true" className="size-5" />
                    </span>
                    <h3 className="font-heading relative mt-5 text-xl leading-snug font-bold text-foreground">
                      {value.title}
                    </h3>
                    <p className="relative mt-2.5 text-[14.5px] leading-7 text-muted-foreground">
                      {value.text}
                    </p>
                  </article>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* Brand identity: palette + lockup */}
        <section className="pb-20 sm:pb-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="relative overflow-hidden rounded-[2rem] border border-white/[0.08] bg-gradient-to-br from-[#0B1024] via-[#070c1c] to-[#0B1024] p-6 sm:rounded-[2.5rem] sm:p-10 lg:p-14">
              <div
                aria-hidden="true"
                className="bg-grid-faint mask-fade-y pointer-events-none absolute inset-0 opacity-50"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-32 right-[-8%] size-[24rem] rounded-full bg-brand-purple/15 blur-[110px]"
              />

              <div className="relative">
                <SectionHeading
                  eyebrow={t("paletteEyebrow")}
                  title={t("paletteTitle")}
                  description={t("paletteDescription")}
                />

                <Reveal className="mt-10">
                  <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
                    {PALETTE.map((color) => (
                      <li
                        key={color.hex}
                        className="rounded-2xl border border-white/[0.08] bg-[#050711]/70 p-3 backdrop-blur-sm"
                      >
                        <span
                          aria-hidden="true"
                          className="block h-16 rounded-xl ring-1 ring-white/10 sm:h-20"
                          style={{ backgroundColor: color.hex }}
                        />
                        <p className="font-latin mt-3 text-xs font-semibold text-foreground">
                          {color.name}
                        </p>
                        <p className="font-latin mt-0.5 text-[11px] tracking-[0.08em] text-muted-foreground uppercase">
                          {color.hex}
                        </p>
                      </li>
                    ))}
                  </ul>
                </Reveal>

                <Reveal delay={0.08} className="mt-8">
                  <div className="flex flex-col items-start gap-6 rounded-3xl border border-white/[0.08] bg-[#050711]/70 p-6 backdrop-blur-sm sm:flex-row sm:items-center sm:justify-between sm:p-8">
                    <div className="flex items-center gap-5">
                      <Image
                        src="/brand/logo-mark.png"
                        alt=""
                        width={366}
                        height={440}
                        className="h-16 w-auto sm:h-20"
                      />
                      <div>
                        <p className="font-heading text-xl leading-tight font-bold text-foreground sm:text-2xl">
                          {brandName}
                        </p>
                        <p className="font-latin mt-1.5 text-[11px] font-semibold tracking-[0.24em] text-brand-cyan uppercase">
                          {common("tagline")}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2.5 text-xs text-muted-foreground">
                      <LuCompass aria-hidden="true" className="size-4 text-brand-purple" />
                      <span>{t("eyebrow")}</span>
                    </div>
                  </div>
                </Reveal>
              </div>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}

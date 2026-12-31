import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getLocale, getTranslations } from "next-intl/server";
import { LuArrowRight, LuCircleHelp, LuFileCheck, LuSparkles } from "react-icons/lu";
import { ContactForm } from "@/components/forms/contact-form";
import { Reveal } from "@/components/motion/reveal";
import { PageHero } from "@/components/site/page-hero";
import { routing } from "@/i18n/routing";
import { brandButton } from "@/lib/button-styles";
import { buildPageMetadata } from "@/lib/metadata";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  const t = await getTranslations({ locale, namespace: "ContactPage" });
  const meta = await getTranslations({ locale, namespace: "Metadata" });

  return buildPageMetadata({
    locale,
    path: "/contact",
    title: meta("contactTitle"),
    description: t("description"),
    ogAlt: meta("ogAlt"),
  });
}

export default async function ContactPage() {
  const t = await getTranslations("ContactPage");
  const locale = await getLocale();

  const items = [
    { icon: LuFileCheck, title: t("info1Title"), text: t("info1Text") },
    { icon: LuSparkles, title: t("info2Title"), text: t("info2Text") },
    { icon: LuCircleHelp, title: t("info3Title"), text: t("info3Text") },
  ];

  return (
    <>
      <PageHero
        eyebrow={t("eyebrow")}
        title={t("title")}
        accent={t("titleAccent")}
        description={t("description")}
      />

      <div className="relative bg-[linear-gradient(180deg,#0b1024_0%,#050711_20%,#050711_100%)] pt-2 pb-20 sm:pb-24">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:gap-10 lg:px-8">
          <Reveal className="lg:col-span-5">
            <div className="lg:sticky lg:top-28">
              <h2 className="font-heading text-2xl leading-snug font-bold text-balance text-foreground sm:text-[1.7rem]">
                {t("infoTitle")}
              </h2>
              <ul className="mt-6 space-y-5">
                {items.map((item) => (
                  <li key={item.title} className="flex items-start gap-4">
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-brand-cyan">
                      <item.icon aria-hidden="true" className="size-[18px]" />
                    </span>
                    <div>
                      <h3 className="font-heading text-[16.5px] leading-snug font-bold text-foreground">
                        {item.title}
                      </h3>
                      <p className="mt-1.5 text-[14px] leading-7 text-muted-foreground">{item.text}</p>
                    </div>
                  </li>
                ))}
              </ul>

              <a
                href={`/${locale}#ask`}
                className={`${brandButton({ variant: "outline", size: "md" })} mt-8`}
              >
                <LuCircleHelp aria-hidden="true" />
                {t("askLink")}
                <LuArrowRight
                  aria-hidden="true"
                  className="transition-transform duration-300 group-hover:translate-x-0.5"
                />
              </a>
            </div>
          </Reveal>

          <Reveal delay={0.08} className="lg:col-span-7">
            <ContactForm />
          </Reveal>
        </div>
      </div>
    </>
  );
}

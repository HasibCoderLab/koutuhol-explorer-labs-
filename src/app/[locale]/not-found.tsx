import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { LuArrowUpRight, LuCompass, LuHouse } from "react-icons/lu";
import { Link } from "@/i18n/navigation";
import { brandButton } from "@/lib/button-styles";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Metadata");
  return {
    title: t("notFoundTitle"),
    description: t("description"),
  };
}

export default async function NotFound() {
  const t = await getTranslations("NotFound");
  const common = await getTranslations("Common");

  return (
    <section className="relative flex min-h-[78vh] items-center justify-center overflow-hidden px-4 pt-28 pb-20 sm:px-6">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 h-[30rem] w-[30rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand-purple/15 blur-[120px]"
      />
      <div className="relative mx-auto max-w-xl text-center">
        <p className="font-heading text-[clamp(6rem,22vw,11rem)] leading-none font-bold tracking-tight">
          <span className="text-gradient-brand">৪০৪</span>
        </p>
        <h1 className="font-heading mt-2 text-3xl font-bold tracking-tight text-balance text-foreground sm:text-4xl">
          {t("title")}
        </h1>
        <p className="mx-auto mt-4 max-w-md text-[15px] leading-8 text-muted-foreground">
          {t("description")}
        </p>
        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link href="/" className={brandButton({ variant: "gradient", size: "lg" })}>
            <LuHouse aria-hidden="true" />
            {t("home")}
          </Link>
          <Link href="/explore" className={brandButton({ variant: "glass", size: "lg" })}>
            <LuCompass aria-hidden="true" />
            {t("explore")}
            <LuArrowUpRight aria-hidden="true" className="opacity-70" />
          </Link>
        </div>
        <p className="mt-10 text-xs font-medium tracking-[0.2em] text-muted-foreground/70 uppercase">
          {common("tagline")}
        </p>
      </div>
    </section>
  );
}

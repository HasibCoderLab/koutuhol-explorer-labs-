"use client";

import { useEffect } from "react";
import { useTranslations } from "next-intl";
import { LuRotateCw, LuTriangleAlert } from "react-icons/lu";
import { brandButton } from "@/lib/button-styles";
import { cn } from "@/lib/utils";

/**
 * Localized error boundary for pages under /[locale]. Keeps the layout
 * (header, footer, static starfield) intact and offers a retry.
 */
export default function LocaleError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const t = useTranslations("ErrorPage");

  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <section className="relative flex min-h-[70vh] items-center justify-center px-4 pt-28 pb-20 sm:px-6">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 size-[26rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand-purple/15 blur-[120px]"
      />
      <div className="relative mx-auto max-w-lg text-center">
        <span className="mx-auto flex size-16 items-center justify-center rounded-3xl border border-white/10 bg-white/[0.04] text-brand-cyan">
          <LuTriangleAlert aria-hidden="true" className="size-7" />
        </span>
        <h1 className="font-heading mt-6 text-3xl font-bold text-balance text-foreground sm:text-4xl">
          {t("title")}
        </h1>
        <p className="mx-auto mt-4 max-w-md text-[15px] leading-8 text-muted-foreground">
          {t("description")}
        </p>
        <button
          type="button"
          onClick={reset}
          className={cn(brandButton({ variant: "gradient", size: "lg" }), "mt-8")}
        >
          <LuRotateCw aria-hidden="true" />
          {t("retry")}
        </button>
      </div>
    </section>
  );
}

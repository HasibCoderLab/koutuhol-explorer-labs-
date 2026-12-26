import { getTranslations } from "next-intl/server";
import type { AppLocale } from "@/i18n/routing";

/** Localized labels passed into reusable content cards on server pages. */
export async function getContentLabels(locale: AppLocale) {
  const common = await getTranslations({ locale, namespace: "Common" });

  return {
    sample: common("sample"),
    read: common("readArticle"),
    minutes: (count: number) => common("minutes", { count }),
    claimTier: common("claimTier"),
    publishedOn: common("publishedOn"),
  };
}

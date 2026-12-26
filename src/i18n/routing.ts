import { defineRouting } from "next-intl/routing";

export const locales = ["bn", "en"] as const;
export type AppLocale = (typeof locales)[number];

export const routing = defineRouting({
  locales,
  defaultLocale: "bn",
  localePrefix: "always",
});

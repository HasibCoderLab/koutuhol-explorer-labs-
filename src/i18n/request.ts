import { hasLocale } from "next-intl";
import { getRequestConfig } from "next-intl/server";
import * as rootParams from "next/root-params";
import { notFound } from "next/navigation";
import { routing } from "./routing";

export default getRequestConfig(async ({ locale }) => {
  // Reading the locale from `next/root-params` keeps every route static and
  // compatible with Cache Components (no headers() lookup, no setRequestLocale).
  const requested = locale ?? (await rootParams.locale());

  if (!hasLocale(routing.locales, requested)) {
    notFound();
  }

  return {
    locale: requested,
    timeZone: "Asia/Dhaka",
    messages: (await import(`../../messages/${requested}.json`)).default,
  };
});

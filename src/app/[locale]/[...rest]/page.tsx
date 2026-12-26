import { notFound } from "next/navigation";

/**
 * Catch-all for unknown paths inside a locale (e.g. /bn/does-not-exist).
 * Delegates to `[locale]/not-found.tsx` so the 404 page stays localized.
 */
export default function CatchAllPage() {
  notFound();
}

import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";

export default createMiddleware(routing);

export const config = {
  // Skip API routes, Next internals and any request that looks like a file.
  matcher: "/((?!api|trpc|_next|_vercel|.*\\..*).*)",
};

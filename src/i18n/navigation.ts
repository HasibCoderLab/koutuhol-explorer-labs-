import { createNavigation } from "next-intl/navigation";
import { routing } from "./routing";

// Lightweight wrappers around Next.js navigation APIs that understand the
// localized routes (/bn/... and /en/...).
export const { Link, redirect, usePathname, useRouter, getPathname } =
  createNavigation(routing);

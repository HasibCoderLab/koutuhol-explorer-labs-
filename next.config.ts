import createMDX from "@next/mdx";
import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const nextConfig: NextConfig = {
  // Cache Components + Partial Prefetching are kept enabled. They work with
  // next-intl when the locale is read via `next/root-params` (see
  // src/i18n/request.ts). If a future next-intl upgrade breaks this, switch
  // both flags to false and tell the team.
  cacheComponents: true,
  partialPrefetching: true,
  pageExtensions: ["js", "jsx", "ts", "tsx", "md", "mdx"],
  poweredByHeader: false,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

// Turbopack needs serializable plugin names (strings) instead of functions.
const withMDX = createMDX({
  options: {
    remarkPlugins: ["remark-gfm", "remark-frontmatter"],
  },
});

export default withNextIntl(withMDX(nextConfig));

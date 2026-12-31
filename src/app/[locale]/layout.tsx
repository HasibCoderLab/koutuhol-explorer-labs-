import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getMessages, getTranslations } from "next-intl/server";
import { Hind_Siliguri, Inter, Noto_Sans_Bengali, Space_Grotesk } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { ExperienceRoot } from "@/components/experience/experience-root";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { Toaster } from "@/components/ui/sonner";
import { siteConfig } from "@/content/site";
import { routing } from "@/i18n/routing";
import { serializeJsonLd } from "@/lib/json-ld";
import "../globals.css";

const hindSiliguri = Hind_Siliguri({
  variable: "--font-hind-siliguri",
  subsets: ["bengali", "latin"],
  weight: ["300", "400", "500", "600", "700"],
  display: "swap",
});

const notoSansBengali = Noto_Sans_Bengali({
  variable: "--font-noto-sans-bengali",
  subsets: ["bengali", "latin"],
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
  display: "swap",
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export const viewport: Viewport = {
  themeColor: "#050711",
  colorScheme: "dark",
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();

  const t = await getTranslations({ locale, namespace: "Metadata" });
  const siteName = locale === "en" ? siteConfig.name.en : siteConfig.name.bn;
  const ogAlt = t("ogAlt");
  const ogImage = { url: "/brand/YT-Logo-Same.png", width: 1237, height: 1237, alt: ogAlt };

  return {
    metadataBase: new URL(siteConfig.url),
    title: {
      default: t("title"),
      template: `%s | ${siteName}`,
    },
    description: t("description"),
    applicationName: siteName,
    authors: [{ name: siteName, url: siteConfig.url }],
    creator: siteName,
    publisher: siteName,
    formatDetection: { telephone: false, email: false, address: false },
    alternates: {
      canonical: `/${locale}`,
      languages: {
        "bn-BD": "/bn",
        "en-US": "/en",
        "x-default": "/bn",
      },
    },
    openGraph: {
      type: "website",
      siteName,
      title: t("title"),
      description: t("description"),
      url: `/${locale}`,
      locale: locale === "bn" ? "bn_BD" : "en_US",
      alternateLocale: locale === "bn" ? ["en_US"] : ["bn_BD"],
      images: [ogImage],
    },
    twitter: {
      card: "summary_large_image",
      title: t("title"),
      description: t("description"),
      images: [{ url: ogImage.url, width: ogImage.width, height: ogImage.height, alt: ogAlt }],
    },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: LayoutProps<"/[locale]">) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  const messages = await getMessages();
  const common = await getTranslations({ locale, namespace: "Common" });
  const brandName = locale === "en" ? siteConfig.name.en : siteConfig.name.bn;
  const alternateName = locale === "en" ? siteConfig.name.bn : siteConfig.name.en;

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${siteConfig.url}/#organization`,
        name: brandName,
        alternateName,
        url: siteConfig.url,
        logo: {
          "@type": "ImageObject",
          url: `${siteConfig.url}/brand/YT-Logo-Same.png`,
          width: 1237,
          height: 1237,
        },
        ...(siteConfig.youtubeUrl ? { sameAs: [siteConfig.youtubeUrl] } : {}),
      },
      {
        "@type": "WebSite",
        "@id": `${siteConfig.url}/#website`,
        url: `${siteConfig.url}/${locale}`,
        name: brandName,
        inLanguage: locale === "bn" ? "bn-BD" : "en-US",
        publisher: { "@id": `${siteConfig.url}/#organization` },
      },
    ],
  };

  return (
    <html
      lang={locale}
      className={`${hindSiliguri.variable} ${notoSansBengali.variable} ${spaceGrotesk.variable} ${inter.variable} dark h-full`}
    >
      <body className="static-space flex min-h-full flex-col overflow-x-clip bg-background font-sans text-foreground antialiased">
        {/* Static CSS space backdrop: visible behind the 3D canvas, for
            reduced-motion users, non-WebGL devices and inner pages. */}
        <div
          aria-hidden="true"
          className="static-space pointer-events-none fixed inset-0 -z-20 overflow-hidden"
        >
          <div className="stars-layer absolute inset-0 opacity-60" />
          <div className="stars-layer-far absolute inset-0" />
          <div className="absolute inset-x-0 bottom-0 h-[42vh] bg-gradient-to-t from-[#050711] via-[#050711]/70 to-transparent" />
        </div>

        {/* Shared experience shell: one WebGL canvas for every scene, a native
            scroll controller and the static fallback for reduced-motion /
            no-WebGL / failure cases. */}
        <ExperienceRoot />

        <noscript>
          <style>{`[data-reveal]{opacity:1!important;transform:none!important;filter:none!important}.hero-journey-spacer{display:none!important}.hero-stage{position:relative!important}.hero-next-section{margin-top:0!important}`}</style>
        </noscript>

        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:rounded-full focus:bg-brand-cyan focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-[#050711]"
        >
          {common("skipToContent")}
        </a>

        <NextIntlClientProvider locale={locale} messages={messages}>
          <SiteHeader />
          <main id="main-content" tabIndex={-1} className="relative flex-1 outline-none">
            {children}
          </main>
          <SiteFooter />
          <Toaster position="top-center" richColors={false} closeButton />
        </NextIntlClientProvider>

        <Analytics />
        <SpeedInsights />

        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: serializeJsonLd(jsonLd),
          }}
        />
      </body>
    </html>
  );
}

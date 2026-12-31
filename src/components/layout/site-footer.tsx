import Image from "next/image";
import { getLocale, getTranslations } from "next-intl/server";
import { SiYoutube } from "react-icons/si";
import { LuArrowUpRight, LuShieldCheck, LuSparkles } from "react-icons/lu";
import { siteConfig } from "@/content/site";
import { Link } from "@/i18n/navigation";
import { brandButton } from "@/lib/button-styles";
import { getCurrentYear } from "@/lib/site-time";
import { cn } from "@/lib/utils";

export async function SiteFooter() {
  const t = await getTranslations("Footer");
  const nav = await getTranslations("Nav");
  const common = await getTranslations("Common");
  const locale = await getLocale();
  const year = await getCurrentYear();
  const brandName = locale === "en" ? siteConfig.name.en : siteConfig.name.bn;

  const exploreLinks = [
    { label: nav("home"), href: "/" },
    { label: nav("explore"), href: "/explore" },
    { label: nav("categories"), href: "/categories" },
    { label: nav("blog"), href: "/blog" },
  ];
  const labLinks = [
    { label: nav("about"), href: "/about" },
    { label: nav("mindLab"), href: "/mind-lab" },
    { label: nav("discovery"), href: "/discovery" },
    { label: nav("research"), href: "/research-policy" },
    { label: nav("contact"), href: "/contact" },
  ];

  return (
    <footer className="relative border-t border-white/[0.07] bg-[#050711]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-brand-cyan/60 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 left-1/2 h-72 w-[46rem] max-w-full -translate-x-1/2 rounded-full bg-brand-blue/10 blur-[110px]"
      />

      <div className="relative mx-auto grid max-w-7xl gap-12 px-4 pt-16 pb-12 sm:px-6 lg:grid-cols-12 lg:gap-8 lg:px-8">
        <div className="lg:col-span-5">
          <Link
            href="/"
            aria-label={common("brandName")}
            className="inline-block w-[200px] overflow-hidden rounded-2xl ring-1 ring-white/10 transition-shadow hover:shadow-[0_0_36px_-10px_rgba(0,217,255,0.45)] sm:w-[230px]"
          >
            <Image
              src="/brand/logo-lockup.png"
              alt={common("brandName")}
              width={774}
              height={490}
              sizes="230px"
              className="h-auto w-full"
            />
          </Link>
          <p className="mt-5 max-w-md text-sm leading-7 text-muted-foreground">
            {t("description")}
          </p>
          {siteConfig.youtubeUrl && (
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <a
                href={siteConfig.youtubeUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${t("youtubeLabel")} — ${common("youtubeNewTab")}`}
                className={brandButton({ variant: "outline", size: "sm" })}
              >
                <SiYoutube aria-hidden="true" />
                <span>{t("youtubeLabel")}</span>
                <LuArrowUpRight aria-hidden="true" className="opacity-70" />
              </a>
            </div>
          )}
          <p className="mt-6 text-xs font-medium tracking-[0.22em] text-muted-foreground/70 uppercase">
            {common("tagline")}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-7">
          <FooterColumn title={t("exploreTitle")}>
            {exploreLinks.map((link) => (
              <FooterLink key={link.href} href={link.href}>
                {link.label}
              </FooterLink>
            ))}
          </FooterColumn>

          <FooterColumn title={t("labsTitle")}>
            {labLinks.map((link) => (
              <FooterLink key={link.href} href={link.href}>
                {link.label}
              </FooterLink>
            ))}
          </FooterColumn>

          <FooterColumn title={t("transparencyTitle")}>
            <li>
              <a
                href={`/${locale}#ask`}
                className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-brand-cyan"
              >
                {nav("askQuestion")}
              </a>
            </li>
            <li>
              <Link
                href="/research-policy"
                className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-brand-cyan"
              >
                <LuShieldCheck aria-hidden="true" className="size-3.5 text-brand-cyan/80" />
                {t("researchLink")}
              </Link>
            </li>
            {siteConfig.youtubeUrl && (
              <li>
                <a
                  href={siteConfig.youtubeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-brand-cyan"
                >
                  <SiYoutube aria-hidden="true" className="size-3.5 text-brand-cyan/80" />
                  {t("youtubeLabel")}
                  <LuArrowUpRight aria-hidden="true" className="size-3 opacity-70" />
                </a>
              </li>
            )}
          </FooterColumn>
        </div>
      </div>

      <div className="relative border-t border-white/[0.06]">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-6 text-xs leading-relaxed text-muted-foreground/80 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
          <p>
            © {year} {brandName}. {t("rights")}
          </p>
          <a
            href={siteConfig.textures.url}
            target="_blank"
            rel="noopener noreferrer"
            className={cn(
              "inline-flex items-center gap-1.5 transition-colors hover:text-brand-cyan",
              "underline-offset-4 hover:underline",
            )}
          >
            <LuSparkles aria-hidden="true" className="size-3.5 text-brand-cyan/70" />
            <span>{t("textureCredit")}</span>
            <LuArrowUpRight aria-hidden="true" className="size-3 opacity-70" />
          </a>
        </div>
      </div>
    </footer>
  );
}

function FooterColumn({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h2 className="text-[11px] font-semibold tracking-[0.2em] text-foreground/90 uppercase">
        {title}
      </h2>
      <span
        aria-hidden="true"
        className="mt-3 mb-4 block h-px w-8 bg-gradient-to-r from-brand-cyan to-transparent"
      />
      <ul className="space-y-3">{children}</ul>
    </div>
  );
}

function FooterLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <li>
      <Link
        href={href}
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-brand-cyan"
      >
        {children}
      </Link>
    </li>
  );
}

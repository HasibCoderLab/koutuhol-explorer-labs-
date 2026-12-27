import type { MDXComponents } from "mdx/types";
import { isExternalHttpHref, isSafeHref } from "@/lib/url";

/**
 * Components used when an MDX file is rendered through @next/mdx.
 * Keeps prose styling consistent whenever blog posts / stories are authored
 * as MDX in the future.
 */
export function useMDXComponents(components: MDXComponents): MDXComponents {
  return {
    h1: ({ children, ...props }) => (
      <h1 className="font-heading mt-10 mb-4 text-3xl font-bold tracking-tight text-foreground first:mt-0 sm:text-4xl" {...props}>
        {children}
      </h1>
    ),
    h2: ({ children, ...props }) => (
      <h2 className="font-heading mt-10 mb-3 text-2xl font-bold tracking-tight text-foreground sm:text-3xl" {...props}>
        {children}
      </h2>
    ),
    h3: ({ children, ...props }) => (
      <h3 className="font-heading mt-8 mb-2 text-xl font-bold text-foreground" {...props}>
        {children}
      </h3>
    ),
    p: ({ children, ...props }) => (
      <p className="my-4 text-base leading-8 text-foreground/85" {...props}>
        {children}
      </p>
    ),
    a: ({ children, href, ...props }) => {
      const safeHref = isSafeHref(href) ? href : undefined;
      const external = typeof safeHref === "string" && isExternalHttpHref(safeHref);
      return (
        <a
          {...props}
          className="font-medium text-brand-cyan underline underline-offset-4 transition-colors hover:text-brand-blue"
          href={safeHref}
          {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
        >
          {children}
        </a>
      );
    },
    ul: ({ children, ...props }) => (
      <ul className="my-4 list-disc space-y-2 pl-6 text-foreground/85 marker:text-brand-cyan" {...props}>
        {children}
      </ul>
    ),
    ol: ({ children, ...props }) => (
      <ol className="my-4 list-decimal space-y-2 pl-6 text-foreground/85 marker:text-brand-cyan" {...props}>
        {children}
      </ol>
    ),
    li: ({ children, ...props }) => (
      <li className="leading-8" {...props}>
        {children}
      </li>
    ),
    blockquote: ({ children, ...props }) => (
      <blockquote className="my-6 border-l-2 border-brand-cyan/60 bg-brand-cyan/5 py-2 pr-4 pl-5 text-lg leading-8 text-foreground/90 italic" {...props}>
        {children}
      </blockquote>
    ),
    code: ({ children, ...props }) => (
      <code className="rounded-md bg-white/[0.07] px-1.5 py-0.5 font-mono text-[0.9em] text-brand-cyan" {...props}>
        {children}
      </code>
    ),
    hr: ({ ...props }) => <hr className="my-10 border-white/10" {...props} />,
    strong: ({ children, ...props }) => (
      <strong className="font-semibold text-foreground" {...props}>
        {children}
      </strong>
    ),
    ...components,
  };
}

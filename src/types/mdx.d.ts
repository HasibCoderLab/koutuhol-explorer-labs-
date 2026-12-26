declare module "*.mdx" {
  import type { Element, MDXProps } from "mdx/types";
  import type { MdxFrontmatter } from "../lib/content/types";

  export const frontmatter: MdxFrontmatter;
  export default function MDXContent(props: MDXProps): Element;
}

# Master Website Development Instruction
## Koutuhol Explorer Labs
**Tagline: Question. Explore. Discover.**

### 1. Project Overview
Build a professional, modern, responsive Science & Curiosity Discovery Website for **কৌতূহল Explorer Labs**, a Bangladesh-based, Bengali-first science storytelling brand.

The website must encourage curiosity through scientific documentaries, YouTube Shorts, research-based articles, hypothetical scenarios, and discoveries.

This is a Science & Discovery Media Platform, not a generic blog or educational website.

### 2. Technology Stack
Use the latest stable, mutually compatible versions available at development time.

- Next.js (App Router)
- React
- TypeScript
- Tailwind CSS
- shadcn/ui
- Lucide React
- Motion
- MDX with Next.js MDX integration
- next-intl (Bengali and English)
- Zod
- React Hook Form
- Resend (contact and question submissions)
- pnpm
- ESLint
- Vercel Analytics and Speed Insights

Use stable releases only. Avoid experimental or unnecessary dependencies.

### 3. Brand Identity & Color Palette

Use the following exact brand colors throughout the website:

- Deep Space: `#050711` — Main background
- Midnight Navy: `#0B1024` — Section background
- Electric Cyan: `#00D9FF` — Primary accent
- Neon Blue: `#168BFF` — Links and highlights
- Explorer Purple: `#A855F7` — Secondary accent
- Magenta: `#D946EF` — Gradient highlight
- Pure White: `#F8FAFC` — Main typography
- Muted Silver: `#9CA3AF` — Secondary text

Signature gradient: Cyan → Blue → Purple.

Use a dark, space-inspired visual identity with subtle stars, nebula effects, cosmic backgrounds, and scientific visual elements.

Do not overcrowd the interface with neon effects. Maintain a clean, premium, minimalist appearance.

Use:
- Hind Siliguri for Bengali headings.
- Noto Sans Bengali for Bengali body text.
- Space Grotesk for English headings.
- Inter for English body text.

Use the supplied official brand logos and the provided homepage screenshot as primary visual references.

### 4. Website Pages & Structure

Build the following page templates:

1. **Home:** Hero section, featured documentaries, YouTube Shorts, eight content categories, research standards, audience question form, and footer.
2. **Explore:** Searchable and filterable content library containing stories, videos, and discoveries.
3. **Categories:** Overview of all eight content pillars.
4. **Category Details:** Individual landing pages for each content category.
5. **Story Details:** Full discovery pages with videos, scientific explanations, references, and related content.
6. **Blog:** Separate editorial blog listing with search and category filters.
7. **Blog Details:** Individual blog articles with images, structured content, references, and related posts.
8. **About:** Brand story, mission, philosophy, and identity.
9. **Research Policy:** Research standards, source credibility, fact-checking, and evidence classification.
10. **Contact:** Contact form and collaboration information.

### 5. Eight Content Pillars

Create dedicated categories for:

1. Human Science & Psychology
2. What If? & Hypothetical Science
3. Real-World Mysteries
4. Space & Astronomy
5. Human Evolution & Origins
6. Science, Technology & Future
7. Nature & Animal Science
8. Science & Discovery History

Keep these categories manageable through structured content data.

### 6. Homepage Design

Follow the supplied homepage reference.

Required sections:

- Minimal header with brand logo and navigation.
- Bengali/English language switcher.
- YouTube channel button.
- Large question-based hero section with supporting visual.
- Latest Documentaries (three-column desktop layout).
- এক মিনিটের কৌতূহল (four-column Shorts layout).
- Eight-category grid.
- Research Standards section.
- Audience Question submission form.
- Professional footer with social links.

Use the layout, spacing, typography, and minimalist appearance of the supplied reference rather than creating an entirely different design.

### 7. Blog & Advertisement Readiness

Blog must be a separate content system from the main Discovery Stories.

Include:
- Blog listing and details pages.
- Blog categories and search.
- Featured images and publication dates.
- Related articles.
- SEO metadata.
- Reserved advertisement placement components.

Prepare reusable advertisement components for future Google AdSense or other advertising integrations.

Do not display fake advertisements or integrate advertising networks in the initial release.

### 8. Content & Research Standards

Every scientific claim should be classified where appropriate:

- প্রতিষ্ঠিত তথ্য (Established Fact)
- হাইপোথিসিস (Hypothesis)
- অনুমান / কল্পনা (Speculation)

Support articles with credible research references, academic publications, and trusted scientific institutions.

Clearly distinguish verified facts from hypotheses and speculation.

### 9. Bengali & English Support

Implement complete bilingual architecture using next-intl.

- Bengali as the default language.
- English as the secondary language.
- Visible language switcher in the header.
- Separate localized routes, such as `/bn` and `/en`.
- Localized navigation, metadata, content, and interface text.
- Preserve the current page when switching languages whenever a translation exists.

Prepare the architecture for future content expansion in both languages.

### 10. Content Management Architecture

For the initial release, use MDX and structured content files.

Support:
- Stories
- Blog articles
- Categories
- YouTube videos
- Shorts
- References
- Featured content

Create reusable components and centralized content management structures.

Do not hardcode content separately into individual page components.

### 11. Future Backend Compatibility

Keep the architecture ready for future integration of:

- PostgreSQL
- Prisma ORM
- Admin Dashboard
- Content Management System
- Article and video publishing
- Audience question management
- Advertisement management
- Newsletter management

Do not build the database, authentication, or admin panel in the first release.

The audience question form should be prepared for email submission using Resend.

### 12. Design & Performance Requirements

- Fully responsive: mobile, tablet, and desktop.
- Mobile-first development.
- Fast loading and optimized images.
- Accessible navigation and forms.
- Smooth but subtle animations.
- Reduced-motion accessibility support.
- SEO-friendly routing and metadata.
- Open Graph and social sharing metadata.
- Sitemap and robots.txt.
- Structured data where appropriate.
- Clean and reusable component architecture.
- Proper loading, empty, and error states.
- No unnecessary dependencies or excessive animations.

### 13. Navigation

Use a clean navigation system:

Home | Explore | Categories | Blog | About

Include a prominent YouTube button and Bengali/English language switcher.

### 14. Deployment

Configure the project for seamless Vercel deployment.

Use environment variables for API keys and secrets. Include an `.env.example` file, clear setup instructions, and a production-ready build configuration.

### 15. Important Development Rules

- Build a complete, functional website, not just a static mockup.
- Do not use placeholder buttons or non-functional navigation.
- Use realistic Bengali sample content where actual content is unavailable.
- Do not invent scientific references or research citations.
- Preserve the supplied logo and brand identity.
- Do not mix content from SparkCodeLabs or PaathAI.
- Do not introduce unrelated colors or visual themes.
- Keep the implementation scalable and maintainable.
- Test all routes, language switching, forms, and production builds.

**Final Goal:**

Create a premium, cinematic, space-inspired, Bengali-first Science & Discovery platform that represents the identity of Koutuhol Explorer Labs and is ready to grow into a full-fledged digital media brand.

**Question. Explore. Discover.**
# সিকিউরিটি ও প্রোডাকশন হার্ডেনিং রিপোর্ট

প্রজেক্ট: Koutuhol Explorer Labs  
তারিখ: ২৭ ডিসেম্বর ২০২৬

ডিজাইন ও 3D সিনে কোনো পরিবর্তন করা হয়নি এবং নতুন কোনো প্যাকেজ যোগ করা হয়নি। সব পরিবর্তন এখনো **uncommitted** অবস্থায় আছে।

## যা ঠিক করা হয়েছে

### উচ্চ ঝুঁকি

- **ফর্ম ভ্যালিডেশন:** প্রশ্ন ও যোগাযোগ ফর্মের জন্য একটাই strict Zod schema (`src/lib/validation.ts`)। ট্রিম, min/max দৈর্ঘ্য, strict email, category allowlist, unknown field বাতিল, control character/header injection বাতিল এবং সার্ভারে সবসময় পুনরায় যাচাই হয়।
- **API সুরক্ষা:** শুধু `POST` চলে (অন্য method-এ `405`)। same-origin `Origin` যাচাই (`403`), JSON content-type (`415`), ১৬ KB body limit (`413`), malformed JSON (`400`) বাতিল।
- **স্প্যাম ও অপব্যবহার:** honeypot আগের মতোই আছে (silent `200`, মেইল যায় না)। ৩ সেকেন্ডের কম সময়ে জমা দিলে `429 too_fast` ও `Retry-After`; IP-ভিত্তিক ৫ বার/১০ মিনিট limit (`429 rate_limited`)।
- **ডাবল সাবমিট:** ক্লায়েন্টে in-flight lock, সার্ভারে `submissionId` claim এবং Resend-এ `Idempotency-Key` (২৪ ঘণ্টা একই মেইল দুবার পাঠায় না)।
- **ইমেইল নিরাপত্তা:** sender/recipient শুধু env থেকে; visitor-এর ইমেইল শুধু `replyTo`; auto-reply নেই; HTML body-তে সব user content escape করা; subject/header থেকে control character সরানো; Resend error-এ শুধু নিরাপদ localized বার্তা, ভেতরের তথ্য নয়; লগে কোনো ব্যক্তিগত তথ্য নেই।
- **Security headers:** `next.config.ts`-এ CSP (three.js, Vercel Analytics/Speed Insights, YouTube, static rendering-এর সাথে সামঞ্জস্যপূর্ণ), HSTS, `nosniff`, `Referrer-Policy`, `Permissions-Policy`, `frame-ancestors 'none'` ও `X-Frame-Options: DENY`।

### মাঝারি ঝুঁকি

- **Env-এর নাম মিলিয়েছে:** কোড, `.env.example`, README ও লোকাল `.env`-এ সর্বত্র `RESEND_FROM` ব্যবহার করা হচ্ছে। কোনো মান প্রকাশ করা হয়নি। কোডের ভেতরের fallback sender বাদ দেওয়া হয়েছে—তিনটি env না থাকলে পরিষ্কার `503 not_configured` আসে।
- **JSON-LD:** `<`, `>`, `&`, U+2028 ও U+2029 নিরাপদে escape করার শেয়ার্ড helper ব্যবহার করা হয়েছে।
- **বাইরের লিংক:** MDX ও reference লিংকে `javascript:`/`data:` ইত্যাদি বাতিল, নিরাপদ external লিংকে `noopener noreferrer`; `NEXT_PUBLIC_YOUTUBE_URL`-ও যাচাই করা হয়।

### নিম্ন ঝুঁকি ও অন্যান্য

- দুই ফর্মের নিচেই বাংলা ও ইংরেজিতে ছোট, সঠিক privacy note যোগ করা হয়েছে।
- স্থানীয় `.env` Git-এ track হয় না এবং `.env*` ignore করা; Git history-তে কোনো আসল secret পাওয়া যায়নি। ক্লায়েন্ট bundle-এ কোনো Resend env মান নেই।
- নতুন প্যাকেজ ছাড়াই `node:test` ভিত্তিক টেস্ট (`tests/validation.test.mjs`) ও `pnpm test` স্ক্রিপ্ট যোগ করা হয়েছে।

## যাচাই ফলাফল

- `pnpm test`: **১৯/১৯ পাস**
- `pnpm lint`: পাস
- `pnpm typecheck`: পাস
- `pnpm build`: পাস, ৫৯টি পেজ জেনারেট হয়েছে
- `pnpm audit --prod`: কোনো পরিচিত vulnerability নেই
- প্রোডাকশন সার্ভার ও নকল Resend সার্ভার দিয়ে পরীক্ষা:
  - সঠিক প্রশ্ন ও যোগাযোগ বার্তা `200` এবং প্রতিটিতে একটি করে মেইল
  - invalid, oversized, bad origin ও ভুল method বাতিল
  - honeypot silent `200`
  - too-fast `429 too_fast`
  - একই submission দুইবার পাঠালে একবারই মেইল
  - ৬ষ্ঠ অনুরোধে `429` ও `Retry-After`
  - Resend ব্যর্থতায় নিরাপদ `502`
  - env ছাড়া `503 not_configured`
  - সার্ভার লগে কোনো ব্যক্তিগত তথ্য নেই
  - আসল মেইল পাঠানো হয়নি

## বাকি ঝুঁকি

- **Rate limit শুধু মেমরিতে:** Vercel-এর একাধিক instance বা cold start-এ এটি নির্ভরযোগ্য নয়। ডাবল-সাবমিট এখন Resend idempotency দিয়ে সুরক্ষিত, কিন্তু rate limitের জন্য **Vercel Firewall বা Upstash Redis** দরকার। অনুমতি ছাড়া কিছু যোগ করা হয়নি।
- **CSP-তে `'unsafe-inline'`:** static rendering ধরে রাখতে script/style-এ এটি রাখা হয়েছে, তাই XSS সুরক্ষা সম্পূর্ণ কঠোর নয়। সম্পূর্ণ nonce-ভিত্তিক CSP চাইলে পেজ dynamic হবে। `'unsafe-eval'` শুধু development-এ আছে।
- **Dev-only audit:** `@tailwindcss/typography`-এর ভেতরে `postcss-selector-parser`-এ ২টি moderate dev-only advisory আছে; production dependency-তে নেই। প্যাকেজ আপডেট করা হয়নি।
- `pnpm test`-এর জন্য Node 22.18+ দরকার (এখানে Node 24.12-এ পাস করেছে)।

## আপনার করণীয়

1. **Vercel/production env:** `RESEND_API_KEY`, `RESEND_FROM` (Resend-এ যাচাই করা ডোমেইনের sender), `CONTACT_TO_EMAIL` ও `NEXT_PUBLIC_SITE_URL` ঠিক আছে কি না দেখুন। পুরোনো `RESEND_FROM_EMAIL` নাম থাকলে `RESEND_FROM`-এ বদলান।
2. Deploy করে **দুই ফর্ম থেকে একটি করে আসল টেস্ট মেইল** পাঠিয়ে দেখুন; `.env` কখনো commit করবেন না।
3. চাইলে অনুমতি দিন—**Vercel Firewall বা Upstash Redis** এবং **dev-only audit আপডেট** আলাদাভাবে যোগ করে দেওয়া যাবে।
4. ব্রাউজারে ফর্মের নিচের নতুন privacy note একবার দেখে নিন; যাচাই HTTP/HTML পর্যন্ত করা হয়েছে, GUI ব্রাউজারে চোখে দেখা হয়নি।

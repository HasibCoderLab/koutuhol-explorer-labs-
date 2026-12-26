# রিপোর্ট — SPEC ও চেকলিস্ট যাচাই

প্রজেক্ট: কৌতূহল Explorer Labs (Next.js + next-intl)
তারিখ: ২৬ ডিসেম্বর ২০২৬

## ১. কাজ সম্পন্ন

- **MDX কনটেন্ট সিস্টেম (bn/en):** `src/lib/content/` দিয়ে স্টোরি ও ব্লগের MDX পড়া হয়। `registry.ts`-এ ইমপোর্ট ঠিক করা হয়েছে (namespace import), কারণ আগে `{ default, frontmatter }` ঠিকমতো আসছিল না।
- **Story ও Blog Details পেজ:** `stories/[slug]` ও `blog/[slug]` পেজ কাজ করে। একটি স্যাম্পল স্টোরি ও একটি স্যাম্পল ব্লগ পোস্ট আছে, দুটোই `sample: true` দিয়ে স্পষ্টভাবে স্যাম্পল হিসেবে চিহ্নিত।
- **বিজ্ঞাপনের স্লট:** `ad-slot` ও `ad-slots` কম্পোনেন্ট আছে। `NEXT_PUBLIC_ADS_ENABLED=true` না হলে এবং ভেতরে কনটেন্ট না দিলে এগুলো দেখা যায় না। প্রোডাকশনে HTML-এ স্লটের সংখ্যা ০।
- **SEO:** `sitemap.xml`-এ স্টোরি ও ব্লগের URL যোগ করা হয়েছে। `robots.txt`, Open Graph ও JSON-LD ঠিক আছে।
- **README ও `.env.example`:** হালনাগাদ করা হয়েছে (প্রজেক্ট স্ট্রাকচার, রুট, MDX লেখার নিয়ম)। `.env.example` থেকে SparkCodeLabs-এর YouTube লিংক বাদ দেওয়া হয়েছে, ফাঁকা রাখা হয়েছে।
- **বাংলা লেখা:** স্যাম্পল ব্লগ পোস্টে কয়েকটি বানান/শব্দ ঠিক করা হয়েছে (`দরকারী` → `দরকারি`, `তিনটে` → `তিনটি`, `সেই পর্যন্ত` → `ততক্ষণ পর্যন্ত`)। `messages/bn.json` ঠিক আছে বলে মনে হয়েছে।
- **Lint ও Build:** `pnpm lint` পাস (০ এরর)। `pnpm build` পাস (৫৯টি স্ট্যাটিক পেজ)।

## ২. যাচাই ফলাফল

প্রোডাকশন সার্ভার চালিয়ে শুধু HTTP ও HTML দেখা হয়েছে। ব্রাউজারে চোখে দেখা হয়নি।

| রুট | ফলাফল |
| --- | --- |
| `/bn` | 200, টাইটেল: কৌতূহল Explorer Labs — প্রশ্ন · অন্বেষণ · আবিষ্কার |
| `/en` | 200, টাইটেল: Koutuhol Explorer Labs — Question. Explore. Discover. |
| `/bn/stories/sample-from-question-to-evidence` | 200 |
| `/en/stories/sample-from-question-to-evidence` | 200 |
| `/bn/blog/sample-reading-a-science-claim` | 200 |
| `/en/blog/sample-reading-a-science-claim` | 200 |
| `/sitemap.xml` | স্টোরির URL আছে |
| `/robots.txt` | আছে |
| বিজ্ঞাপনের স্লট (HTML-এ) | ০ (প্রত্যাশিত) |

## ৩. যা পাওয়া যায়নি: "প্রথম ইলিশ"

পুরো রিপোজিটরিতে "প্রথম ইলিশ" লেখা নেই। কাছাকাছি শুধু একটি লেবেল আছে:

- `messages/bn.json` → `Home.Categories.firstTopic` = **"প্রথম প্রশ্ন"**

এটি সঠিক বাংলা। "প্রথম ইলিশ" কোন পেজে বা কোথায় দেখেছেন, তার স্ক্রিনশট বা পেজের নাম দিলে ঠিক করে দেওয়া যাবে।

## ৪. আপনার কাছ থেকে যা দরকার

- আসল YouTube চ্যানেলের URL → `.env`-এ `NEXT_PUBLIC_YOUTUBE_URL` (খালি থাকলে বাটন লুকিয়ে থাকে)।
- Resend-এর মান → `RESEND_API_KEY`, `RESEND_FROM_EMAIL`, `CONTACT_TO_EMAIL`।
- আসল স্টোরি ও ব্লগ কনটেন্ট → স্যাম্পল বদলাতে `content/stories/` ও `content/blog/`-এ MDX ফাইল যোগ করতে হবে।
- "প্রথম ইলিশ" কোথায় দেখেছেন তার তথ্য।

## ৫. পরের ধাপ

- আসল কনটেন্ট, YouTube লিংক ও Resend-এর মান এলে সেগুলো বসিয়ে আবার `pnpm lint` ও `pnpm build` চালানো হবে।
- ডিজাইন ব্রাউজারে নিজে দেখে নিন; প্রোডাকশন সার্ভারে শুধু HTTP/HTML যাচাই করা হয়েছে।

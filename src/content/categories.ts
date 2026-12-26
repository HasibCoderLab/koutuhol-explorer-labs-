import type { LocalizedText } from "./types";

export const CATEGORY_IDS = [
  "human-science",
  "what-if",
  "real-world-mysteries",
  "space-astronomy",
  "human-evolution",
  "science-technology-future",
  "nature-animal-science",
  "science-discovery-history",
] as const;

export type CategoryId = (typeof CATEGORY_IDS)[number];

export type PlanetArtVariant = "swirl" | "ringed" | "spots" | "bands" | "ocean";

export type CategoryIconKey =
  | "brain"
  | "sparkles"
  | "compass"
  | "orbit"
  | "dna"
  | "cpu"
  | "leaf"
  | "history";

export interface Category {
  id: CategoryId;
  slug: string;
  order: number;
  /** Name as given in the brief / SPEC for English; Bengali equivalent for bn. */
  name: LocalizedText;
  tagline: LocalizedText;
  description: LocalizedText;
  icon: CategoryIconKey;
  /** UI art uses brand colours only. 3D planets keep their natural colours. */
  art: {
    from: string;
    to: string;
    variant: PlanetArtVariant;
    ring?: boolean;
    moon?: boolean;
  };
}

/**
 * Order matters: the first three categories are featured first on the home
 * page (Human Science & Psychology, What If?, Real-World Mysteries).
 */
export const categories: Category[] = [
  {
    id: "human-science",
    slug: "human-science",
    order: 1,
    name: {
      bn: "মানুষের মন ও মনোবিজ্ঞান",
      en: "Human Science & Psychology",
    },
    tagline: {
      bn: "আমরা কেন ভাবি, মনে রাখি আর অনুভব করি",
      en: "How we think, remember and feel",
    },
    description: {
      bn: "মস্তিষ্ক, স্মৃতি, আবেগ আর মানুষের আচরণের অদ্ভুত দিকগুলোকে বিজ্ঞানের চোখে বুঝে দেখি।",
      en: "Exploring the brain, memory, emotion and the surprising patterns behind human behaviour.",
    },
    icon: "brain",
    art: { from: "#A855F7", to: "#D946EF", variant: "swirl", moon: true },
  },
  {
    id: "what-if",
    slug: "what-if",
    order: 2,
    name: {
      bn: "যদি হতো? কল্পনাপ্রসূত বিজ্ঞান",
      en: "What If? & Hypothetical Science",
    },
    tagline: {
      bn: "বিজ্ঞানের নিয়ম মেনে অসম্ভব প্রশ্নের উত্তর",
      en: "Impossible questions, answered with real science",
    },
    description: {
      bn: "“যদি পৃথিবী থেমে যেত?” — এমন কাল্পনিক প্রশ্নের উত্তর খুঁজি পদার্থবিজ্ঞান আর জীববিজ্ঞানের নিয়ম মেনে।",
      en: "From a planet that stops spinning to a world without the Moon — hypothetical questions taken seriously through physics and biology.",
    },
    icon: "sparkles",
    art: { from: "#00D9FF", to: "#168BFF", variant: "ringed", ring: true },
  },
  {
    id: "real-world-mysteries",
    slug: "real-world-mysteries",
    order: 3,
    name: {
      bn: "বাস্তব জগতের রহস্য",
      en: "Real-World Mysteries",
    },
    tagline: {
      bn: "যা ঘটে, কিন্তু সহজে ব্যাখ্যা মেলে না",
      en: "Real phenomena that still puzzle us",
    },
    description: {
      bn: "প্রকৃতির অদ্ভুত ঘটনা, ইতিহাসের অমীমাংসিত প্রশ্ন আর গুজবের পেছনের আসল বিজ্ঞান।",
      en: "Strange natural phenomena, unresolved historical questions and the real science behind popular myths.",
    },
    icon: "compass",
    art: { from: "#D946EF", to: "#A855F7", variant: "spots", moon: true },
  },
  {
    id: "space-astronomy",
    slug: "space-astronomy",
    order: 4,
    name: {
      bn: "মহাকাশ ও জ্যোতির্বিজ্ঞান",
      en: "Space & Astronomy",
    },
    tagline: {
      bn: "নক্ষত্র, গ্রহ আর মহাবিশ্বের অসীম গল্প",
      en: "Stars, planets and the scale of the cosmos",
    },
    description: {
      bn: "সূর্যজগৎ থেকে দূরের ছায়াপথ পর্যন্ত — মহাকাশের সবচেয়ে বড় প্রশ্নগুলোকে সহজ ভাষায় ছুঁয়ে দেখি।",
      en: "From our solar system to distant galaxies — the biggest questions in space, told in plain language.",
    },
    icon: "orbit",
    art: { from: "#168BFF", to: "#00D9FF", variant: "bands", ring: true },
  },
  {
    id: "human-evolution",
    slug: "human-evolution",
    order: 5,
    name: {
      bn: "মানুষের বিবর্তন ও উৎপত্তি",
      en: "Human Evolution & Origins",
    },
    tagline: {
      bn: "আমরা কোথা থেকে এসেছি, কীভাবে মানুষ হয়েছি",
      en: "Where we came from and how we became human",
    },
    description: {
      bn: "আদিম পূর্বপুরুষ থেকে আধুনিক মানুষ পর্যন্ত — আমাদের শরীর আর মনের দীর্ঘ যাত্রার গল্প।",
      en: "The long journey from early ancestors to modern humans, traced through fossils, genes and behaviour.",
    },
    icon: "dna",
    art: { from: "#A855F7", to: "#168BFF", variant: "ocean" },
  },
  {
    id: "science-technology-future",
    slug: "science-technology-future",
    order: 6,
    name: {
      bn: "বিজ্ঞান, প্রযুক্তি ও ভবিষ্যৎ",
      en: "Science, Technology & Future",
    },
    tagline: {
      bn: "আগামী দিনের প্রযুক্তি কীভাবে জীবন বদলাবে",
      en: "How tomorrow's technology may reshape life",
    },
    description: {
      bn: "কৃত্রিম বুদ্ধিমত্তা, কোয়ান্টাম কম্পিউটিং আর নতুন আবিষ্কার — ভবিষ্যৎকে বুঝতে চাই বর্তমানের বিজ্ঞান দিয়ে।",
      en: "Artificial intelligence, quantum computing and emerging discoveries — understanding the future through present-day science.",
    },
    icon: "cpu",
    art: { from: "#00D9FF", to: "#A855F7", variant: "bands", moon: true },
  },
  {
    id: "nature-animal-science",
    slug: "nature-animal-science",
    order: 7,
    name: {
      bn: "প্রকৃতি ও প্রাণিজগত",
      en: "Nature & Animal Science",
    },
    tagline: {
      bn: "পশুপাখি আর প্রকৃতির অবাক করা দক্ষতা",
      en: "The astonishing abilities of animals and nature",
    },
    description: {
      bn: "পাখির অভিবাসন, অক্টোপাসের বুদ্ধি আর বনের ভেতরের নিঃশব্দ জগৎ — প্রকৃতি যেভাবে আমাদের অবাক করে।",
      en: "Bird migration, octopus intelligence and the quiet worlds inside forests — how nature keeps surprising us.",
    },
    icon: "leaf",
    art: { from: "#00D9FF", to: "#168BFF", variant: "ocean", moon: true },
  },
  {
    id: "science-discovery-history",
    slug: "science-discovery-history",
    order: 8,
    name: {
      bn: "বিজ্ঞানের ইতিহাস ও আবিষ্কার",
      en: "Science & Discovery History",
    },
    tagline: {
      bn: "মানুষের কৌতূহল কীভাবে দুনিয়া বদলে দিয়েছে",
      en: "How human curiosity changed the world",
    },
    description: {
      bn: "ভুল থেকে আবিষ্কার, অধ্যবসায় থেকে বড় সাফল্য — বিজ্ঞানের ইতিহাসের পেছনের মানুষের গল্পগুলো।",
      en: "Happy accidents, stubborn persistence and breakthroughs — the human stories behind the history of science.",
    },
    icon: "history",
    art: { from: "#D946EF", to: "#A855F7", variant: "swirl", ring: true },
  },
];

export const featuredCategoryIds: CategoryId[] = [
  "human-science",
  "what-if",
  "real-world-mysteries",
];

export function getCategory(id: CategoryId): Category {
  const category = categories.find((item) => item.id === id);
  if (!category) throw new Error(`Unknown category: ${id}`);
  return category;
}

export function isCategoryId(value: string): value is CategoryId {
  return (CATEGORY_IDS as readonly string[]).includes(value);
}

export function getCategoryBySlug(slug: string): Category | undefined {
  return categories.find((item) => item.slug === slug);
}

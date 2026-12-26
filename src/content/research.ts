import type { LocalizedText } from "./types";

export type ResearchTierKey = "fact" | "hypothesis" | "speculation";

export interface ResearchTier {
  key: ResearchTierKey;
  /** English term is shown as a small label on the Bengali site. */
  term: string;
  label: LocalizedText;
  description: LocalizedText;
  /** Brand colour used for the tier accent in the UI. */
  color: string;
}

export const researchTiers: ResearchTier[] = [
  {
    key: "fact",
    term: "Established Fact",
    label: { bn: "প্রতিষ্ঠিত তথ্য", en: "Established Fact" },
    description: {
      bn: "যে বিষয়ে বহু স্বাধীন গবেষণা, পুনরাবৃত্ত পরীক্ষা আর বিজ্ঞানীদের বিস্তৃত ঐকমত্য একই সিদ্ধান্তে পৌঁছেছে — তাকেই আমরা প্রতিষ্ঠিত তথ্য বলি।",
      en: "A claim supported by multiple independent studies, repeated experiments and broad scientific consensus.",
    },
    color: "#00D9FF",
  },
  {
    key: "hypothesis",
    term: "Hypothesis",
    label: { bn: "হাইপোথিসিস", en: "Hypothesis" },
    description: {
      bn: "বৈজ্ঞানিকভাবে যুক্তিসঙ্গত ব্যাখ্যা, যার পক্ষে কিছু প্রমাণ আছে — কিন্তু চূড়ান্ত সিদ্ধান্তের জন্য আরও পরীক্ষা-নিরীক্ষা দরকার।",
      en: "A scientifically reasonable explanation with some supporting evidence that still needs further testing before a firm conclusion.",
    },
    color: "#168BFF",
  },
  {
    key: "speculation",
    term: "Speculation",
    label: { bn: "অনুমান / কল্পনা", en: "Speculation" },
    description: {
      bn: "বৈজ্ঞানিক ভিত্তি থেকে শুরু করা কল্পনাপ্রসূত সম্ভাবনা। আমরা এটিকে স্পষ্টভাবে ‘অনুমান’ বা ‘কল্পনা’ হিসেবে চিহ্নিত করি, যাতে এটি প্রতিষ্ঠিত তথ্যের সঙ্গে মিশে না যায়।",
      en: "An imaginative possibility inspired by science. We clearly label it as speculation so it never blends into established fact.",
    },
    color: "#A855F7",
  },
];

export function getResearchTier(key: string): ResearchTier {
  return researchTiers.find((tier) => tier.key === key) ?? researchTiers[0];
}

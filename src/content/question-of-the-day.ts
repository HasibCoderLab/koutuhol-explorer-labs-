import type { LocalizedText } from "./types";

export interface QuestionOfTheDay {
  id: string;
  categoryId:
    | "human-science"
    | "what-if"
    | "real-world-mysteries"
    | "space-astronomy"
    | "human-evolution"
    | "science-technology-future"
    | "nature-animal-science"
    | "science-discovery-history";
  question: LocalizedText;
  prompt: LocalizedText;
}

/**
 * Local, editorial "Question of the Day" prompts.
 * These are curiosity prompts (not factual claims), so they do not need
 * external citations. The day pick is deterministic by local date.
 */
export const questionsOfTheDay: QuestionOfTheDay[] = [
  {
    id: "memory-feeling",
    categoryId: "human-science",
    question: {
      bn: "একই ঘটনা দু’জন মানুষ কেন দুইভাবে মনে রাখে?",
      en: "Why do two people remember the same event differently?",
    },
    prompt: {
      bn: "স্মৃতি, আবেগ আর মনোযোগ — কোনটা বেশি প্রভাব ফেলে বলে আপনি মনে করেন?",
      en: "Memory, emotion, attention — which one do you think shapes recall most?",
    },
  },
  {
    id: "earth-stops",
    categoryId: "what-if",
    question: {
      bn: "পৃথিবী হঠাৎ ঘোরা বন্ধ করলে প্রথম এক মিনিটে কী ঘটত?",
      en: "If Earth suddenly stopped spinning, what would happen in the first minute?",
    },
    prompt: {
      bn: "বায়ু, সমুদ্র, নাকি মহাকর্ষের অনুভূতি — কোন বদলটা আগে চোখে পড়ত?",
      en: "Wind, oceans, or the feeling of gravity — which change would you notice first?",
    },
  },
  {
    id: "ocean-sound",
    categoryId: "real-world-mysteries",
    question: {
      bn: "সমুদ্রের গভীরে অদ্ভুত শব্দের পেছনে কী থাকতে পারে?",
      en: "What could be behind strange sounds from the deep ocean?",
    },
    prompt: {
      bn: "প্রাকৃতিক কারণ নাকি অজানা কিছু — কোন ব্যাখ্যাটা আপনি আগে পরীক্ষা করবেন?",
      en: "A natural cause or something unknown — which explanation would you test first?",
    },
  },
  {
    id: "black-hole-time",
    categoryId: "space-astronomy",
    question: {
      bn: "ব্ল্যাক হোলের কাছে সময় ধীর মনে হওয়ার মানে কী?",
      en: "What does it mean for time to feel slower near a black hole?",
    },
    prompt: {
      bn: "আপনি যদি দূর থেকে দেখতেন, সময়ের কোন পার্থক্যটা সবচেয়ে অবাক করত?",
      en: "If you watched from far away, which difference in time would surprise you most?",
    },
  },
  {
    id: "human-tools",
    categoryId: "human-evolution",
    question: {
      bn: "পাথরের হাতিয়ার কীভাবে মানুষের চিন্তা বদলে দিয়েছিল?",
      en: "How did stone tools change the way humans thought?",
    },
    prompt: {
      bn: "খাবার, সমাজ, নাকি ভাষা — কোন দিকে সবচেয়ে বড় বদল এসেছিল?",
      en: "Food, society, or language — where was the biggest change?",
    },
  },
  {
    id: "ai-future",
    categoryId: "science-technology-future",
    question: {
      bn: "ভবিষ্যতের প্রযুক্তি আমাদের কোন দক্ষতাকে সবচেয়ে বদলে দেবে?",
      en: "Which human skill will future technology change the most?",
    },
    prompt: {
      bn: "লেখা, শেখা, কাজ, নাকি সিদ্ধান্ত নেওয়া — আপনি কোনটা বেছে নেবেন?",
      en: "Writing, learning, work, or decision-making — which would you pick?",
    },
  },
  {
    id: "animal-navigation",
    categoryId: "nature-animal-science",
    question: {
      bn: "পাখি বা সামুদ্রিক প্রাণী কীভাবে হাজার কিলোমিটার পথ চিনে?",
      en: "How do birds or sea animals navigate thousands of kilometers?",
    },
    prompt: {
      bn: "চৌম্বক ক্ষেত্র, তারার আকাশ, নাকি গন্ধ — কোন ইঙ্গিতটা সবচেয়ে রহস্যময় লাগে?",
      en: "Magnetic fields, stars, or scent — which signal feels most mysterious?",
    },
  },
  {
    id: "discovery-accident",
    categoryId: "science-discovery-history",
    question: {
      bn: "বিজ্ঞানের কোন আবিষ্কার ভাগ্য আর কৌতূহলের মিশ্রণ বলে মনে হয়?",
      en: "Which scientific discovery feels like a mix of luck and curiosity?",
    },
    prompt: {
      bn: "একটা ভুল থেকে কীভাবে বড় আবিষ্কার হতে পারে — আপনার কোন উদাহরণ মনে পড়ে?",
      en: "How can a mistake lead to a breakthrough — which example comes to mind?",
    },
  },
];

export function getQuestionOfTheDay(date = new Date()): QuestionOfTheDay {
  const utcDay = Math.floor(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()) / 86400000);
  const index = ((utcDay % questionsOfTheDay.length) + questionsOfTheDay.length) % questionsOfTheDay.length;
  return questionsOfTheDay[index];
}

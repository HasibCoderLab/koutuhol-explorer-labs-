import type { CategoryId } from "./categories";
import type { LocalizedText } from "./types";

export type TopicFormat = "documentary" | "short" | "topic";

export interface Topic {
  id: string;
  category: CategoryId;
  format: TopicFormat;
  /** Every topic here is a planned topic, not a published video. */
  status: "coming-soon";
  title: LocalizedText;
}

/**
 * Upcoming topics. No invented videos, view counts, dates or links are stored
 * here: each entry is only a question we plan to explore.
 */
export const topics: Topic[] = [
  // Human Science & Psychology
  {
    id: "forget-faces",
    category: "human-science",
    format: "topic",
    status: "coming-soon",
    title: {
      bn: "আমরা কেন অচেনা মুখ সহজে ভুলে যাই?",
      en: "Why do we forget unfamiliar faces so easily?",
    },
  },
  {
    id: "sleeping-brain",
    category: "human-science",
    format: "documentary",
    status: "coming-soon",
    title: {
      bn: "ঘুমের মধ্যে মস্তিষ্ক কি সত্যিই বিশ্রাম নেয়?",
      en: "Does the brain really rest while we sleep?",
    },
  },

  // What If? & Hypothetical Science
  {
    id: "earth-stops-spinning",
    category: "what-if",
    format: "documentary",
    status: "coming-soon",
    title: {
      bn: "যদি পৃথিবীর ঘূর্ণন হঠাৎ বন্ধ হয়ে যায়?",
      en: "What if Earth suddenly stopped spinning?",
    },
  },
  {
    id: "no-moon",
    category: "what-if",
    format: "topic",
    status: "coming-soon",
    title: {
      bn: "যদি চাঁদ কখনো তৈরি না হতো?",
      en: "What if the Moon had never formed?",
    },
  },

  // Real-World Mysteries
  {
    id: "sailing-stones",
    category: "real-world-mysteries",
    format: "topic",
    status: "coming-soon",
    title: {
      bn: "মরুভূমিতে পাথর নিজে নিজে কেন সরে যায়?",
      en: "Why do rocks seem to move on their own in some deserts?",
    },
  },
  {
    id: "bermuda-myths",
    category: "real-world-mysteries",
    format: "topic",
    status: "coming-soon",
    title: {
      bn: "বারমুডা ট্রায়াঙ্গল নিয়ে এত গুজব কেন?",
      en: "Why are there so many myths about the Bermuda Triangle?",
    },
  },

  // Space & Astronomy
  {
    id: "quietest-place-space",
    category: "space-astronomy",
    format: "short",
    status: "coming-soon",
    title: {
      bn: "মহাকাশের সবচেয়ে নীরব জায়গাটি কোথায়?",
      en: "Where is the quietest place in space?",
    },
  },
  {
    id: "star-dies",
    category: "space-astronomy",
    format: "documentary",
    status: "coming-soon",
    title: {
      bn: "একটি তারা মরে গেলে আসলে কী ঘটে?",
      en: "What really happens when a star dies?",
    },
  },

  // Human Evolution & Origins
  {
    id: "first-fire",
    category: "human-evolution",
    format: "topic",
    status: "coming-soon",
    title: {
      bn: "আমাদের পূর্বপুরুষেরা কখন প্রথম আগুন নিয়ন্ত্রণ করেছিলেন?",
      en: "When did our ancestors first control fire?",
    },
  },
  {
    id: "big-brain",
    category: "human-evolution",
    format: "short",
    status: "coming-soon",
    title: {
      bn: "মানুষের মস্তিষ্ক এত বড় হলো কীভাবে?",
      en: "How did the human brain get so large?",
    },
  },

  // Science, Technology & Future
  {
    id: "quantum-computers",
    category: "science-technology-future",
    format: "topic",
    status: "coming-soon",
    title: {
      bn: "কোয়ান্টাম কম্পিউটার কি সত্যিই সবকিছু বদলে দেবে?",
      en: "Will quantum computers really change everything?",
    },
  },
  {
    id: "ai-curiosity",
    category: "science-technology-future",
    format: "topic",
    status: "coming-soon",
    title: {
      bn: "কৃত্রিম বুদ্ধিমত্তা কি কখনো কৌতূহল অনুভব করতে পারবে?",
      en: "Could artificial intelligence ever feel curiosity?",
    },
  },

  // Nature & Animal Science
  {
    id: "birds-starlight",
    category: "nature-animal-science",
    format: "short",
    status: "coming-soon",
    title: {
      bn: "পাখিরা কি তারার আলো দেখে পথ চিনতে পারে?",
      en: "Can birds find their way by starlight?",
    },
  },
  {
    id: "octopus-smart",
    category: "nature-animal-science",
    format: "short",
    status: "coming-soon",
    title: {
      bn: "অক্টোপাস এত বুদ্ধিমান হয় কীভাবে?",
      en: "How are octopuses so intelligent?",
    },
  },

  // Science & Discovery History
  {
    id: "penicillin-mistake",
    category: "science-discovery-history",
    format: "topic",
    status: "coming-soon",
    title: {
      bn: "পেনিসিলিন আবিষ্কারের পেছনের ভুলটি কী ছিল?",
      en: "What was the lucky mistake behind penicillin?",
    },
  },
  {
    id: "newton-apple",
    category: "science-discovery-history",
    format: "topic",
    status: "coming-soon",
    title: {
      bn: "নিউটনের আপেলের গল্পটা কি পুরোপুরি সত্যি?",
      en: "Is the story of Newton and the apple entirely true?",
    },
  },
];

export function getTopicsByCategory(categoryId: CategoryId): Topic[] {
  return topics.filter((topic) => topic.category === categoryId);
}

export const upcomingDocumentaries: Topic[] = topics.filter(
  (topic) => topic.format === "documentary",
);

export const upcomingShorts: Topic[] = topics.filter(
  (topic) => topic.format === "short",
);

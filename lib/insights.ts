import type { Insight } from "@/types/content";

/** Primary and further categories of an article, without repeats. */
export const articleCategories = (a: Pick<Insight, "category" | "categories">): string[] => [
  ...new Set([a.category, ...(a.categories ?? [])].filter(Boolean)),
];

/**
 * Up to `count` other articles for the end of an article: those sharing the most categories and
 * tags first. Array.sort is stable, so ties (and unrelated articles) keep the given order — newest first.
 */
export function relatedArticles(current: Insight, all: Insight[], count = 3): Insight[] {
  const topics = new Set([...articleCategories(current), ...(current.tags ?? [])].map((t) => t.toLowerCase()));
  const score = (a: Insight) =>
    new Set([...articleCategories(a), ...(a.tags ?? [])].map((t) => t.toLowerCase()).filter((t) => topics.has(t))).size;
  return all
    .filter((a) => a.slug !== current.slug)
    .sort((a, b) => score(b) - score(a))
    .slice(0, count);
}

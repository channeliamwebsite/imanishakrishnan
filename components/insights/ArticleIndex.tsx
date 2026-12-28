"use client";

import { useState } from "react";
import type { Insight } from "@/types/content";
import { FilterBar } from "@/components/video/VideoPlayer";
import { ArticleCard } from "./ArticleCard";

/**
 * Every published article (/editorial-insights), grouped by its main category so each appears once,
 * with a filter that shows one group. All cards are in the HTML.
 */
export function ArticleIndex({ articles }: { articles: Insight[] }) {
  const [category, setCategory] = useState("all");
  const categories = [...new Set(articles.map((a) => a.category))];
  const shown = category === "all" ? categories : [category];

  return (
    <>
      <div className="mb-10 flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
        <h2 className="type-h2 text-foreground">Articles</h2>
        {categories.length > 1 && (
          <FilterBar
            options={categories.map((c) => ({ value: c, label: c }))}
            value={category}
            onChange={setCategory}
            label="Filter articles by category"
          />
        )}
      </div>
      <div className="flex flex-col gap-14">
        {shown.map((c) => (
          <div key={c}>
            <h3 className="type-caps flex items-center gap-4 text-rose">
              {c}
              <span aria-hidden className="block h-px flex-1 bg-rose/25" />
            </h3>
            <ul className="mt-6 grid gap-card md:grid-cols-2 lg:grid-cols-3">
              {articles
                .filter((a) => a.category === c)
                .map((post) => (
                  <li key={post.id}>
                    <ArticleCard post={post} location="editorial_insights" headingAs="h4" />
                  </li>
                ))}
            </ul>
          </div>
        ))}
      </div>
    </>
  );
}

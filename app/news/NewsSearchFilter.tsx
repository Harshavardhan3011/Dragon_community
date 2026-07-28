"use client";

import { useState, useTransition } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Search, X, Filter } from "lucide-react";
import Input from "@/components/ui/Input";

interface NewsSearchFilterProps {
  currentSearch: string;
  currentCategory: string;
  availableCategories: string[];
}

export default function NewsSearchFilter({
  currentSearch,
  currentCategory,
  availableCategories,
}: NewsSearchFilterProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const [search, setSearch] = useState(currentSearch);

  const applyFilters = (newSearch: string, newCategory: string) => {
    const params = new URLSearchParams(searchParams.toString());

    if (newSearch.trim()) {
      params.set("search", newSearch.trim());
    } else {
      params.delete("search");
    }

    if (newCategory && newCategory !== "all") {
      params.set("category", newCategory);
    } else {
      params.delete("category");
    }

    startTransition(() => {
      router.push(`/news?${params.toString()}`);
    });
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    applyFilters(search, currentCategory);
  };

  const handleCategorySelect = (cat: string) => {
    applyFilters(search, cat);
  };

  const handleClear = () => {
    setSearch("");
    startTransition(() => {
      router.push("/news");
    });
  };

  const allCategories = ["all", ...availableCategories];

  return (
    <div className="glass-card rounded-2xl p-4 sm:p-6 space-y-4">
      {/* Search Input */}
      <form onSubmit={handleSearchSubmit} className="relative">
        <Input
          placeholder="Search news, guides, or announcements..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-10 pr-20 text-sm"
        />
        <Search className="w-4 h-4 text-dragon-text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />

        <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
          {search && (
            <button
              type="button"
              onClick={handleClear}
              className="p-1 rounded-md text-dragon-text-muted hover:text-dragon-text transition-colors cursor-pointer"
              title="Clear Search"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <button
            type="submit"
            disabled={isPending}
            className="px-3 py-1.5 rounded-lg bg-dragon-neon/10 text-dragon-neon hover:bg-dragon-neon/20 text-xs font-heading uppercase tracking-wider transition-colors cursor-pointer"
          >
            Search
          </button>
        </div>
      </form>

      {/* Category Pills */}
      <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-dragon-neon/10">
        <span className="text-xs text-dragon-text-muted flex items-center gap-1 mr-1">
          <Filter className="w-3 h-3" /> Filter:
        </span>
        {allCategories.map((cat) => {
          const isActive = (currentCategory || "all") === cat;
          return (
            <button
              key={cat}
              onClick={() => handleCategorySelect(cat)}
              className={`px-3 py-1 rounded-lg text-xs font-heading uppercase tracking-wider border transition-colors cursor-pointer ${
                isActive
                  ? "text-dragon-neon bg-dragon-neon/15 border-dragon-neon/40 shadow-sm"
                  : "text-dragon-text-secondary bg-dragon-bg-700/50 border-dragon-neon/10 hover:text-dragon-text hover:border-dragon-neon/20"
              }`}
            >
              {cat === "all" ? "All Stories" : cat}
            </button>
          );
        })}
      </div>
    </div>
  );
}

import React, { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Search, ShieldCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { filterAndSortReviews } from '../lib/analytics';
import type { MealType } from '../lib/types';
import { MEAL_TYPES } from '../lib/types';
import { StarDisplay } from './StarRating';

const PAGE_SIZE = 6;

export const ReviewsView: React.FC = () => {
  const { reviews } = useApp();
  const [mealFilter, setMealFilter] = useState<'All' | MealType>('All');
  const [starFilter, setStarFilter] = useState<'All' | 5 | 4 | 3 | 2 | 1>('All');
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<'newest' | 'highest'>('newest');
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    return filterAndSortReviews(reviews, {
      mealType: mealFilter,
      starFilter,
      search,
      sortBy,
    });
  }, [reviews, mealFilter, starFilter, search, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageItems = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const resetFilters = () => {
    setMealFilter('All');
    setStarFilter('All');
    setSearch('');
    setSortBy('newest');
    setPage(1);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
            REVIEWS
          </h1>
          <p className="mt-1 text-sm text-[#77776F] dark:text-[#A2A298]">
            Honest meal feedback displayed strictly with random review numbers and zero reviewer identities.
          </p>
        </div>
        <div className="inline-flex items-center gap-2 text-xs text-[#657B50] dark:text-[#A7BE8E]">
          <ShieldCheck size={15} />
          <span className="tabular-nums">{filtered.length} matching reviews</span>
        </div>
      </div>

      {/* Filters & Search Toolbar */}
      <section
        aria-label="Review filters"
        className="rounded-2xl bg-white dark:bg-[#1C1E1A] border border-[#E8E6DF] dark:border-[#2C2E28] p-4 sm:p-5 space-y-4"
      >
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
          {/* Search */}
          <div className="md:col-span-6 relative">
            <Search
              size={16}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#77776F] dark:text-[#A2A298]"
              aria-hidden="true"
            />
            <input
              type="search"
              aria-label="Search reviews"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search review text, #MM number, or feedback tag..."
              className="w-full rounded-xl border border-[#E8E6DF] dark:border-[#2C2E28] bg-[#FAFAF7] dark:bg-[#141513] pl-10 pr-4 py-2 text-sm text-[#292A27] dark:text-[#EEEDE8] placeholder:text-[#9A9990] focus:outline-none focus:ring-2 focus:ring-[#9BAE83]"
            />
          </div>

          {/* Star Filter */}
          <div className="md:col-span-3">
            <label htmlFor="reviews-star-filter" className="sr-only">
              Filter by star rating
            </label>
            <select
              id="reviews-star-filter"
              value={String(starFilter)}
              onChange={(e) => {
                const v = e.target.value;
                setStarFilter(v === 'All' ? 'All' : (Number(v) as 5 | 4 | 3 | 2 | 1));
                setPage(1);
              }}
              className="w-full rounded-xl border border-[#E8E6DF] dark:border-[#2C2E28] bg-[#FAFAF7] dark:bg-[#141513] px-3.5 py-2 text-sm"
            >
              <option value="All">All star ratings</option>
              <option value="5">5-star</option>
              <option value="4">4-star</option>
              <option value="3">3-star</option>
              <option value="2">2-star</option>
              <option value="1">1-star</option>
            </select>
          </div>

          {/* Sort */}
          <div className="md:col-span-3">
            <label htmlFor="reviews-sort" className="sr-only">
              Sort reviews
            </label>
            <select
              id="reviews-sort"
              value={sortBy}
              onChange={(e) => {
                setSortBy(e.target.value as 'newest' | 'highest');
                setPage(1);
              }}
              className="w-full rounded-xl border border-[#E8E6DF] dark:border-[#2C2E28] bg-[#FAFAF7] dark:bg-[#141513] px-3.5 py-2 text-sm"
            >
              <option value="newest">Newest first</option>
              <option value="highest">Highest rated first</option>
            </select>
          </div>
        </div>

        {/* Meal Segmented Buttons + Star Quick Chips */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="inline-flex flex-wrap items-center gap-1.5 p-1 rounded-xl bg-[#FAFAF7] dark:bg-[#141513] border border-[#E8E6DF] dark:border-[#2C2E28]">
            {(['All', ...MEAL_TYPES] as const).map((meal) => {
              const active = mealFilter === meal;
              return (
                <button
                  key={meal}
                  type="button"
                  onClick={() => {
                    setMealFilter(meal);
                    setPage(1);
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                    active
                      ? 'bg-[#E6E0FA] dark:bg-[#2C2840] text-[#292A27] dark:text-[#F4F2FA]'
                      : 'text-[#77776F] dark:text-[#A2A298] hover:text-[#292A27] dark:hover:text-[#EEEDE8]'
                  }`}
                >
                  {meal}
                </button>
              );
            })}
          </div>

          {(mealFilter !== 'All' || starFilter !== 'All' || search.trim() !== '') && (
            <button
              type="button"
              onClick={resetFilters}
              className="text-xs font-medium text-[#657B50] dark:text-[#A7BE8E] hover:underline cursor-pointer"
            >
              Reset filters
            </button>
          )}
        </div>
      </section>

      {/* Review Cards Grid */}
      {pageItems.length === 0 ? (
        <div className="rounded-2xl bg-white dark:bg-[#1C1E1A] border border-[#E8E6DF] dark:border-[#2C2E28] p-10 text-center space-y-3">
          <p className="text-sm font-medium">No reviews match your current filters.</p>
          <p className="text-xs text-[#77776F] dark:text-[#A2A298]">
            Try clearing your search or switching meal and star filters.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="px-4 py-2 rounded-xl bg-[#F3F0FC] dark:bg-[#221F31] text-xs font-semibold cursor-pointer"
          >
            Show all reviews
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {pageItems.map((review) => (
            <article
              key={review.reviewId}
              className="rounded-2xl bg-white dark:bg-[#1C1E1A] border border-[#E8E6DF] dark:border-[#2C2E28] p-5 sm:p-6 flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                {/* Strictly unboxed metadata with typographic separators */}
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#77776F] dark:text-[#A2A298]">
                  <div className="flex items-center gap-2">
                    <span className="font-mono-tabular font-semibold text-[#292A27] dark:text-[#EEEDE8]">
                      Review #{review.reviewId}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-medium text-[#657B50] dark:text-[#A7BE8E]">
                      {review.mealType}
                    </span>
                  </div>
                  <span className="font-mono-tabular">{review.mealDate}</span>
                </div>

                <StarDisplay rating={review.rating} size={16} showValue />

                {review.reviewText ? (
                  <p className="text-sm leading-relaxed text-[#292A27] dark:text-[#EEEDE8]">
                    “{review.reviewText}”
                  </p>
                ) : (
                  <p className="text-xs italic text-[#77776F] dark:text-[#A2A298]">
                    Star rating submitted without written comment.
                  </p>
                )}
              </div>

              <div className="pt-3 border-t border-[#E8E6DF] dark:border-[#2C2E28] flex flex-wrap items-center justify-between gap-2 text-xs text-[#77776F] dark:text-[#A2A298]">
                <span>
                  {review.feedbackTags.length > 0
                    ? review.feedbackTags.join(' · ')
                    : 'General feedback'}
                </span>
                {review.isSampleData && (
                  <span className="text-[11px] font-medium text-[#77776F] dark:text-[#A2A298]">
                    Demonstration sample
                  </span>
                )}
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between gap-4 pt-2">
          <button
            type="button"
            disabled={safePage <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#E8E6DF] dark:border-[#2C2E28] bg-white dark:bg-[#1C1E1A] text-xs font-medium disabled:opacity-45 cursor-pointer"
          >
            <ChevronLeft size={15} />
            <span>Previous</span>
          </button>

          <span className="text-xs text-[#77776F] dark:text-[#A2A298] tabular-nums">
            Page {safePage} of {totalPages}
          </span>

          <button
            type="button"
            disabled={safePage >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#E8E6DF] dark:border-[#2C2E28] bg-white dark:bg-[#1C1E1A] text-xs font-medium disabled:opacity-45 cursor-pointer"
          >
            <span>Next</span>
            <ChevronRight size={15} />
          </button>
        </div>
      )}
    </div>
  );
};

import React, { useMemo, useState } from 'react';
import { ShieldCheck, ThumbsDown, ThumbsUp } from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  calculateAverageRating,
  calculateCategoryAverages,
  calculateMealAverages,
  calculateStarDistribution,
  calculateTrendSeries,
  classifyFeedbackSentiment,
  filterAndSortReviews,
} from '../lib/analytics';
import type { MealType } from '../lib/types';
import { MEAL_TYPES } from '../lib/types';
import {
  CategoryBreakdownChart,
  MealComparisonChart,
  QualityDistributionChart,
  TrendChart,
} from './Charts';
import { StarDisplay } from './StarRating';

export const ManagerAnalyticsView: React.FC<{ mode?: 'dashboard' | 'analytics' }> = ({
  mode = 'dashboard',
}) => {
  const { reviews, setActiveSection } = useApp();

  const [dateRange, setDateRange] = useState<'all' | 'today' | '7d' | '30d' | 'custom'>('30d');
  const [customStart, setCustomStart] = useState('');
  const [customEnd, setCustomEnd] = useState('');
  const [mealFilter, setMealFilter] = useState<'All' | MealType>('All');
  const [trendMode, setTrendMode] = useState<'daily' | 'weekly' | 'monthly'>('daily');

  const filteredReviews = useMemo(() => {
    return filterAndSortReviews(reviews, {
      mealType: mealFilter,
      starFilter: 'All',
      search: '',
      sortBy: 'newest',
      dateRange,
      customStart,
      customEnd,
    });
  }, [reviews, mealFilter, dateRange, customStart, customEnd]);

  const overallAvg = useMemo(() => calculateAverageRating(filteredReviews), [filteredReviews]);
  const mealAvgs = useMemo(() => calculateMealAverages(filteredReviews), [filteredReviews]);
  const catAvgs = useMemo(() => calculateCategoryAverages(filteredReviews), [filteredReviews]);
  const starDist = useMemo(() => calculateStarDistribution(filteredReviews), [filteredReviews]);
  const trendData = useMemo(
    () => calculateTrendSeries(filteredReviews, trendMode),
    [filteredReviews, trendMode],
  );
  const sentiment = useMemo(() => classifyFeedbackSentiment(filteredReviews), [filteredReviews]);

  return (
    <div className="space-y-6">
      {/* Page Title & Privacy Guarantee */}
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
            {mode === 'analytics' ? 'Food Quality Analytics' : 'Manager Dashboard'}
          </h1>
          <p className="mt-1 text-sm text-[#77776F] dark:text-[#A2A298]">
            Monitor meal satisfaction, hygiene scores, and anonymous student feedback across serving slots.
          </p>
        </div>
        <div className="inline-flex items-center gap-2 text-xs text-[#657B50] dark:text-[#A7BE8E]">
          <ShieldCheck size={15} />
          <span>Reviewer identities are cryptographically decoupled</span>
        </div>
      </div>

      {/* Filters Toolbar: Date + Meal */}
      <section
        aria-label="Analytics filters"
        className="rounded-2xl bg-white dark:bg-[#1C1E1A] border border-[#E8E6DF] dark:border-[#2C2E28] p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4"
      >
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-[#77776F] dark:text-[#A2A298] mr-1">
            Date range:
          </span>
          {(
            [
              { id: 'today', label: 'Today' },
              { id: '7d', label: 'Last 7 days' },
              { id: '30d', label: 'Last 30 days' },
              { id: 'all', label: 'All time' },
              { id: 'custom', label: 'Custom range' },
            ] as const
          ).map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setDateRange(opt.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                dateRange === opt.id
                  ? 'bg-[#E6E0FA] dark:bg-[#2C2840] text-[#292A27] dark:text-[#F4F2FA]'
                  : 'bg-[#FAFAF7] dark:bg-[#141513] text-[#77776F] dark:text-[#A2A298] hover:text-[#292A27] dark:hover:text-[#EEEDE8]'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-[#77776F] dark:text-[#A2A298] mr-1">
            Meal:
          </span>
          {(['All', ...MEAL_TYPES] as const).map((meal) => (
            <button
              key={meal}
              type="button"
              onClick={() => setMealFilter(meal)}
              className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                mealFilter === meal
                  ? 'bg-[#657B50] dark:bg-[#8FA677] text-white dark:text-[#141513]'
                  : 'bg-[#FAFAF7] dark:bg-[#141513] text-[#77776F] dark:text-[#A2A298] hover:text-[#292A27] dark:hover:text-[#EEEDE8]'
              }`}
            >
              {meal}
            </button>
          ))}
        </div>
      </section>

      {dateRange === 'custom' && (
        <div className="rounded-2xl bg-[#F3F0FC] dark:bg-[#221F31] border border-[#E6E0FA] dark:border-[#342F4B] p-4 flex flex-wrap items-center gap-4 text-xs">
          <label className="flex items-center gap-2">
            <span className="font-medium">From:</span>
            <input
              type="date"
              value={customStart}
              onChange={(e) => setCustomStart(e.target.value)}
              className="rounded-lg border border-[#E8E6DF] dark:border-[#2C2E28] bg-white dark:bg-[#1C1E1A] px-2.5 py-1.5 font-mono-tabular"
            />
          </label>
          <label className="flex items-center gap-2">
            <span className="font-medium">To:</span>
            <input
              type="date"
              value={customEnd}
              onChange={(e) => setCustomEnd(e.target.value)}
              className="rounded-lg border border-[#E8E6DF] dark:border-[#2C2E28] bg-white dark:bg-[#1C1E1A] px-2.5 py-1.5 font-mono-tabular"
            />
          </label>
        </div>
      )}

      {/* KPI Metrics Row */}
      <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
        {[
          { label: 'Total Reviews', value: String(filteredReviews.length) },
          { label: 'Average Rating', value: overallAvg > 0 ? overallAvg.toFixed(1) : '—' },
          { label: 'Breakfast Avg', value: mealAvgs.Breakfast.average > 0 ? mealAvgs.Breakfast.average.toFixed(1) : '—' },
          { label: 'Lunch Avg', value: mealAvgs.Lunch.average > 0 ? mealAvgs.Lunch.average.toFixed(1) : '—' },
          { label: 'Dinner Avg', value: mealAvgs.Dinner.average > 0 ? mealAvgs.Dinner.average.toFixed(1) : '—' },
          { label: 'Hygiene Rating', value: catAvgs.hygiene > 0 ? catAvgs.hygiene.toFixed(1) : '—' },
        ].map((kpi) => (
          <div
            key={kpi.label}
            className="rounded-2xl bg-white dark:bg-[#1C1E1A] border border-[#E8E6DF] dark:border-[#2C2E28] p-4"
          >
            <div className="text-xs text-[#77776F] dark:text-[#A2A298]">{kpi.label}</div>
            <div className="mt-2 font-display text-2xl font-bold tabular-nums">{kpi.value}</div>
          </div>
        ))}
      </section>

      {/* Trend Chart (Daily / Weekly / Monthly) + Meal Comparison */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-7 rounded-2xl bg-white dark:bg-[#1C1E1A] border border-[#E8E6DF] dark:border-[#2C2E28] p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div>
              <h2 className="font-display text-lg font-semibold">Rating Trends</h2>
              <p className="text-xs text-[#77776F] dark:text-[#A2A298]">
                Track food quality shifts over time
              </p>
            </div>
            <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#FAFAF7] dark:bg-[#141513] border border-[#E8E6DF] dark:border-[#2C2E28]">
              {(['daily', 'weekly', 'monthly'] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setTrendMode(m)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium capitalize cursor-pointer ${
                    trendMode === m
                      ? 'bg-[#E6E0FA] dark:bg-[#2C2840] text-[#292A27] dark:text-[#F4F2FA]'
                      : 'text-[#77776F] dark:text-[#A2A298]'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>
          <TrendChart data={trendData} />
        </section>

        <section className="lg:col-span-5 rounded-2xl bg-white dark:bg-[#1C1E1A] border border-[#E8E6DF] dark:border-[#2C2E28] p-6 space-y-6">
          <div>
            <h2 className="font-display text-lg font-semibold">Meal-wise Comparison</h2>
            <p className="text-xs text-[#77776F] dark:text-[#A2A298]">
              Average score by meal slot
            </p>
          </div>
          <MealComparisonChart averages={mealAvgs} />

          <div className="pt-4 border-t border-[#E8E6DF] dark:border-[#2C2E28]">
            <h3 className="font-display text-sm font-semibold mb-3">Food Quality Distribution</h3>
            <QualityDistributionChart distribution={starDist} />
          </div>
        </section>
      </div>

      {/* Category Averages */}
      <section className="rounded-2xl bg-white dark:bg-[#1C1E1A] border border-[#E8E6DF] dark:border-[#2C2E28] p-6">
        <div className="mb-4">
          <h2 className="font-display text-lg font-semibold">Category Performance</h2>
          <p className="text-xs text-[#77776F] dark:text-[#A2A298]">
            Aggregated averages across taste, quality, hygiene, temperature, portion size, and experience
          </p>
        </div>
        <CategoryBreakdownChart categories={catAvgs} />
      </section>

      {/* Positive vs Negative Feedback + Recent Anonymous Reviews */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="rounded-2xl bg-white dark:bg-[#1C1E1A] border border-[#E8E6DF] dark:border-[#2C2E28] p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ThumbsUp size={17} className="text-[#657B50] dark:text-[#A7BE8E]" />
              <h2 className="font-display text-base font-semibold">
                Positive Feedback ({sentiment.positive.length})
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setActiveSection('reviews')}
              className="text-xs font-medium text-[#657B50] dark:text-[#A7BE8E] hover:underline cursor-pointer"
            >
              Open REVIEWS
            </button>
          </div>
          {sentiment.positive.length === 0 ? (
            <p className="text-xs text-[#77776F] dark:text-[#A2A298]">No high-rated entries in this filter.</p>
          ) : (
            <div className="divide-y divide-[#E8E6DF] dark:divide-[#2C2E28]">
              {sentiment.positive.slice(0, 4).map((r) => (
                <div key={r.reviewId} className="py-3 first:pt-0 last:pb-0">
                  <div className="flex items-center justify-between text-xs text-[#77776F] dark:text-[#A2A298]">
                    <span className="font-mono-tabular font-medium text-[#292A27] dark:text-[#EEEDE8]">
                      Review #{r.reviewId} · {r.mealType}
                    </span>
                    <StarDisplay rating={r.rating} size={13} showValue />
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-[#57574F] dark:text-[#C4C2B8]">
                    {r.reviewText || r.feedbackTags.join(' · ') || 'Positive rating submitted.'}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="rounded-2xl bg-white dark:bg-[#1C1E1A] border border-[#E8E6DF] dark:border-[#2C2E28] p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ThumbsDown size={17} className="text-[#9B2C2C] dark:text-[#E59898]" />
              <h2 className="font-display text-base font-semibold">
                Needs Attention ({sentiment.negative.length})
              </h2>
            </div>
            <span className="text-xs text-[#77776F] dark:text-[#A2A298]">
              Ratings under 3.0
            </span>
          </div>
          {sentiment.negative.length === 0 ? (
            <p className="text-xs text-[#77776F] dark:text-[#A2A298]">No low-rated entries in this filter.</p>
          ) : (
            <div className="divide-y divide-[#E8E6DF] dark:divide-[#2C2E28]">
              {sentiment.negative.slice(0, 4).map((r) => (
                <div key={r.reviewId} className="py-3 first:pt-0 last:pb-0">
                  <div className="flex items-center justify-between text-xs text-[#77776F] dark:text-[#A2A298]">
                    <span className="font-mono-tabular font-medium text-[#292A27] dark:text-[#EEEDE8]">
                      Review #{r.reviewId} · {r.mealType}
                    </span>
                    <StarDisplay rating={r.rating} size={13} showValue />
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-[#57574F] dark:text-[#C4C2B8]">
                    {r.reviewText || r.feedbackTags.join(' · ') || 'Low rating submitted.'}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

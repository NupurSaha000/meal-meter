import React, { useMemo } from 'react';
import { ArrowRight, MessageSquareText, Star, Utensils } from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  calculateAverageRating,
  calculateMealAverages,
  calculateTrendSeries,
} from '../lib/analytics';
import { MEAL_TYPES } from '../lib/types';
import { TrendChart } from './Charts';
import { MessMeterLogo } from './MessMeterLogo';
import { StarDisplay } from './StarRating';

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

function getTodayDateString(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export const StudentDashboard: React.FC = () => {
  const { user, meals, reviews, eligibilityByDate, openRateMeal, setActiveSection } = useApp();

  const todayStr = getTodayDateString();
  const formattedDate = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  const overallRating = useMemo(() => calculateAverageRating(reviews), [reviews]);
  const mealAverages = useMemo(() => calculateMealAverages(reviews), [reviews]);
  const weeklyTrend = useMemo(() => calculateTrendSeries(reviews, 'daily'), [reviews]);

  const todaysMeals = useMemo(() => {
    return MEAL_TYPES.map((mealType) => {
      const match =
        meals.find((m) => m.mealType === mealType && m.date === todayStr && m.active) ??
        meals.find((m) => m.mealType === mealType && m.active);
      return {
        mealType,
        menuItems: match?.menuItems ?? ['Menu pending update'],
        date: match?.date ?? todayStr,
        servingWindow: match?.servingWindow ?? '',
        average: mealAverages[mealType].average,
        alreadyRated: eligibilityByDate[mealType],
      };
    });
  }, [meals, todayStr, mealAverages, eligibilityByDate]);

  const recentReviews = useMemo(() => {
    return [...reviews]
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .slice(0, 4);
  }, [reviews]);

  return (
    <div className="space-y-8">
      {/* A. Welcome Section */}
      <section className="rounded-2xl bg-[#F3F0FC] dark:bg-[#221F31] border border-[#E6E0FA] dark:border-[#342F4B] p-6 sm:p-8 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
        <div className="flex items-start sm:items-center gap-4">
          <MessMeterLogo size="lg" className="hidden sm:block" />
          <div>
            <p className="text-xs font-medium text-[#657B50] dark:text-[#A7BE8E]">
              {formattedDate} · Local Demonstration Mode
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight mt-1">
              {getGreeting()}, {user?.name}
            </h1>
            <p className="mt-1.5 text-sm text-[#57574F] dark:text-[#C4C2B8] max-w-xl">
              Share honest feedback on today’s mess meals. Your ratings help improve taste, hygiene, and portions while keeping your identity private.
            </p>
          </div>
        </div>

        {/* D. Quick Actions */}
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => openRateMeal('Breakfast')}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#657B50] hover:bg-[#566943] dark:bg-[#8FA677] dark:hover:bg-[#7D9466] text-white dark:text-[#141513] text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
          >
            <Star size={15} />
            <span>Rate Today’s Meal</span>
          </button>
          <button
            type="button"
            onClick={() => openRateMeal()}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white dark:bg-[#1C1E1A] border border-[#E6E0FA] dark:border-[#342F4B] text-xs font-semibold hover:bg-[#FAFAF7] dark:hover:bg-[#141513] transition-colors whitespace-nowrap cursor-pointer"
          >
            <Utensils size={15} />
            <span>Write a Review</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveSection('reviews')}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white dark:bg-[#1C1E1A] border border-[#E6E0FA] dark:border-[#342F4B] text-xs font-semibold hover:bg-[#FAFAF7] dark:hover:bg-[#141513] transition-colors whitespace-nowrap cursor-pointer"
          >
            <MessageSquareText size={15} />
            <span>View Reviews</span>
          </button>
        </div>
      </section>

      {/* B. Statistics Cards */}
      <section aria-label="Mess rating statistics">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {[
            { label: 'Overall Mess Rating', value: overallRating > 0 ? overallRating.toFixed(1) : '—', sub: 'out of 5.0' },
            { label: 'Total Reviews', value: String(reviews.length), sub: 'anonymous entries' },
            { label: 'Breakfast Rating', value: mealAverages.Breakfast.average > 0 ? mealAverages.Breakfast.average.toFixed(1) : '—', sub: `${mealAverages.Breakfast.count} reviews` },
            { label: 'Lunch Rating', value: mealAverages.Lunch.average > 0 ? mealAverages.Lunch.average.toFixed(1) : '—', sub: `${mealAverages.Lunch.count} reviews` },
            { label: 'Dinner Rating', value: mealAverages.Dinner.average > 0 ? mealAverages.Dinner.average.toFixed(1) : '—', sub: `${mealAverages.Dinner.count} reviews` },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-2xl bg-white dark:bg-[#1C1E1A] border border-[#E8E6DF] dark:border-[#2C2E28] p-4 sm:p-5"
            >
              <div className="text-xs font-medium text-[#77776F] dark:text-[#A2A298]">
                {stat.label}
              </div>
              <div className="mt-2 font-display text-2xl sm:text-3xl font-bold tabular-nums text-[#292A27] dark:text-[#EEEDE8]">
                {stat.value}
              </div>
              <div className="mt-1 text-[11px] text-[#77776F] dark:text-[#A2A298] tabular-nums">
                {stat.sub}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* C. Today's Meals */}
      <section aria-labelledby="todays-meals-heading" className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <h2 id="todays-meals-heading" className="font-display text-xl font-semibold tracking-tight">
            Today’s Meals
          </h2>
          <span className="text-xs text-[#77776F] dark:text-[#A2A298] font-mono-tabular">
            {todayStr}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {todaysMeals.map((meal) => (
            <article
              key={meal.mealType}
              className="rounded-2xl bg-white dark:bg-[#1C1E1A] border border-[#E8E6DF] dark:border-[#2C2E28] p-6 flex flex-col justify-between gap-5"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-xs text-[#77776F] dark:text-[#A2A298]">
                  <span className="font-semibold tracking-wide text-[#657B50] dark:text-[#A7BE8E]">
                    {meal.mealType.toUpperCase()}
                  </span>
                  <span className="font-mono-tabular">{meal.date}</span>
                </div>

                <div className="mt-3 flex items-center justify-between gap-2">
                  <StarDisplay rating={meal.average} showValue />
                  {meal.servingWindow && (
                    <span className="text-[11px] text-[#77776F] dark:text-[#A2A298]">
                      {meal.servingWindow}
                    </span>
                  )}
                </div>

                <ul className="mt-4 space-y-1.5 text-sm text-[#292A27] dark:text-[#EEEDE8]">
                  {meal.menuItems.map((item) => (
                    <li key={item} className="flex items-center gap-2">
                      <span className="h-1 w-1 rounded-full bg-[#9BAE83] shrink-0" aria-hidden="true" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-3 border-t border-[#E8E6DF] dark:border-[#2C2E28] flex items-center justify-between gap-3">
                {meal.alreadyRated ? (
                  <span className="text-xs font-medium text-[#657B50] dark:text-[#A7BE8E]">
                    Rated today
                  </span>
                ) : (
                  <span className="text-xs text-[#77776F] dark:text-[#A2A298]">
                    Open for feedback
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => openRateMeal(meal.mealType)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#F3F0FC] dark:bg-[#221F31] hover:bg-[#E6E0FA] dark:hover:bg-[#2C2840] text-xs font-semibold text-[#292A27] dark:text-[#EEEDE8] transition-colors whitespace-nowrap cursor-pointer"
                >
                  <span>{meal.alreadyRated ? 'View / Status' : 'Rate Meal'}</span>
                  <ArrowRight size={14} />
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* F. Weekly Overview + E. Recent Reviews */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-7 rounded-2xl bg-white dark:bg-[#1C1E1A] border border-[#E8E6DF] dark:border-[#2C2E28] p-6">
          <div className="flex items-center justify-between gap-4 mb-4">
            <div>
              <h2 className="font-display text-lg font-semibold">Weekly Overview</h2>
              <p className="text-xs text-[#77776F] dark:text-[#A2A298]">
                Daily average mess meal ratings over recent days
              </p>
            </div>
            <span className="text-xs font-medium text-[#657B50] dark:text-[#A7BE8E] tabular-nums">
              Avg {overallRating.toFixed(1)} / 5.0
            </span>
          </div>
          <TrendChart data={weeklyTrend} />
        </section>

        <section className="lg:col-span-5 rounded-2xl bg-white dark:bg-[#1C1E1A] border border-[#E8E6DF] dark:border-[#2C2E28] p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2 mb-4">
              <h2 className="font-display text-lg font-semibold">Recent Reviews</h2>
              <button
                type="button"
                onClick={() => setActiveSection('reviews')}
                className="text-xs font-medium text-[#657B50] dark:text-[#A7BE8E] hover:underline whitespace-nowrap cursor-pointer"
              >
                All reviews
              </button>
            </div>

            <div className="divide-y divide-[#E8E6DF] dark:divide-[#2C2E28]">
              {recentReviews.map((r) => (
                <article key={r.reviewId} className="py-3.5 first:pt-0 last:pb-0">
                  <div className="flex items-center justify-between gap-2 text-xs text-[#77776F] dark:text-[#A2A298]">
                    <span className="font-mono-tabular font-medium text-[#292A27] dark:text-[#EEEDE8]">
                      Review #{r.reviewId} · {r.mealType}
                    </span>
                    <span className="font-mono-tabular">{r.mealDate}</span>
                  </div>
                  <div className="mt-1 flex items-center gap-2">
                    <StarDisplay rating={r.rating} size={13} showValue />
                    {r.isSampleData && (
                      <span className="text-[11px] text-[#77776F] dark:text-[#A2A298]">
                        · Demonstration sample
                      </span>
                    )}
                  </div>
                  {r.reviewText && (
                    <p className="mt-1.5 text-xs leading-relaxed text-[#57574F] dark:text-[#C4C2B8]">
                      “{r.reviewText}”
                    </p>
                  )}
                </article>
              ))}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

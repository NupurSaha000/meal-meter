import React, { useMemo } from 'react';
import {
  BarChart3,
  Settings,
  ShieldCheck,
  UserCog,
  UtensilsCrossed,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  calculateAverageRating,
  calculateMealAverages,
  calculateTrendSeries,
} from '../lib/analytics';
import { MealComparisonChart, TrendChart } from './Charts';
import { MessMeterLogo } from './MessMeterLogo';
import { StarDisplay } from './StarRating';

export const CreatorDashboard: React.FC = () => {
  const {
    user,
    reviews,
    meals,
    platformStats,
    managedUsers,
    setActiveSection,
  } = useApp();

  const overallRating = useMemo(() => calculateAverageRating(reviews), [reviews]);
  const mealAvgs = useMemo(() => calculateMealAverages(reviews), [reviews]);
  const trendData = useMemo(() => calculateTrendSeries(reviews, 'daily'), [reviews]);
  const recentReviews = useMemo(
    () => [...reviews].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 4),
    [reviews],
  );

  return (
    <div className="space-y-8">
      {/* Header Banner */}
      <section className="rounded-2xl bg-[#F3F0FC] dark:bg-[#221F31] border border-[#E6E0FA] dark:border-[#342F4B] p-6 sm:p-8 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
        <div className="flex items-start sm:items-center gap-4">
          <MessMeterLogo size="lg" className="hidden sm:block" />
          <div>
            <p className="text-xs font-medium text-[#657B50] dark:text-[#A7BE8E]">
              Platform Creator Console · {user?.name}
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight mt-1">
              Mess Meter Administration
            </h1>
            <p className="mt-1.5 text-sm text-[#57574F] dark:text-[#C4C2B8] max-w-xl">
              Manage student and manager accounts, meal schedules, rating categories, and platform settings while preserving complete reviewer anonymity.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => setActiveSection('users')}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#657B50] hover:bg-[#566943] dark:bg-[#8FA677] dark:hover:bg-[#7D9466] text-white dark:text-[#141513] text-xs font-semibold cursor-pointer"
          >
            <UserCog size={15} />
            <span>Manage Users</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveSection('meals')}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white dark:bg-[#1C1E1A] border border-[#E6E0FA] dark:border-[#342F4B] text-xs font-semibold cursor-pointer"
          >
            <UtensilsCrossed size={15} />
            <span>Meal Schedules</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveSection('settings')}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white dark:bg-[#1C1E1A] border border-[#E6E0FA] dark:border-[#342F4B] text-xs font-semibold cursor-pointer"
          >
            <Settings size={15} />
            <span>Platform Settings</span>
          </button>
        </div>
      </section>

      {/* Platform KPIs */}
      <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        {[
          { label: 'Registered Students', value: String(platformStats.totalStudents), sub: `${platformStats.totalUsers} total accounts` },
          { label: 'Hostel Managers', value: String(platformStats.totalManagers), sub: 'authorized staff' },
          { label: 'Total Reviews', value: String(reviews.length), sub: 'anonymous entries' },
          { label: 'Overall Rating', value: overallRating > 0 ? overallRating.toFixed(1) : '—', sub: 'out of 5.0' },
          { label: 'Active Menus', value: String(meals.filter((m) => m.active).length), sub: 'scheduled meals' },
        ].map((kpi) => (
          <div
            key={kpi.label}
            className="rounded-2xl bg-white dark:bg-[#1C1E1A] border border-[#E8E6DF] dark:border-[#2C2E28] p-5"
          >
            <div className="text-xs text-[#77776F] dark:text-[#A2A298]">{kpi.label}</div>
            <div className="mt-2 font-display text-2xl sm:text-3xl font-bold tabular-nums">
              {kpi.value}
            </div>
            <div className="mt-1 text-[11px] text-[#77776F] dark:text-[#A2A298]">{kpi.sub}</div>
          </div>
        ))}
      </section>

      {/* Privacy & System Status */}
      <section className="rounded-2xl bg-white dark:bg-[#1C1E1A] border border-[#E8E6DF] dark:border-[#2C2E28] p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-start gap-3">
          <ShieldCheck size={19} className="text-[#657B50] dark:text-[#A7BE8E] shrink-0 mt-0.5" />
          <div className="text-xs leading-relaxed">
            <div className="font-semibold text-[#292A27] dark:text-[#EEEDE8]">
              Environment: Local Demonstration Mode · Zero-Identity Review Separation Active
            </div>
            <p className="mt-0.5 text-[#77776F] dark:text-[#A2A298]">
              Creator privileges allow account and menu administration only. No review-author lookup table exists in the backend or database.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setActiveSection('analytics')}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#F3F0FC] dark:bg-[#221F31] text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
        >
          <BarChart3 size={14} />
          <span>Full Analytics</span>
        </button>
      </section>

      {/* Charts & Account Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-7 rounded-2xl bg-white dark:bg-[#1C1E1A] border border-[#E8E6DF] dark:border-[#2C2E28] p-6">
          <h2 className="font-display text-lg font-semibold mb-1">Daily Rating Trend</h2>
          <p className="text-xs text-[#77776F] dark:text-[#A2A298] mb-4">
            Aggregated anonymous scores across all meals
          </p>
          <TrendChart data={trendData} />
        </section>

        <section className="lg:col-span-5 rounded-2xl bg-white dark:bg-[#1C1E1A] border border-[#E8E6DF] dark:border-[#2C2E28] p-6">
          <h2 className="font-display text-lg font-semibold mb-1">Meal Performance</h2>
          <p className="text-xs text-[#77776F] dark:text-[#A2A298] mb-4">
            Comparison across Breakfast, Lunch, and Dinner
          </p>
          <MealComparisonChart averages={mealAvgs} />
        </section>
      </div>

      {/* Bottom Split: Manager/Student Accounts Summary + Recent Anonymous Reviews */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="rounded-2xl bg-white dark:bg-[#1C1E1A] border border-[#E8E6DF] dark:border-[#2C2E28] p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-lg font-semibold">Recent Accounts</h2>
            <button
              type="button"
              onClick={() => setActiveSection('users')}
              className="text-xs font-medium text-[#657B50] dark:text-[#A7BE8E] hover:underline cursor-pointer"
            >
              Manage all
            </button>
          </div>
          <div className="divide-y divide-[#E8E6DF] dark:divide-[#2C2E28] text-xs">
            {managedUsers.slice(0, 5).map((u) => (
              <div key={u.uid} className="py-2.5 flex items-center justify-between gap-2">
                <div>
                  <span className="font-mono-tabular font-semibold">{u.studentId}</span>
                  <span className="mx-2 text-[#77776F]">·</span>
                  <span>{u.name}</span>
                </div>
                <span className="text-[#657B50] dark:text-[#A7BE8E] font-medium">
                  {u.role} · {u.accountStatus}
                </span>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-2xl bg-white dark:bg-[#1C1E1A] border border-[#E8E6DF] dark:border-[#2C2E28] p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-lg font-semibold">Latest Reviews</h2>
            <button
              type="button"
              onClick={() => setActiveSection('reviews')}
              className="text-xs font-medium text-[#657B50] dark:text-[#A7BE8E] hover:underline cursor-pointer"
            >
              Open REVIEWS
            </button>
          </div>
          <div className="divide-y divide-[#E8E6DF] dark:divide-[#2C2E28]">
            {recentReviews.map((r) => (
              <div key={r.reviewId} className="py-2.5 first:pt-0 last:pb-0">
                <div className="flex items-center justify-between text-xs text-[#77776F] dark:text-[#A2A298]">
                  <span className="font-mono-tabular font-medium text-[#292A27] dark:text-[#EEEDE8]">
                    Review #{r.reviewId} · {r.mealType}
                  </span>
                  <StarDisplay rating={r.rating} size={13} showValue />
                </div>
                {r.reviewText && (
                  <p className="mt-1 text-xs text-[#57574F] dark:text-[#C4C2B8]">
                    “{r.reviewText}”
                  </p>
                )}
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};

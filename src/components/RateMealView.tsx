import React, { useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, Lock, ShieldCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { CategoryRatings, FeedbackTag, MealType } from '../lib/types';
import { DEFAULT_RATING_CATEGORIES, FEEDBACK_TAGS, MEAL_TYPES } from '../lib/types';
import { computeOverallRatingFromCategories } from '../lib/analytics';
import { InteractiveStarRating } from './StarRating';

function getTodayDateString(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

const EMPTY_RATINGS: CategoryRatings = {
  foodTaste: 0,
  foodQuality: 0,
  hygiene: 0,
  foodTemperature: 0,
  portionSize: 0,
  overallExperience: 0,
};

export const RateMealView: React.FC = () => {
  const {
    preselectedMeal,
    meals,
    eligibilityByDate,
    refreshEligibility,
    submitReview,
    settings,
    setActiveSection,
  } = useApp();

  const [mealType, setMealType] = useState<MealType>(preselectedMeal ?? 'Breakfast');
  const [mealDate, setMealDate] = useState<string>(getTodayDateString());
  const [ratings, setRatings] = useState<CategoryRatings>({ ...EMPTY_RATINGS });
  const [selectedTags, setSelectedTags] = useState<FeedbackTag[]>([]);
  const [reviewText, setReviewText] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submittedCode, setSubmittedCode] = useState<string | null>(null);

  useEffect(() => {
    if (preselectedMeal) {
      setMealType(preselectedMeal);
    }
  }, [preselectedMeal]);

  useEffect(() => {
    refreshEligibility(mealDate).catch(() => {});
  }, [mealDate, refreshEligibility]);

  const activeMeal = meals.find((m) => m.mealType === mealType && m.date === mealDate) ??
    meals.find((m) => m.mealType === mealType);

  const alreadySubmitted = eligibilityByDate[mealType];

  const enabledCategories = DEFAULT_RATING_CATEGORIES.filter(
    (cat) => settings?.enabledCategories?.[cat.key] ?? true,
  );

  const allRated = enabledCategories.every((cat) => ratings[cat.key] >= 1 && ratings[cat.key] <= 5);
  const previewScore = allRated ? computeOverallRatingFromCategories(ratings) : null;

  const toggleTag = (tag: FeedbackTag) => {
    setSelectedTags((prev) => {
      if (prev.includes(tag)) {
        return prev.filter((t) => t !== tag);
      }
      if (prev.length >= 6) {
        setError('You can attach up to 6 feedback tags per review.');
        return prev;
      }
      setError(null);
      return [...prev, tag];
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmittedCode(null);

    if (alreadySubmitted) {
      setError(`Duplicate check: you have already rated ${mealType} for ${mealDate}.`);
      return;
    }

    // Fill disabled categories with overallExperience if creator disabled any
    const normalizedRatings: CategoryRatings = { ...ratings };
    for (const cat of DEFAULT_RATING_CATEGORIES) {
      if (!(settings?.enabledCategories?.[cat.key] ?? true)) {
        normalizedRatings[cat.key] = ratings.overallExperience || 3;
      }
    }

    const missing = enabledCategories.filter(
      (cat) => normalizedRatings[cat.key] < 1 || normalizedRatings[cat.key] > 5,
    );
    if (missing.length > 0) {
      setError(`Please select a 1–5 star rating for ${missing[0].label}.`);
      return;
    }

    setSubmitting(true);
    try {
      const review = await submitReview({
        mealType,
        mealDate,
        categoryRatings: normalizedRatings,
        reviewText: reviewText.trim(),
        feedbackTags: selectedTags,
      });
      setSubmittedCode(review.reviewId);
      setRatings({ ...EMPTY_RATINGS });
      setSelectedTags([]);
      setReviewText('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to submit review.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
          Rate a Meal
        </h1>
        <p className="mt-1 text-sm text-[#77776F] dark:text-[#A2A298]">
          Rate all 6 food and hygiene categories from 1 to 5 stars. Your feedback is stored anonymously.
        </p>
      </div>

      {/* Privacy architecture notice */}
      <div className="rounded-2xl bg-[#F3F0FC] dark:bg-[#221F31] border border-[#E6E0FA] dark:border-[#342F4B] p-4 sm:p-5 flex items-start gap-3">
        <ShieldCheck size={18} className="text-[#657B50] dark:text-[#A7BE8E] shrink-0 mt-0.5" />
        <div className="text-xs leading-relaxed text-[#4C4D46] dark:text-[#C4C2B8]">
          <p className="font-semibold text-[#292A27] dark:text-[#EEEDE8]">
            How your anonymity works
          </p>
          <p className="mt-1">
            When you submit, our backend verifies eligibility using a one-way digest and saves your review under a random <span className="font-mono-tabular font-medium">#MMxxxx</span> code with zero student ID, name, or profile link. To protect your privacy, never write your own name, room number, or identifying details inside the written comment box.
          </p>
        </div>
      </div>

      {submittedCode && (
        <div
          role="status"
          className="rounded-2xl bg-[#F1F6EC] dark:bg-[#1E2719] border border-[#CFE0BC] dark:border-[#394A29] p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
        >
          <div className="flex items-start gap-3">
            <CheckCircle2 size={20} className="text-[#3D522B] dark:text-[#A7BE8E] shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-[#292A27] dark:text-[#EEEDE8]">
                Feedback submitted anonymously as Review #{submittedCode}
              </p>
              <p className="mt-0.5 text-xs text-[#4E6439] dark:text-[#B9D19E]">
                Your rating is now live in REVIEWS and aggregated in meal analytics.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setActiveSection('reviews')}
            className="px-4 py-2 rounded-xl bg-[#657B50] text-white dark:bg-[#8FA677] dark:text-[#141513] text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
          >
            View Reviews
          </button>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="rounded-2xl bg-white dark:bg-[#1C1E1A] border border-[#E8E6DF] dark:border-[#2C2E28] p-6 sm:p-8 space-y-6"
      >
        {/* Meal & Date Selection */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <span className="block text-sm font-medium mb-2">Meal</span>
            <div className="grid grid-cols-3 gap-2">
              {MEAL_TYPES.map((type) => {
                const selected = mealType === type;
                return (
                  <button
                    key={type}
                    type="button"
                    onClick={() => {
                      setMealType(type);
                      setError(null);
                    }}
                    className={`py-2.5 px-3 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                      selected
                        ? 'bg-[#E6E0FA] dark:bg-[#2C2840] border-[#BDB2EA] dark:border-[#4B4272] text-[#292A27] dark:text-[#F4F2FA]'
                        : 'bg-[#FAFAF7] dark:bg-[#141513] border-[#E8E6DF] dark:border-[#2C2E28] text-[#77776F] dark:text-[#A2A298] hover:text-[#292A27] dark:hover:text-[#EEEDE8]'
                    }`}
                  >
                    {type}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label htmlFor="rate-meal-date" className="block text-sm font-medium mb-2">
              Meal Date
            </label>
            <input
              id="rate-meal-date"
              type="date"
              value={mealDate}
              max={getTodayDateString()}
              onChange={(e) => {
                setMealDate(e.target.value);
                setError(null);
              }}
              className="w-full rounded-xl border border-[#E8E6DF] dark:border-[#2C2E28] bg-[#FAFAF7] dark:bg-[#141513] px-3.5 py-2 text-sm font-mono-tabular"
            />
          </div>
        </div>

        {/* Active menu preview */}
        {activeMeal && (
          <div className="rounded-xl bg-[#FAFAF7] dark:bg-[#141513] border border-[#E8E6DF] dark:border-[#2C2E28] px-4 py-3 text-xs text-[#57574F] dark:text-[#C4C2B8]">
            <span className="font-semibold text-[#292A27] dark:text-[#EEEDE8]">Menu: </span>
            {activeMeal.menuItems.join(' · ')}
          </div>
        )}

        {alreadySubmitted && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-xl bg-[#FDF5E6] dark:bg-[#2E2514] border border-[#ECCFA0] dark:border-[#5C4724] px-4 py-3 text-xs text-[#7B5215] dark:text-[#F0CF95]"
          >
            <Lock size={16} className="shrink-0 mt-0.5" />
            <span>
              You have already submitted feedback for <strong>{mealType}</strong> on{' '}
              <span className="font-mono-tabular">{mealDate}</span>. Duplicate submissions for the same meal and date are blocked to keep ratings fair.
            </span>
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-xl bg-[#FDF2F2] dark:bg-[#331B1B] border border-[#F4C7C7] dark:border-[#5C2B2B] px-4 py-3 text-xs text-[#9B2C2C] dark:text-[#F5B5B5]"
          >
            <AlertCircle size={16} className="shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {/* 6 Rating Categories */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-semibold">Category Ratings</h2>
            {previewScore !== null && (
              <span className="text-xs font-semibold tabular-nums text-[#657B50] dark:text-[#A7BE8E]">
                Average: {previewScore.toFixed(1)} / 5.0
              </span>
            )}
          </div>

          <div className="divide-y divide-[#E8E6DF] dark:divide-[#2C2E28]">
            {enabledCategories.map((cat) => (
              <div
                key={cat.key}
                className="py-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2"
              >
                <div>
                  <div className="text-sm font-medium">{cat.label}</div>
                  <div className="text-xs text-[#77776F] dark:text-[#A2A298]">
                    {cat.description}
                  </div>
                </div>
                <InteractiveStarRating
                  label={cat.label}
                  value={ratings[cat.key]}
                  onChange={(val) => {
                    setRatings((prev) => ({ ...prev, [cat.key]: val }));
                    setError(null);
                  }}
                />
              </div>
            ))}
          </div>
        </div>

        {/* Selectable Feedback Tags */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">Feedback Tags (optional, up to 6)</span>
            <span className="text-xs text-[#77776F] dark:text-[#A2A298] tabular-nums">
              {selectedTags.length} / 6 selected
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            {FEEDBACK_TAGS.map((tag) => {
              const active = selectedTags.includes(tag);
              return (
                <button
                  key={tag}
                  type="button"
                  aria-pressed={active}
                  onClick={() => toggleTag(tag)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#657B50] border-[#657B50] text-white dark:bg-[#8FA677] dark:border-[#8FA677] dark:text-[#141513]'
                      : 'bg-[#FAFAF7] dark:bg-[#141513] border-[#E8E6DF] dark:border-[#2C2E28] text-[#57574F] dark:text-[#C4C2B8] hover:border-[#9BAE83]'
                  }`}
                >
                  {tag}
                </button>
              );
            })}
          </div>
        </div>

        {/* Optional Written Feedback */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label htmlFor="rate-review-text" className="text-sm font-medium">
              Written Feedback (optional)
            </label>
            <span className="text-xs text-[#77776F] dark:text-[#A2A298] tabular-nums">
              {reviewText.length} / 600
            </span>
          </div>
          <textarea
            id="rate-review-text"
            rows={4}
            maxLength={600}
            disabled={!(settings?.allowAnonymousTextReviews ?? true)}
            value={reviewText}
            onChange={(e) => setReviewText(e.target.value)}
            placeholder="Share constructive comments on taste, freshness, temperature, or hygiene (do not include personal details)..."
            className="w-full rounded-xl border border-[#E8E6DF] dark:border-[#2C2E28] bg-[#FAFAF7] dark:bg-[#141513] px-4 py-3 text-sm text-[#292A27] dark:text-[#EEEDE8] placeholder:text-[#9A9990] focus:outline-none focus:ring-2 focus:ring-[#9BAE83]"
          />
        </div>

        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            type="submit"
            disabled={submitting || alreadySubmitted}
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#657B50] hover:bg-[#566943] dark:bg-[#8FA677] dark:hover:bg-[#7D9466] text-white dark:text-[#141513] text-sm font-semibold transition-colors disabled:opacity-50 cursor-pointer"
          >
            {submitting ? 'Submitting...' : 'Submit review'}
          </button>
        </div>
      </form>
    </div>
  );
};

import type {
  AnonymousReview,
  CategoryRatings,
  FeedbackTag,
  MealType,
  RatingCategoryKey,
  ReviewFilterOptions,
} from './types';
import { FEEDBACK_TAGS, MEAL_TYPES } from './types';

export interface RatingSubmissionInput {
  mealType: MealType;
  mealDate: string;
  categoryRatings: CategoryRatings;
  reviewText?: string;
  feedbackTags?: FeedbackTag[];
}

export interface ValidationResult {
  valid: boolean;
  errors: string[];
  sanitizedText: string;
  sanitizedTags: FeedbackTag[];
  overallRating: number;
}

const CATEGORY_KEYS: readonly RatingCategoryKey[] = [
  'foodTaste',
  'foodQuality',
  'hygiene',
  'foodTemperature',
  'portionSize',
  'overallExperience',
];

export function sanitizeReviewText(raw: string): string {
  // Strip control characters and collapse excessive whitespace without altering safe user prose
  return raw
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 600);
}

export function computeOverallRatingFromCategories(ratings: CategoryRatings): number {
  const sum = CATEGORY_KEYS.reduce((acc, key) => acc + ratings[key], 0);
  return Math.round((sum / CATEGORY_KEYS.length) * 10) / 10;
}

export function validateRatingSubmission(input: RatingSubmissionInput): ValidationResult {
  const errors: string[] = [];

  if (!MEAL_TYPES.includes(input.mealType)) {
    errors.push('Select a valid meal type (Breakfast, Lunch, or Dinner).');
  }

  if (!/^\d{4}-\d{2}-\d{2}$/.test(input.mealDate)) {
    errors.push('Meal date must be in YYYY-MM-DD format.');
  }

  for (const key of CATEGORY_KEYS) {
    const val = input.categoryRatings?.[key];
    if (typeof val !== 'number' || !Number.isInteger(val) || val < 1 || val > 5) {
      errors.push(`Rating for ${key} must be a whole number between 1 and 5.`);
    }
  }

  const rawText = typeof input.reviewText === 'string' ? input.reviewText : '';
  if (rawText.trim().length > 600) {
    errors.push('Written review must be 600 characters or fewer.');
  }
  const sanitizedText = sanitizeReviewText(rawText);

  const rawTags = Array.isArray(input.feedbackTags) ? input.feedbackTags : [];
  const sanitizedTags: FeedbackTag[] = [];
  for (const tag of rawTags) {
    if (FEEDBACK_TAGS.includes(tag) && !sanitizedTags.includes(tag)) {
      sanitizedTags.push(tag);
    }
  }
  if (sanitizedTags.length > 6) {
    errors.push('Select up to 6 feedback tags.');
  }

  const overallRating =
    errors.length === 0 ? computeOverallRatingFromCategories(input.categoryRatings) : 0;

  return {
    valid: errors.length === 0,
    errors,
    sanitizedText,
    sanitizedTags,
    overallRating,
  };
}

export function generateAnonymousReviewCode(existingIds: Iterable<string>): string {
  const used = new Set(existingIds);
  for (let attempt = 0; attempt < 500; attempt++) {
    const num = 1000 + Math.floor(Math.random() * 9000);
    const code = `MM${num}`;
    if (!used.has(code)) {
      return code;
    }
  }
  const fallback = 10000 + Math.floor(Math.random() * 89999);
  return `MM${fallback}`;
}

export function calculateAverageRating(reviews: readonly AnonymousReview[]): number {
  if (reviews.length === 0) return 0;
  const total = reviews.reduce((sum, r) => sum + r.rating, 0);
  return Math.round((total / reviews.length) * 10) / 10;
}

export function calculateMealAverages(
  reviews: readonly AnonymousReview[],
): Record<MealType, { average: number; count: number }> {
  const result: Record<MealType, { average: number; count: number }> = {
    Breakfast: { average: 0, count: 0 },
    Lunch: { average: 0, count: 0 },
    Dinner: { average: 0, count: 0 },
  };

  for (const meal of MEAL_TYPES) {
    const subset = reviews.filter((r) => r.mealType === meal);
    result[meal] = {
      average: calculateAverageRating(subset),
      count: subset.length,
    };
  }

  return result;
}

export function calculateCategoryAverages(
  reviews: readonly AnonymousReview[],
): CategoryRatings {
  if (reviews.length === 0) {
    return {
      foodTaste: 0,
      foodQuality: 0,
      hygiene: 0,
      foodTemperature: 0,
      portionSize: 0,
      overallExperience: 0,
    };
  }

  const totals: CategoryRatings = {
    foodTaste: 0,
    foodQuality: 0,
    hygiene: 0,
    foodTemperature: 0,
    portionSize: 0,
    overallExperience: 0,
  };

  for (const r of reviews) {
    for (const key of CATEGORY_KEYS) {
      totals[key] += r.categoryRatings[key];
    }
  }

  const averaged: CategoryRatings = { ...totals };
  for (const key of CATEGORY_KEYS) {
    averaged[key] = Math.round((totals[key] / reviews.length) * 10) / 10;
  }
  return averaged;
}

export function calculateStarDistribution(
  reviews: readonly AnonymousReview[],
): Array<{ stars: 5 | 4 | 3 | 2 | 1; count: number; percentage: number }> {
  const counts: Record<1 | 2 | 3 | 4 | 5, number> = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
  for (const r of reviews) {
    const rounded = Math.min(5, Math.max(1, Math.round(r.rating))) as 1 | 2 | 3 | 4 | 5;
    counts[rounded] += 1;
  }
  const total = reviews.length || 1;
  return ([5, 4, 3, 2, 1] as const).map((stars) => ({
    stars,
    count: counts[stars],
    percentage: reviews.length === 0 ? 0 : Math.round((counts[stars] / total) * 100),
  }));
}

export interface TrendPoint {
  label: string;
  dateKey: string;
  average: number;
  count: number;
  breakfastAvg: number;
  lunchAvg: number;
  dinnerAvg: number;
}

export function calculateTrendSeries(
  reviews: readonly AnonymousReview[],
  mode: 'daily' | 'weekly' | 'monthly',
): TrendPoint[] {
  const buckets = new Map<string, AnonymousReview[]>();

  for (const r of reviews) {
    let key = r.mealDate;
    if (mode === 'weekly') {
      const d = new Date(`${r.mealDate}T00:00:00Z`);
      const day = d.getUTCDay();
      const diff = (day + 6) % 7; // Monday start
      d.setUTCDate(d.getUTCDate() - diff);
      key = d.toISOString().slice(0, 10);
    } else if (mode === 'monthly') {
      key = r.mealDate.slice(0, 7); // YYYY-MM
    }
    const existing = buckets.get(key) ?? [];
    existing.push(r);
    buckets.set(key, existing);
  }

  const sortedKeys = Array.from(buckets.keys()).sort();
  const slicedKeys = mode === 'daily' ? sortedKeys.slice(-10) : sortedKeys.slice(-8);

  return slicedKeys.map((key) => {
    const list = buckets.get(key) ?? [];
    const byMeal = calculateMealAverages(list);
    let label = key;
    if (mode === 'daily') {
      const [, m, d] = key.split('-');
      label = `${m}/${d}`;
    } else if (mode === 'weekly') {
      const [, m, d] = key.split('-');
      label = `Wk ${m}/${d}`;
    }
    return {
      label,
      dateKey: key,
      average: calculateAverageRating(list),
      count: list.length,
      breakfastAvg: byMeal.Breakfast.average,
      lunchAvg: byMeal.Lunch.average,
      dinnerAvg: byMeal.Dinner.average,
    };
  });
}

export function filterAndSortReviews(
  reviews: readonly AnonymousReview[],
  options: ReviewFilterOptions,
  referenceDateIso?: string,
): AnonymousReview[] {
  const todayStr = (referenceDateIso ?? new Date().toISOString()).slice(0, 10);
  const todayMs = new Date(`${todayStr}T00:00:00Z`).getTime();

  const filtered = reviews.filter((review) => {
    if (options.mealType !== 'All' && review.mealType !== options.mealType) {
      return false;
    }

    if (options.starFilter !== 'All') {
      const rounded = Math.round(review.rating);
      if (rounded !== options.starFilter) {
        return false;
      }
    }

    if (options.dateRange && options.dateRange !== 'all') {
      const reviewMs = new Date(`${review.mealDate}T00:00:00Z`).getTime();
      if (options.dateRange === 'today') {
        if (review.mealDate !== todayStr) return false;
      } else if (options.dateRange === '7d') {
        const diffDays = (todayMs - reviewMs) / (1000 * 60 * 60 * 24);
        if (diffDays < 0 || diffDays > 6) return false;
      } else if (options.dateRange === '30d') {
        const diffDays = (todayMs - reviewMs) / (1000 * 60 * 60 * 24);
        if (diffDays < 0 || diffDays > 29) return false;
      } else if (options.dateRange === 'custom') {
        if (options.customStart && review.mealDate < options.customStart) return false;
        if (options.customEnd && review.mealDate > options.customEnd) return false;
      }
    }

    if (options.search.trim().length > 0) {
      const q = options.search.trim().toLowerCase();
      const haystack = [
        review.reviewId,
        review.mealType,
        review.reviewText,
        review.mealDate,
        ...review.feedbackTags,
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(q)) {
        return false;
      }
    }

    return true;
  });

  const sorted = [...filtered];
  if (options.sortBy === 'highest') {
    sorted.sort((a, b) => {
      if (b.rating !== a.rating) return b.rating - a.rating;
      return b.createdAt.localeCompare(a.createdAt);
    });
  } else {
    sorted.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  return sorted;
}

export function classifyFeedbackSentiment(reviews: readonly AnonymousReview[]): {
  positive: AnonymousReview[];
  negative: AnonymousReview[];
} {
  const positive = reviews.filter((r) => r.rating >= 3.8);
  const negative = reviews.filter((r) => r.rating < 3.0);
  return { positive, negative };
}

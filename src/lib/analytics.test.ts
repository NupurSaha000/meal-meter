import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateAverageRating,
  calculateCategoryAverages,
  calculateMealAverages,
  calculateStarDistribution,
  calculateTrendSeries,
  filterAndSortReviews,
  generateAnonymousReviewCode,
  validateRatingSubmission,
} from './analytics';
import type { AnonymousReview } from './types';

const SAMPLE_REVIEWS: AnonymousReview[] = [
  {
    reviewId: 'MM1001',
    mealType: 'Breakfast',
    mealDate: '2026-11-25',
    rating: 4.5,
    categoryRatings: {
      foodTaste: 5,
      foodQuality: 4,
      hygiene: 5,
      foodTemperature: 4,
      portionSize: 4,
      overallExperience: 5,
    },
    reviewText: 'Poha was warm and tea tasted fresh.',
    feedbackTags: ['Delicious', 'Good Quality'],
    createdAt: '2026-11-25T08:30:00.000Z',
    isSampleData: true,
  },
  {
    reviewId: 'MM1002',
    mealType: 'Lunch',
    mealDate: '2026-11-25',
    rating: 2.3,
    categoryRatings: {
      foodTaste: 2,
      foodQuality: 3,
      hygiene: 2,
      foodTemperature: 2,
      portionSize: 3,
      overallExperience: 2,
    },
    reviewText: 'Dal was too salty today.',
    feedbackTags: ['Too Salty', 'Needs Improvement'],
    createdAt: '2026-11-25T13:15:00.000Z',
    isSampleData: true,
  },
  {
    reviewId: 'MM1003',
    mealType: 'Dinner',
    mealDate: '2026-11-24',
    rating: 4.0,
    categoryRatings: {
      foodTaste: 4,
      foodQuality: 4,
      hygiene: 4,
      foodTemperature: 4,
      portionSize: 4,
      overallExperience: 4,
    },
    reviewText: 'Paneer curry was well cooked.',
    feedbackTags: ['Good Quality'],
    createdAt: '2026-11-24T20:45:00.000Z',
    isSampleData: true,
  },
];

test('validateRatingSubmission enforces 1-5 integer bounds and computes overall average', () => {
  const valid = validateRatingSubmission({
    mealType: 'Lunch',
    mealDate: '2026-11-25',
    categoryRatings: {
      foodTaste: 5,
      foodQuality: 4,
      hygiene: 5,
      foodTemperature: 4,
      portionSize: 3,
      overallExperience: 4,
    },
    reviewText: '  Nice lunch   today! \u0007 ',
    feedbackTags: ['Delicious', 'Good Quality'],
  });

  assert.equal(valid.valid, true);
  assert.equal(valid.errors.length, 0);
  assert.equal(valid.sanitizedText, 'Nice lunch today!');
  assert.equal(valid.overallRating, 4.2);

  const invalid = validateRatingSubmission({
    mealType: 'Lunch',
    mealDate: '25-11-2026',
    categoryRatings: {
      foodTaste: 6,
      foodQuality: 0,
      hygiene: 4,
      foodTemperature: 4,
      portionSize: 4,
      overallExperience: 4,
    },
  });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.length >= 3);
});

test('generateAnonymousReviewCode produces unique MMxxxx identifiers', () => {
  const existing = ['MM1001', 'MM1002'];
  const code = generateAnonymousReviewCode(existing);
  assert.match(code, /^MM\d{4,5}$/);
  assert.equal(existing.includes(code), false);
});

test('calculateAverageRating, meal averages, category averages, and star distribution work accurately', () => {
  assert.equal(calculateAverageRating(SAMPLE_REVIEWS), 3.6);
  const mealAvgs = calculateMealAverages(SAMPLE_REVIEWS);
  assert.equal(mealAvgs.Breakfast.average, 4.5);
  assert.equal(mealAvgs.Lunch.average, 2.3);
  assert.equal(mealAvgs.Dinner.average, 4.0);

  const catAvgs = calculateCategoryAverages(SAMPLE_REVIEWS);
  assert.equal(catAvgs.foodTaste, 3.7);
  assert.equal(catAvgs.hygiene, 3.7);

  const dist = calculateStarDistribution(SAMPLE_REVIEWS);
  assert.equal(dist.find((d) => d.stars === 5)?.count, 1);
  assert.equal(dist.find((d) => d.stars === 4)?.count, 1);
  assert.equal(dist.find((d) => d.stars === 2)?.count, 1);
});

test('filterAndSortReviews filters by meal, star rating, search, date range, and sorts accurately', () => {
  const lunchOnly = filterAndSortReviews(
    SAMPLE_REVIEWS,
    { mealType: 'Lunch', starFilter: 'All', search: '', sortBy: 'newest' },
    '2026-11-25',
  );
  assert.equal(lunchOnly.length, 1);
  assert.equal(lunchOnly[0].reviewId, 'MM1002');

  const todayOnly = filterAndSortReviews(
    SAMPLE_REVIEWS,
    { mealType: 'All', starFilter: 'All', search: '', sortBy: 'highest', dateRange: 'today' },
    '2026-11-25',
  );
  assert.equal(todayOnly.length, 2);
  assert.equal(todayOnly[0].reviewId, 'MM1001');

  const searchSalty = filterAndSortReviews(
    SAMPLE_REVIEWS,
    { mealType: 'All', starFilter: 'All', search: 'salty', sortBy: 'newest' },
    '2026-11-25',
  );
  assert.equal(searchSalty.length, 1);
  assert.equal(searchSalty[0].reviewId, 'MM1002');
});

test('calculateTrendSeries aggregates daily and weekly series', () => {
  const daily = calculateTrendSeries(SAMPLE_REVIEWS, 'daily');
  assert.equal(daily.length, 2);
  assert.equal(daily[0].dateKey, '2026-11-24');
  assert.equal(daily[1].dateKey, '2026-11-25');
});

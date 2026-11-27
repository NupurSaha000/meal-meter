import * as crypto from 'node:crypto';
import * as admin from 'firebase-admin';
import { onCall, HttpsError } from 'firebase-functions/v2/https';

admin.initializeApp();
const db = admin.firestore();

const ELIGIBILITY_PEPPER = process.env.ELIGIBILITY_PEPPER || '';

/**
 * Trusted Cloud Function: verifies student authentication, enforces one submission
 * per student/meal/date using a one-way keyed HMAC digest, and writes the review
 * to `reviews/` with ZERO identity metadata.
 */
export const submitAnonymousReview = onCall(async (request) => {
  if (!request.auth) {
    throw new HttpsError('unauthenticated', 'Authentication required.');
  }
  if (!ELIGIBILITY_PEPPER || ELIGIBILITY_PEPPER.length < 16) {
    throw new HttpsError('failed-precondition', 'Server privacy pepper not configured.');
  }

  const uid = request.auth.uid;
  const userSnap = await db.collection('users').doc(uid).get();
  const userData = userSnap.data();

  if (!userData || userData.accountStatus !== 'ACTIVE' || userData.role !== 'STUDENT') {
    throw new HttpsError('permission-denied', 'Only active student accounts may submit meal reviews.');
  }

  const { mealType, mealDate, categoryRatings, reviewText, feedbackTags } = request.data || {};
  if (!['Breakfast', 'Lunch', 'Dinner'].includes(mealType)) {
    throw new HttpsError('invalid-argument', 'Invalid meal type.');
  }
  if (typeof mealDate !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(mealDate)) {
    throw new HttpsError('invalid-argument', 'Invalid meal date.');
  }

  const keys = ['foodTaste', 'foodQuality', 'hygiene', 'foodTemperature', 'portionSize', 'overallExperience'];
  let sum = 0;
  for (const key of keys) {
    const val = categoryRatings?.[key];
    if (typeof val !== 'number' || !Number.isInteger(val) || val < 1 || val > 5) {
      throw new HttpsError('invalid-argument', `Invalid rating for ${key}.`);
    }
    sum += val;
  }

  const eligibilityDigest = crypto
    .createHmac('sha256', ELIGIBILITY_PEPPER)
    .update(`${uid}:${mealType}:${mealDate}`)
    .digest('hex');

  const eligibilityRef = db.collection('review_eligibility').doc(eligibilityDigest);
  const reviewCode = `MM${1000 + crypto.randomInt(0, 9000)}`;
  const reviewRef = db.collection('reviews').doc(reviewCode);

  await db.runTransaction(async (tx) => {
    const existing = await tx.get(eligibilityRef);
    if (existing.exists) {
      throw new HttpsError('already-exists', `Already rated ${mealType} for ${mealDate}.`);
    }

    // Store one-way digest without any reference to reviewCode
    tx.set(eligibilityRef, { submittedAt: admin.firestore.FieldValue.serverTimestamp() });

    // Store anonymous review without any reference to uid, studentId, or name
    tx.set(reviewRef, {
      reviewId: reviewCode,
      mealType,
      mealDate,
      rating: Math.round((sum / keys.length) * 10) / 10,
      categoryRatings,
      reviewText: typeof reviewText === 'string' ? reviewText.trim().slice(0, 600) : '',
      feedbackTags: Array.isArray(feedbackTags) ? feedbackTags.slice(0, 6) : [],
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
      isSampleData: false,
    });
  });

  return { reviewId: reviewCode };
});

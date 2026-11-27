# Mess Meter — Firebase & Production Deployment Guide

## Current Runtime Mode
This application currently runs in **Local Demonstration Mode** powered by the local Express server (`server.ts`) because Firebase cloud provisioning was skipped. Demo passwords (`Student@123`, `Manager@123`, `Creator@123`) are strictly for demonstration and must be replaced before any production deployment.

## Architecture Overview
1. **Authentication (`users/` collection)**:
   - Stores `{ uid, studentId, name, role, accountStatus }`.
   - Roles (`STUDENT`, `MANAGER`, `CREATOR`) are assigned only by trusted backend functions / Admin SDK—never by client-side dropdowns.
2. **Meals (`meals/` collection)**:
   - Stores `{ mealId, mealType, menuItems, date, servingWindow, active }`.
   - Managed by `MANAGER` and `CREATOR` roles.
3. **Anonymous Reviews (`reviews/` collection)**:
   - Stores ONLY `{ reviewId, mealType, mealDate, rating, categoryRatings, reviewText, feedbackTags, createdAt }`.
   - **Never** stores `uid`, `studentId`, `studentName`, email, IP address, or device fingerprints.
4. **Duplicate Prevention (`review_eligibility/` collection)**:
   - Stores keyed HMAC digests `HMAC_SHA256(ELIGIBILITY_PEPPER, "${uid}:${mealType}:${mealDate}")`.
   - Contains **no** `reviewId` field, ensuring neither Managers nor Creators can correlate a student to any review.

## Production Firebase Setup Steps
1. Create a Firebase project in the Firebase Console and enable **Email/Password Authentication** (mapping `STU001@messmeter.internal` or custom tokens via Cloud Functions) and **Cloud Firestore**.
2. Deploy the security rules from `firebase/firestore.rules`:
   ```bash
   firebase deploy --only firestore:rules
   ```
3. Configure a strong `ELIGIBILITY_PEPPER` secret in Firebase Functions and deploy `firebase/functions-index.ts`:
   ```bash
   firebase functions:secrets:set ELIGIBILITY_PEPPER
   firebase deploy --only functions
   ```
4. Seed initial accounts (`STU001`, `MGR001`, `CRT001`) via a secure one-time Admin SDK script with strong unique passwords.
5. Set `SESSION_SECRET` and `ELIGIBILITY_PEPPER` environment variables before running `npm run build && npm start`.

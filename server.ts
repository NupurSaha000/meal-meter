import express from 'express';
import type { NextFunction, Request, Response } from 'express';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { createServer as createViteServer } from 'vite';
import {
  generateAnonymousReviewCode,
  validateRatingSubmission,
} from './src/lib/analytics.ts';
import type {
  AccountStatus,
  AnonymousReview,
  MealScheduleItem,
  MealType,
  PlatformSettings,
  UserRole,
} from './src/lib/types.ts';
import { MEAL_TYPES } from './src/lib/types.ts';
import {
  computeEligibilityKey,
  hashPassword,
  signSessionToken,
  verifyPassword,
  verifySessionToken,
} from './server/auth.ts';
import { DemoStore } from './server/store.ts';

interface AuthenticatedRequest extends Request {
  user?: {
    uid: string;
    studentId: string;
    name: string;
    role: UserRole;
  };
}

// Simple sliding-window in-memory rate limiter
class RateLimiter {
  private hits = new Map<string, number[]>();

  public allow(key: string, maxHits: number, windowMs: number): boolean {
    const now = Date.now();
    const arr = (this.hits.get(key) ?? []).filter((ts) => now - ts < windowMs);
    if (arr.length >= maxHits) {
      this.hits.set(key, arr);
      return false;
    }
    arr.push(now);
    this.hits.set(key, arr);
    return true;
  }
}

const app = express();
app.use(express.json({ limit: '64kb' }));

const store = new DemoStore();
const loginLimiter = new RateLimiter();
const reviewLimiter = new RateLimiter();

function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  const token = header.slice('Bearer '.length).trim();
  const verified = verifySessionToken(token);
  if (!verified) {
    res.status(401).json({ error: 'Session expired or invalid. Please sign in again.' });
    return;
  }

  const user = store.getState().users.find((u) => u.uid === verified.uid);
  if (!user || user.accountStatus !== 'ACTIVE') {
    res.status(403).json({ error: 'Account is inactive or suspended.' });
    return;
  }

  req.user = {
    uid: user.uid,
    studentId: user.studentId,
    name: user.name,
    role: user.role,
  };
  next();
}

function requireRole(...allowedRoles: UserRole[]) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      res.status(403).json({ error: 'You do not have permission to perform this action.' });
      return;
    }
    next();
  };
}

// Health check
app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    mode: 'LOCAL_DEMO',
    privacyArchitecture: 'DECOUPLED_ANONYMOUS_REVIEWS',
  });
});

// Authentication: Student ID + Student Name + Password ONLY
app.post('/api/auth/login', (req, res) => {
  const clientIp = req.ip || 'local';
  if (!loginLimiter.allow(`login:${clientIp}`, 30, 1000 * 60 * 5)) {
    res.status(429).json({ error: 'Too many login attempts. Please wait a few minutes.' });
    return;
  }

  const { studentId, studentName, password } = req.body ?? {};
  if (
    typeof studentId !== 'string' ||
    typeof studentName !== 'string' ||
    typeof password !== 'string'
  ) {
    res.status(400).json({ error: 'Student ID, Student Name, and Password are required.' });
    return;
  }

  const normId = studentId.trim().toUpperCase();
  const normName = studentName.trim().toLowerCase();

  if (!normId || !normName || !password) {
    res.status(400).json({ error: 'All three login fields are required.' });
    return;
  }

  const user = store.getState().users.find((u) => u.studentId.toUpperCase() === normId);
  if (!user) {
    res.status(401).json({ error: 'Invalid Student ID, Student Name, or Password.' });
    return;
  }

  if (user.accountStatus !== 'ACTIVE') {
    res.status(403).json({ error: 'This account is currently suspended. Contact the platform creator.' });
    return;
  }

  if (user.name.trim().toLowerCase() !== normName) {
    res.status(401).json({ error: 'Student Name does not match the registered account.' });
    return;
  }

  if (!verifyPassword(password, user.passwordHash)) {
    res.status(401).json({ error: 'Invalid Student ID, Student Name, or Password.' });
    return;
  }

  const token = signSessionToken(user.uid, user.role);
  res.json({
    token,
    user: {
      uid: user.uid,
      studentId: user.studentId,
      name: user.name,
      role: user.role,
      accountStatus: user.accountStatus,
    },
    demoMode: true,
  });
});

// Self-registration: Student ID + Student Name + Password ONLY (role strictly STUDENT)
app.post('/api/auth/register', (req, res) => {
  const clientIp = req.ip || 'local';
  if (!loginLimiter.allow(`register:${clientIp}`, 15, 1000 * 60 * 5)) {
    res.status(429).json({ error: 'Too many registration attempts. Please wait a few minutes.' });
    return;
  }

  const { studentId, studentName, password } = req.body ?? {};
  if (
    typeof studentId !== 'string' ||
    typeof studentName !== 'string' ||
    typeof password !== 'string'
  ) {
    res.status(400).json({ error: 'Student ID, Student Name, and Password are required.' });
    return;
  }

  const normId = studentId.trim().toUpperCase();
  const cleanName = studentName.trim().slice(0, 60);

  if (!/^[A-Z0-9_-]{3,20}$/.test(normId)) {
    res.status(400).json({ error: 'Student ID must be 3–20 alphanumeric characters (letters, numbers, _ or -).' });
    return;
  }
  if (cleanName.length < 2) {
    res.status(400).json({ error: 'Student Name must be at least 2 characters.' });
    return;
  }
  if (password.length < 8 || password.length > 72) {
    res.status(400).json({ error: 'Password must be between 8 and 72 characters.' });
    return;
  }

  const state = store.getState();
  if (state.users.some((u) => u.studentId.toUpperCase() === normId)) {
    res.status(409).json({ error: `Account ${normId} is already registered. Please sign in instead.` });
    return;
  }

  const created = {
    uid: `usr-${crypto.randomBytes(4).toString('hex')}`,
    studentId: normId,
    name: cleanName,
    role: 'STUDENT' as UserRole,
    accountStatus: 'ACTIVE' as AccountStatus,
    passwordHash: hashPassword(password),
    createdAt: new Date().toISOString(),
  };

  state.users.push(created);
  store.save();

  const token = signSessionToken(created.uid, created.role);
  res.status(201).json({
    token,
    user: {
      uid: created.uid,
      studentId: created.studentId,
      name: created.name,
      role: created.role,
      accountStatus: created.accountStatus,
    },
    demoMode: true,
  });
});

app.get('/api/auth/me', requireAuth, (req: AuthenticatedRequest, res) => {
  const user = store.getState().users.find((u) => u.uid === req.user?.uid);
  if (!user) {
    res.status(404).json({ error: 'Account not found.' });
    return;
  }
  res.json({
    user: {
      uid: user.uid,
      studentId: user.studentId,
      name: user.name,
      role: user.role,
      accountStatus: user.accountStatus,
    },
    demoMode: true,
  });
});

app.post('/api/auth/change-password', requireAuth, (req: AuthenticatedRequest, res) => {
  const { currentPassword, newPassword } = req.body ?? {};
  if (typeof currentPassword !== 'string' || typeof newPassword !== 'string') {
    res.status(400).json({ error: 'Current and new passwords are required.' });
    return;
  }
  if (newPassword.length < 8 || newPassword.length > 72) {
    res.status(400).json({ error: 'New password must be between 8 and 72 characters.' });
    return;
  }

  const user = store.getState().users.find((u) => u.uid === req.user?.uid);
  if (!user || !verifyPassword(currentPassword, user.passwordHash)) {
    res.status(401).json({ error: 'Current password is incorrect.' });
    return;
  }

  user.passwordHash = hashPassword(newPassword);
  store.save();
  res.json({ ok: true, message: 'Password updated securely.' });
});

app.post('/api/auth/forgot-password', (req, res) => {
  const { studentId, studentName } = req.body ?? {};
  if (typeof studentId !== 'string' || typeof studentName !== 'string' || !studentId.trim() || !studentName.trim()) {
    res.status(400).json({ error: 'Enter both your Student ID and registered Student Name.' });
    return;
  }
  res.json({
    ok: true,
    message:
      'Password recovery request logged. In Local Demonstration Mode, ask the Creator account (CRT001) to reset your demo password, or use the Firebase Authentication email reset flow when deployed to production.',
  });
});

// Meals & Menus
app.get('/api/meals', requireAuth, (_req, res) => {
  const meals = [...store.getState().meals].sort((a, b) => a.date.localeCompare(b.date));
  res.json({ meals });
});

app.post('/api/meals', requireAuth, requireRole('MANAGER', 'CREATOR'), (req, res) => {
  const { mealType, menuItems, date, servingWindow, active } = req.body ?? {};
  if (!MEAL_TYPES.includes(mealType)) {
    res.status(400).json({ error: 'Meal type must be Breakfast, Lunch, or Dinner.' });
    return;
  }
  if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    res.status(400).json({ error: 'Date must be in YYYY-MM-DD format.' });
    return;
  }
  if (!Array.isArray(menuItems) || menuItems.length === 0 || menuItems.length > 20) {
    res.status(400).json({ error: 'Provide between 1 and 20 menu items.' });
    return;
  }
  const cleanedItems = menuItems
    .map((item) => (typeof item === 'string' ? item.trim().slice(0, 60) : ''))
    .filter(Boolean);
  if (cleanedItems.length === 0) {
    res.status(400).json({ error: 'Menu items cannot be empty.' });
    return;
  }

  const state = store.getState();
  const existingIdx = state.meals.findIndex((m) => m.mealType === mealType && m.date === date);
  const windowStr =
    typeof servingWindow === 'string' && servingWindow.trim()
      ? servingWindow.trim().slice(0, 60)
      : state.settings.mealWindows[mealType as MealType];

  const mealRecord: MealScheduleItem = {
    mealId: existingIdx >= 0 ? state.meals[existingIdx].mealId : `meal-${mealType.toLowerCase().slice(0, 3)}-${date}-${crypto.randomBytes(2).toString('hex')}`,
    mealType,
    menuItems: cleanedItems,
    date,
    servingWindow: windowStr,
    active: typeof active === 'boolean' ? active : true,
  };

  if (existingIdx >= 0) {
    state.meals[existingIdx] = mealRecord;
  } else {
    state.meals.push(mealRecord);
  }
  store.save();
  res.status(existingIdx >= 0 ? 200 : 201).json({ meal: mealRecord });
});

app.patch('/api/meals/:mealId', requireAuth, requireRole('MANAGER', 'CREATOR'), (req, res) => {
  const { mealId } = req.params;
  const state = store.getState();
  const meal = state.meals.find((m) => m.mealId === mealId);
  if (!meal) {
    res.status(404).json({ error: 'Meal entry not found.' });
    return;
  }

  const { menuItems, servingWindow, active } = req.body ?? {};
  if (Array.isArray(menuItems)) {
    const cleaned = menuItems
      .map((item) => (typeof item === 'string' ? item.trim().slice(0, 60) : ''))
      .filter(Boolean)
      .slice(0, 20);
    if (cleaned.length === 0) {
      res.status(400).json({ error: 'At least one menu item is required.' });
      return;
    }
    meal.menuItems = cleaned;
  }
  if (typeof servingWindow === 'string' && servingWindow.trim()) {
    meal.servingWindow = servingWindow.trim().slice(0, 60);
  }
  if (typeof active === 'boolean') {
    meal.active = active;
  }
  store.save();
  res.json({ meal });
});

// Anonymous Reviews (NEVER exposes any student identity, uid, studentId, or lookup mapping)
app.get('/api/reviews', requireAuth, (_req, res) => {
  const reviews = store.getState().reviews.map((r) => ({
    reviewId: r.reviewId,
    mealType: r.mealType,
    mealDate: r.mealDate,
    rating: r.rating,
    categoryRatings: r.categoryRatings,
    reviewText: r.reviewText,
    feedbackTags: r.feedbackTags,
    createdAt: r.createdAt,
    isSampleData: r.isSampleData,
  }));
  res.json({ reviews });
});

app.get('/api/reviews/eligibility', requireAuth, (req: AuthenticatedRequest, res) => {
  const dateParam = typeof req.query.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(req.query.date)
    ? req.query.date
    : new Date().toISOString().slice(0, 10);

  const keys = new Set(store.getState().eligibilityKeys);
  const ratedMeals: Record<MealType, boolean> = {
    Breakfast: keys.has(computeEligibilityKey(req.user!.uid, 'Breakfast', dateParam)),
    Lunch: keys.has(computeEligibilityKey(req.user!.uid, 'Lunch', dateParam)),
    Dinner: keys.has(computeEligibilityKey(req.user!.uid, 'Dinner', dateParam)),
  };

  res.json({ date: dateParam, ratedMeals });
});

app.post('/api/reviews', requireAuth, requireRole('STUDENT'), (req: AuthenticatedRequest, res) => {
  const state = store.getState();
  const limit = state.settings.rateLimitPerHour || 12;
  if (!reviewLimiter.allow(`review:${req.user!.uid}`, limit, 1000 * 60 * 60)) {
    res.status(429).json({ error: 'Rate limit reached for review submissions. Try again later.' });
    return;
  }

  const validation = validateRatingSubmission(req.body ?? {});
  if (!validation.valid) {
    res.status(400).json({ error: validation.errors[0], errors: validation.errors });
    return;
  }

  const { mealType, mealDate, categoryRatings } = req.body;
  const eligibilityKey = computeEligibilityKey(req.user!.uid, mealType, mealDate);

  if (state.eligibilityKeys.includes(eligibilityKey)) {
    res.status(409).json({
      error: `Duplicate submission blocked: you have already rated ${mealType} for ${mealDate}.`,
    });
    return;
  }

  const reviewId = generateAnonymousReviewCode(state.reviews.map((r) => r.reviewId));
  const anonymousReview: AnonymousReview = {
    reviewId,
    mealType,
    mealDate,
    rating: validation.overallRating,
    categoryRatings,
    reviewText: state.settings.allowAnonymousTextReviews ? validation.sanitizedText : '',
    feedbackTags: validation.sanitizedTags,
    createdAt: new Date().toISOString(),
    isSampleData: false,
  };

  // Store eligibility digest and anonymous review separately with NO shared foreign key
  state.eligibilityKeys.push(eligibilityKey);
  state.reviews.unshift(anonymousReview);
  store.save();

  res.status(201).json({
    review: anonymousReview,
    message: `Anonymous feedback recorded under ${reviewId}.`,
  });
});

// Explicitly block review edits or deletes to guarantee immutability
app.patch('/api/reviews/:reviewId', requireAuth, (_req, res) => {
  res.status(403).json({ error: 'Submitted anonymous reviews are immutable and cannot be modified.' });
});

app.delete('/api/reviews/:reviewId', requireAuth, (_req, res) => {
  res.status(403).json({ error: 'Submitted anonymous reviews cannot be deleted.' });
});

// Platform Settings & Notifications
app.get('/api/settings', requireAuth, (_req, res) => {
  const state = store.getState();
  res.json({
    settings: state.settings,
    notifications: state.notifications,
    stats: {
      totalStudents: state.users.filter((u) => u.role === 'STUDENT').length,
      totalManagers: state.users.filter((u) => u.role === 'MANAGER').length,
      totalUsers: state.users.length,
    },
  });
});

app.patch('/api/settings', requireAuth, requireRole('CREATOR'), (req, res) => {
  const state = store.getState();
  const body = req.body ?? {};
  const nextSettings: PlatformSettings = { ...state.settings };

  if (typeof body.messName === 'string' && body.messName.trim()) {
    nextSettings.messName = body.messName.trim().slice(0, 80);
  }
  if (body.defaultTheme === 'light' || body.defaultTheme === 'dark') {
    nextSettings.defaultTheme = body.defaultTheme;
  }
  if (typeof body.allowAnonymousTextReviews === 'boolean') {
    nextSettings.allowAnonymousTextReviews = body.allowAnonymousTextReviews;
  }
  if (typeof body.rateLimitPerHour === 'number' && body.rateLimitPerHour >= 1 && body.rateLimitPerHour <= 60) {
    nextSettings.rateLimitPerHour = Math.round(body.rateLimitPerHour);
  }
  if (body.enabledCategories && typeof body.enabledCategories === 'object') {
    nextSettings.enabledCategories = {
      ...nextSettings.enabledCategories,
      ...body.enabledCategories,
    };
  }
  if (body.mealWindows && typeof body.mealWindows === 'object') {
    nextSettings.mealWindows = {
      ...nextSettings.mealWindows,
      ...body.mealWindows,
    };
  }

  state.settings = nextSettings;
  store.save();
  res.json({ settings: state.settings });
});

// Creator-only User Management (NEVER exposes passwords or any link to anonymous reviews)
app.get('/api/users', requireAuth, requireRole('CREATOR'), (_req, res) => {
  const users = store.getState().users.map((u) => ({
    uid: u.uid,
    studentId: u.studentId,
    name: u.name,
    role: u.role,
    accountStatus: u.accountStatus,
    createdAt: u.createdAt,
  }));
  res.json({ users });
});

app.post('/api/users', requireAuth, requireRole('CREATOR'), (req, res) => {
  const { studentId, name, role, password } = req.body ?? {};
  if (
    typeof studentId !== 'string' ||
    typeof name !== 'string' ||
    typeof password !== 'string' ||
    !['STUDENT', 'MANAGER'].includes(role)
  ) {
    res.status(400).json({ error: 'Valid ID, Name, Role (STUDENT or MANAGER), and Password are required.' });
    return;
  }

  const normId = studentId.trim().toUpperCase();
  const cleanName = name.trim().slice(0, 60);
  if (!/^[A-Z0-9_-]{3,20}$/.test(normId)) {
    res.status(400).json({ error: 'ID must be 3-20 alphanumeric characters.' });
    return;
  }
  if (cleanName.length < 2) {
    res.status(400).json({ error: 'Name must be at least 2 characters.' });
    return;
  }
  if (password.length < 8 || password.length > 72) {
    res.status(400).json({ error: 'Password must be between 8 and 72 characters.' });
    return;
  }

  const state = store.getState();
  if (state.users.some((u) => u.studentId.toUpperCase() === normId)) {
    res.status(409).json({ error: `Account ${normId} already exists.` });
    return;
  }

  const created = {
    uid: `usr-${crypto.randomBytes(4).toString('hex')}`,
    studentId: normId,
    name: cleanName,
    role: role as UserRole,
    accountStatus: 'ACTIVE' as AccountStatus,
    passwordHash: hashPassword(password),
    createdAt: new Date().toISOString(),
  };
  state.users.push(created);
  store.save();

  res.status(201).json({
    user: {
      uid: created.uid,
      studentId: created.studentId,
      name: created.name,
      role: created.role,
      accountStatus: created.accountStatus,
      createdAt: created.createdAt,
    },
  });
});

app.patch('/api/users/:uid', requireAuth, requireRole('CREATOR'), (req: AuthenticatedRequest, res) => {
  const { uid } = req.params;
  const state = store.getState();
  const user = state.users.find((u) => u.uid === uid);
  if (!user) {
    res.status(404).json({ error: 'User not found.' });
    return;
  }
  if (user.role === 'CREATOR' && req.body?.accountStatus === 'SUSPENDED') {
    res.status(400).json({ error: 'Creator account cannot be suspended.' });
    return;
  }

  const { role, accountStatus, resetPassword } = req.body ?? {};
  if (role && ['STUDENT', 'MANAGER'].includes(role) && user.role !== 'CREATOR') {
    user.role = role;
  }
  if (accountStatus && ['ACTIVE', 'SUSPENDED'].includes(accountStatus)) {
    user.accountStatus = accountStatus;
  }
  if (typeof resetPassword === 'string' && resetPassword.length >= 8 && resetPassword.length <= 72) {
    user.passwordHash = hashPassword(resetPassword);
  }
  store.save();

  res.json({
    user: {
      uid: user.uid,
      studentId: user.studentId,
      name: user.name,
      role: user.role,
      accountStatus: user.accountStatus,
      createdAt: user.createdAt,
    },
  });
});

app.post('/api/demo/reset', requireAuth, requireRole('CREATOR'), (_req, res) => {
  store.resetToSeed();
  res.json({ ok: true, message: 'Demo environment reset to initial sample data.' });
});

async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';
  const PORT = 3000;

  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Mess Meter server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();

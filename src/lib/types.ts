export type UserRole = 'STUDENT' | 'MANAGER' | 'CREATOR';

export type AccountStatus = 'ACTIVE' | 'SUSPENDED';

export type MealType = 'Breakfast' | 'Lunch' | 'Dinner';

export type FeedbackTag =
  | 'Delicious'
  | 'Too Spicy'
  | 'Too Salty'
  | 'Undercooked'
  | 'Overcooked'
  | 'Poor Hygiene'
  | 'Good Quality'
  | 'Needs Improvement'
  | 'Excellent'
  | 'Portion Too Small';

export const FEEDBACK_TAGS: readonly FeedbackTag[] = [
  'Delicious',
  'Too Spicy',
  'Too Salty',
  'Undercooked',
  'Overcooked',
  'Poor Hygiene',
  'Good Quality',
  'Needs Improvement',
  'Excellent',
  'Portion Too Small',
] as const;

export const MEAL_TYPES: readonly MealType[] = [
  'Breakfast',
  'Lunch',
  'Dinner',
] as const;

export type RatingCategoryKey =
  | 'foodTaste'
  | 'foodQuality'
  | 'hygiene'
  | 'foodTemperature'
  | 'portionSize'
  | 'overallExperience';

export interface CategoryRatings {
  foodTaste: number;
  foodQuality: number;
  hygiene: number;
  foodTemperature: number;
  portionSize: number;
  overallExperience: number;
}

export interface RatingCategoryMeta {
  key: RatingCategoryKey;
  label: string;
  description: string;
  enabled: boolean;
}

export const DEFAULT_RATING_CATEGORIES: readonly RatingCategoryMeta[] = [
  { key: 'foodTaste', label: 'Food Taste', description: 'Flavor balance, seasoning, and palatability', enabled: true },
  { key: 'foodQuality', label: 'Food Quality', description: 'Freshness of ingredients and cooking consistency', enabled: true },
  { key: 'hygiene', label: 'Hygiene', description: 'Serving cleanliness, utensils, and dining area hygiene', enabled: true },
  { key: 'foodTemperature', label: 'Food Temperature', description: 'Served appropriately hot or chilled', enabled: true },
  { key: 'portionSize', label: 'Portion Size', description: 'Adequacy of serving quantity', enabled: true },
  { key: 'overallExperience', label: 'Overall Experience', description: 'Complete meal satisfaction', enabled: true },
] as const;

export interface AuthenticatedUser {
  uid: string;
  studentId: string;
  name: string;
  role: UserRole;
  accountStatus: AccountStatus;
}

export interface ManagedUserRecord {
  uid: string;
  studentId: string;
  name: string;
  role: UserRole;
  accountStatus: AccountStatus;
  createdAt: string;
}

export interface MealScheduleItem {
  mealId: string;
  mealType: MealType;
  menuItems: string[];
  date: string; // YYYY-MM-DD
  servingWindow: string;
  active: boolean;
}

/**
 * AnonymousReview MUST NEVER contain studentId, studentName, uid, email,
 * IP address, device fingerprint, or any author-linking reference.
 */
export interface AnonymousReview {
  reviewId: string; // e.g., MM1024
  mealType: MealType;
  mealDate: string; // YYYY-MM-DD
  rating: number; // Average 1.0 - 5.0
  categoryRatings: CategoryRatings;
  reviewText: string;
  feedbackTags: FeedbackTag[];
  createdAt: string; // ISO timestamp
  isSampleData: boolean;
}

export interface PlatformSettings {
  messName: string;
  tagline: string;
  defaultTheme: 'light' | 'dark';
  allowAnonymousTextReviews: boolean;
  rateLimitPerHour: number;
  enabledCategories: Record<RatingCategoryKey, boolean>;
  mealWindows: Record<MealType, string>;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  createdAt: string;
  read: boolean;
}

export interface ReviewFilterOptions {
  mealType: 'All' | MealType;
  starFilter: 'All' | 5 | 4 | 3 | 2 | 1;
  search: string;
  sortBy: 'newest' | 'highest';
  dateRange?: 'all' | 'today' | '7d' | '30d' | 'custom';
  customStart?: string;
  customEnd?: string;
}

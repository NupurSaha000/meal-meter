import fs from 'node:fs';
import path from 'node:path';
import type {
  AccountStatus,
  AnonymousReview,
  MealScheduleItem,
  MealType,
  NotificationItem,
  PlatformSettings,
  UserRole,
} from '../src/lib/types.ts';
import { hashPassword } from './auth.ts';

export interface StoredUserRecord {
  uid: string;
  studentId: string;
  name: string;
  role: UserRole;
  accountStatus: AccountStatus;
  passwordHash: string;
  createdAt: string;
}

export interface DemoDatabaseState {
  users: StoredUserRecord[];
  meals: MealScheduleItem[];
  reviews: AnonymousReview[];
  eligibilityKeys: string[];
  settings: PlatformSettings;
  notifications: NotificationItem[];
}

function formatDateOffset(offsetDays: number): string {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function createInitialSeedState(): DemoDatabaseState {
  const today = formatDateOffset(0);

  const users: StoredUserRecord[] = [
    {
      uid: 'usr-stu-001',
      studentId: 'STU001',
      name: 'Ananya Verma',
      role: 'STUDENT',
      accountStatus: 'ACTIVE',
      passwordHash: hashPassword('Student@123'),
      createdAt: new Date(Date.now() - 86400000 * 30).toISOString(),
    },
    {
      uid: 'usr-mgr-001',
      studentId: 'MGR001',
      name: 'Rajesh Iyer',
      role: 'MANAGER',
      accountStatus: 'ACTIVE',
      passwordHash: hashPassword('Manager@123'),
      createdAt: new Date(Date.now() - 86400000 * 45).toISOString(),
    },
    {
      uid: 'usr-crt-001',
      studentId: 'CRT001',
      name: 'Nupur Saha',
      role: 'CREATOR',
      accountStatus: 'ACTIVE',
      passwordHash: hashPassword('Creator@123'),
      createdAt: new Date(Date.now() - 86400000 * 60).toISOString(),
    },
    {
      uid: 'usr-stu-002',
      studentId: 'STU002',
      name: 'Aarav Sharma',
      role: 'STUDENT',
      accountStatus: 'ACTIVE',
      passwordHash: hashPassword('DemoPass@2026'),
      createdAt: new Date(Date.now() - 86400000 * 24).toISOString(),
    },
    {
      uid: 'usr-stu-003',
      studentId: 'STU003',
      name: 'Meera Nair',
      role: 'STUDENT',
      accountStatus: 'ACTIVE',
      passwordHash: hashPassword('DemoPass@2026'),
      createdAt: new Date(Date.now() - 86400000 * 20).toISOString(),
    },
    {
      uid: 'usr-stu-004',
      studentId: 'STU004',
      name: 'Rohan Kulkarni',
      role: 'STUDENT',
      accountStatus: 'ACTIVE',
      passwordHash: hashPassword('DemoPass@2026'),
      createdAt: new Date(Date.now() - 86400000 * 14).toISOString(),
    },
    {
      uid: 'usr-mgr-002',
      studentId: 'MGR002',
      name: 'Priya Menon',
      role: 'MANAGER',
      accountStatus: 'ACTIVE',
      passwordHash: hashPassword('DemoPass@2026'),
      createdAt: new Date(Date.now() - 86400000 * 18).toISOString(),
    },
  ];

  const meals: MealScheduleItem[] = [
    {
      mealId: `meal-brk-${today}`,
      mealType: 'Breakfast',
      menuItems: ['Poha', 'Bread', 'Milk', 'Tea'],
      date: today,
      servingWindow: '07:30 AM – 09:30 AM',
      active: true,
    },
    {
      mealId: `meal-lch-${today}`,
      mealType: 'Lunch',
      menuItems: ['Dal', 'Rice', 'Roti', 'Seasonal vegetables', 'Salad'],
      date: today,
      servingWindow: '12:30 PM – 02:30 PM',
      active: true,
    },
    {
      mealId: `meal-din-${today}`,
      mealType: 'Dinner',
      menuItems: ['Paneer curry', 'Roti', 'Rice', 'Dal'],
      date: today,
      servingWindow: '07:30 PM – 09:30 PM',
      active: true,
    },
    {
      mealId: `meal-brk-${formatDateOffset(1)}`,
      mealType: 'Breakfast',
      menuItems: ['Idli & Sambar', 'Coconut Chutney', 'Milk', 'Coffee'],
      date: formatDateOffset(1),
      servingWindow: '07:30 AM – 09:30 AM',
      active: true,
    },
    {
      mealId: `meal-lch-${formatDateOffset(1)}`,
      mealType: 'Lunch',
      menuItems: ['Rajma', 'Jeera Rice', 'Phulka Roti', 'Cabbage Sabzi', 'Curd'],
      date: formatDateOffset(1),
      servingWindow: '12:30 PM – 02:30 PM',
      active: true,
    },
    {
      mealId: `meal-din-${formatDateOffset(1)}`,
      mealType: 'Dinner',
      menuItems: ['Mix Veg Curry', 'Dal Fry', 'Roti', 'Steamed Rice'],
      date: formatDateOffset(1),
      servingWindow: '07:30 PM – 09:30 PM',
      active: true,
    },
  ];

  // 10 realistic fictional anonymous sample reviews clearly flagged as sample demonstration data
  const reviews: AnonymousReview[] = [
    {
      reviewId: 'MM1024',
      mealType: 'Lunch',
      mealDate: today,
      rating: 4.0,
      categoryRatings: {
        foodTaste: 4,
        foodQuality: 4,
        hygiene: 4,
        foodTemperature: 4,
        portionSize: 4,
        overallExperience: 4,
      },
      reviewText: 'The food quality was good today, but the vegetables could have been fresher.',
      feedbackTags: ['Good Quality'],
      createdAt: `${today}T13:20:00.000Z`,
      isSampleData: true,
    },
    {
      reviewId: 'MM1048',
      mealType: 'Breakfast',
      mealDate: today,
      rating: 4.7,
      categoryRatings: {
        foodTaste: 5,
        foodQuality: 5,
        hygiene: 5,
        foodTemperature: 4,
        portionSize: 4,
        overallExperience: 5,
      },
      reviewText: 'Poha with peanuts and lemon tasted light and fresh. Tea was hot and balanced.',
      feedbackTags: ['Delicious', 'Excellent'],
      createdAt: `${today}T08:40:00.000Z`,
      isSampleData: true,
    },
    {
      reviewId: 'MM1089',
      mealType: 'Dinner',
      mealDate: formatDateOffset(-1),
      rating: 4.3,
      categoryRatings: {
        foodTaste: 5,
        foodQuality: 4,
        hygiene: 4,
        foodTemperature: 4,
        portionSize: 4,
        overallExperience: 5,
      },
      reviewText: 'Paneer curry was rich without being overly oily, and rotis stayed soft.',
      feedbackTags: ['Delicious', 'Good Quality'],
      createdAt: `${formatDateOffset(-1)}T20:50:00.000Z`,
      isSampleData: true,
    },
    {
      reviewId: 'MM1112',
      mealType: 'Lunch',
      mealDate: formatDateOffset(-1),
      rating: 2.7,
      categoryRatings: {
        foodTaste: 2,
        foodQuality: 3,
        hygiene: 3,
        foodTemperature: 3,
        portionSize: 2,
        overallExperience: 3,
      },
      reviewText: 'Dal felt slightly salty and paneer portions ran low toward the end of the slot.',
      feedbackTags: ['Too Salty', 'Portion Too Small'],
      createdAt: `${formatDateOffset(-1)}T14:05:00.000Z`,
      isSampleData: true,
    },
    {
      reviewId: 'MM1156',
      mealType: 'Breakfast',
      mealDate: formatDateOffset(-2),
      rating: 3.8,
      categoryRatings: {
        foodTaste: 4,
        foodQuality: 4,
        hygiene: 4,
        foodTemperature: 3,
        portionSize: 4,
        overallExperience: 4,
      },
      reviewText: 'Bread and milk counter was clean and well stocked during the rush hour.',
      feedbackTags: ['Good Quality'],
      createdAt: `${formatDateOffset(-2)}T09:10:00.000Z`,
      isSampleData: true,
    },
    {
      reviewId: 'MM1194',
      mealType: 'Dinner',
      mealDate: formatDateOffset(-3),
      rating: 2.2,
      categoryRatings: {
        foodTaste: 2,
        foodQuality: 2,
        hygiene: 2,
        foodTemperature: 2,
        portionSize: 3,
        overallExperience: 2,
      },
      reviewText: 'Rice was slightly undercooked and serving trays near the corner needed wiping.',
      feedbackTags: ['Undercooked', 'Poor Hygiene', 'Needs Improvement'],
      createdAt: `${formatDateOffset(-3)}T21:00:00.000Z`,
      isSampleData: true,
    },
    {
      reviewId: 'MM1207',
      mealType: 'Lunch',
      mealDate: formatDateOffset(-4),
      rating: 4.5,
      categoryRatings: {
        foodTaste: 5,
        foodQuality: 4,
        hygiene: 5,
        foodTemperature: 4,
        portionSize: 5,
        overallExperience: 4,
      },
      reviewText: 'Crisp cucumber salad and freshly steamed rice made lunch very satisfying.',
      feedbackTags: ['Delicious', 'Good Quality'],
      createdAt: `${formatDateOffset(-4)}T13:35:00.000Z`,
      isSampleData: true,
    },
    {
      reviewId: 'MM1241',
      mealType: 'Dinner',
      mealDate: formatDateOffset(-5),
      rating: 3.5,
      categoryRatings: {
        foodTaste: 3,
        foodQuality: 4,
        hygiene: 4,
        foodTemperature: 3,
        portionSize: 4,
        overallExperience: 3,
      },
      reviewText: 'Gravy had a bit too much chili heat, though dal and rice balanced it out.',
      feedbackTags: ['Too Spicy'],
      createdAt: `${formatDateOffset(-5)}T20:20:00.000Z`,
      isSampleData: true,
    },
    {
      reviewId: 'MM1288',
      mealType: 'Breakfast',
      mealDate: formatDateOffset(-6),
      rating: 4.8,
      categoryRatings: {
        foodTaste: 5,
        foodQuality: 5,
        hygiene: 5,
        foodTemperature: 5,
        portionSize: 4,
        overallExperience: 5,
      },
      reviewText: 'Everything was served piping hot and the dining hall tables were spotless.',
      feedbackTags: ['Excellent', 'Delicious'],
      createdAt: `${formatDateOffset(-6)}T08:15:00.000Z`,
      isSampleData: true,
    },
    {
      reviewId: 'MM1315',
      mealType: 'Lunch',
      mealDate: formatDateOffset(-12),
      rating: 3.2,
      categoryRatings: {
        foodTaste: 3,
        foodQuality: 3,
        hygiene: 4,
        foodTemperature: 3,
        portionSize: 3,
        overallExperience: 3,
      },
      reviewText: 'Rotis were slightly overcooked on the edges, otherwise a decent midday meal.',
      feedbackTags: ['Overcooked', 'Needs Improvement'],
      createdAt: `${formatDateOffset(-12)}T13:50:00.000Z`,
      isSampleData: true,
    },
  ];

  const settings: PlatformSettings = {
    messName: 'Mess Meter Hostel Dining',
    tagline: 'Your Voice. Your Food. Your Mess.',
    defaultTheme: 'light',
    allowAnonymousTextReviews: true,
    rateLimitPerHour: 12,
    enabledCategories: {
      foodTaste: true,
      foodQuality: true,
      hygiene: true,
      foodTemperature: true,
      portionSize: true,
      overallExperience: true,
    },
    mealWindows: {
      Breakfast: '07:30 AM – 09:30 AM',
      Lunch: '12:30 PM – 02:30 PM',
      Dinner: '07:30 PM – 09:30 PM',
    } as Record<MealType, string>,
  };

  const notifications: NotificationItem[] = [
    {
      id: 'notif-1',
      title: 'Today’s Menu Published',
      message: 'Breakfast (Poha), Lunch (Dal & Seasonal Veg), and Dinner (Paneer Curry) are live for rating.',
      createdAt: `${today}T07:00:00.000Z`,
      read: false,
    },
    {
      id: 'notif-2',
      title: 'Zero-Identity Privacy Active',
      message: 'Submitted ratings generate random #MM codes and never attach student names or IDs.',
      createdAt: `${formatDateOffset(-1)}T10:00:00.000Z`,
      read: false,
    },
  ];

  return {
    users,
    meals,
    reviews,
    eligibilityKeys: [],
    settings,
    notifications,
  };
}

const DATA_DIR = path.resolve(process.cwd(), '.demo-data');
const DATA_FILE = path.join(DATA_DIR, 'mess-meter-demo.json');

export class DemoStore {
  private state: DemoDatabaseState;

  constructor() {
    this.state = this.loadOrSeed();
  }

  private loadOrSeed(): DemoDatabaseState {
    try {
      if (fs.existsSync(DATA_FILE)) {
        const raw = fs.readFileSync(DATA_FILE, 'utf8');
        const parsed = JSON.parse(raw) as DemoDatabaseState;
        if (parsed && Array.isArray(parsed.users) && Array.isArray(parsed.reviews)) {
          const nameMap: Record<string, { old: string; next: string }> = {
            STU001: { old: 'Demo Student', next: 'Ananya Verma' },
            MGR001: { old: 'Demo Manager', next: 'Rajesh Iyer' },
            CRT001: { old: 'Demo Creator', next: 'Nupur Saha' },
          };
          let migrated = false;
          for (const u of parsed.users) {
            const rule = nameMap[u.studentId];
            if (rule && u.name === rule.old) {
              u.name = rule.next;
              migrated = true;
            }
          }
          if (migrated) {
            this.persist(parsed);
          }
          return parsed;
        }
      }
    } catch {
      // Fall back to fresh seed if file is unreadable
    }
    const seed = createInitialSeedState();
    this.persist(seed);
    return seed;
  }

  private persist(nextState: DemoDatabaseState = this.state): void {
    try {
      fs.mkdirSync(DATA_DIR, { recursive: true });
      fs.writeFileSync(DATA_FILE, JSON.stringify(nextState, null, 2), 'utf8');
    } catch {
      // Keep running in memory if filesystem write fails
    }
  }

  public getState(): DemoDatabaseState {
    return this.state;
  }

  public save(): void {
    this.persist();
  }

  public resetToSeed(): DemoDatabaseState {
    this.state = createInitialSeedState();
    this.persist();
    return this.state;
  }
}

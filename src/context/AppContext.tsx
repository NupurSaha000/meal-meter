import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type {
  AnonymousReview,
  AuthenticatedUser,
  ManagedUserRecord,
  MealScheduleItem,
  MealType,
  NotificationItem,
  PlatformSettings,
  UserRole,
} from '../lib/types';

export type NavSection =
  | 'dashboard'
  | 'rate'
  | 'reviews'
  | 'analytics'
  | 'meals'
  | 'users'
  | 'settings';

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  text: string;
}

interface AppContextValue {
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  setTheme: (next: 'light' | 'dark') => void;
  user: AuthenticatedUser | null;
  token: string | null;
  isLoading: boolean;
  activeSection: NavSection;
  setActiveSection: (section: NavSection) => void;
  preselectedMeal: MealType | null;
  openRateMeal: (meal?: MealType) => void;
  meals: MealScheduleItem[];
  reviews: AnonymousReview[];
  eligibilityByDate: Record<MealType, boolean>;
  settings: PlatformSettings | null;
  notifications: NotificationItem[];
  markAllNotificationsRead: () => void;
  platformStats: { totalStudents: number; totalManagers: number; totalUsers: number };
  managedUsers: ManagedUserRecord[];
  toasts: ToastMessage[];
  pushToast: (type: ToastMessage['type'], text: string) => void;
  dismissToast: (id: string) => void;
  login: (studentId: string, studentName: string, password: string) => Promise<void>;
  register: (studentId: string, studentName: string, password: string) => Promise<void>;
  logout: () => void;
  refreshData: () => Promise<void>;
  refreshEligibility: (date: string) => Promise<void>;
  submitReview: (payload: {
    mealType: MealType;
    mealDate: string;
    categoryRatings: {
      foodTaste: number;
      foodQuality: number;
      hygiene: number;
      foodTemperature: number;
      portionSize: number;
      overallExperience: number;
    };
    reviewText: string;
    feedbackTags: string[];
  }) => Promise<AnonymousReview>;
  saveMeal: (payload: {
    mealType: MealType;
    date: string;
    menuItems: string[];
    servingWindow: string;
    active: boolean;
  }) => Promise<void>;
  toggleMealActive: (mealId: string, active: boolean) => Promise<void>;
  createUserAccount: (payload: {
    studentId: string;
    name: string;
    role: 'STUDENT' | 'MANAGER';
    password: string;
  }) => Promise<void>;
  updateUserAccount: (
    uid: string,
    payload: { role?: 'STUDENT' | 'MANAGER'; accountStatus?: 'ACTIVE' | 'SUSPENDED'; resetPassword?: string },
  ) => Promise<void>;
  updateSettings: (payload: Partial<PlatformSettings>) => Promise<void>;
  changePassword: (currentPassword: string, newPassword: string) => Promise<void>;
  resetDemoData: () => Promise<void>;
}

const AppContext = createContext<AppContextValue | null>(null);

const THEME_STORAGE_KEY = 'mess-meter-theme';

function getTodayDateString(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setThemeState] = useState<'light' | 'dark'>(() => {
    try {
      const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
      if (saved === 'dark' || saved === 'light') return saved;
    } catch {
      // Ignore storage access failures
    }
    return 'light';
  });

  // Token held strictly in React memory (never persisted in localStorage/sessionStorage)
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<AuthenticatedUser | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [activeSection, setActiveSection] = useState<NavSection>('dashboard');
  const [preselectedMeal, setPreselectedMeal] = useState<MealType | null>(null);

  const [meals, setMeals] = useState<MealScheduleItem[]>([]);
  const [reviews, setReviews] = useState<AnonymousReview[]>([]);
  const [eligibilityByDate, setEligibilityByDate] = useState<Record<MealType, boolean>>({
    Breakfast: false,
    Lunch: false,
    Dinner: false,
  });
  const [settings, setSettings] = useState<PlatformSettings | null>(null);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [platformStats, setPlatformStats] = useState({
    totalStudents: 0,
    totalManagers: 0,
    totalUsers: 0,
  });
  const [managedUsers, setManagedUsers] = useState<ManagedUserRecord[]>([]);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage access failures
    }
  }, [theme]);

  const setTheme = useCallback((next: 'light' | 'dark') => {
    setThemeState(next);
  }, []);

  const toggleTheme = useCallback(() => {
    setThemeState((prev) => (prev === 'light' ? 'dark' : 'light'));
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback(
    (type: ToastMessage['type'], text: string) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-1), { id, type, text }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3200);
    },
    [],
  );

  const apiFetch = useCallback(
    async <T,>(url: string, options: RequestInit = {}, authToken?: string | null): Promise<T> => {
      const effectiveToken = authToken ?? token;
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        ...(options.headers as Record<string, string> | undefined),
      };
      if (effectiveToken) {
        headers.Authorization = `Bearer ${effectiveToken}`;
      }
      const res = await fetch(url, { ...options, headers });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || `Request failed (${res.status})`);
      }
      return data as T;
    },
    [token],
  );

  const loadWorkspaceData = useCallback(
    async (activeToken: string, role: UserRole) => {
      const today = getTodayDateString();
      const [mealsRes, reviewsRes, settingsRes, eligRes] = await Promise.all([
        apiFetch<{ meals: MealScheduleItem[] }>('/api/meals', {}, activeToken),
        apiFetch<{ reviews: AnonymousReview[] }>('/api/reviews', {}, activeToken),
        apiFetch<{
          settings: PlatformSettings;
          notifications: NotificationItem[];
          stats: { totalStudents: number; totalManagers: number; totalUsers: number };
        }>('/api/settings', {}, activeToken),
        apiFetch<{ ratedMeals: Record<MealType, boolean> }>(
          `/api/reviews/eligibility?date=${today}`,
          {},
          activeToken,
        ),
      ]);

      setMeals(mealsRes.meals);
      setReviews(reviewsRes.reviews);
      setSettings(settingsRes.settings);
      setNotifications(settingsRes.notifications);
      setPlatformStats(settingsRes.stats);
      setEligibilityByDate(eligRes.ratedMeals);

      if (role === 'CREATOR') {
        const usersRes = await apiFetch<{ users: ManagedUserRecord[] }>('/api/users', {}, activeToken);
        setManagedUsers(usersRes.users);
      } else {
        setManagedUsers([]);
      }
    },
    [apiFetch],
  );

  const refreshData = useCallback(async () => {
    if (!token || !user) return;
    await loadWorkspaceData(token, user.role);
  }, [token, user, loadWorkspaceData]);

  const refreshEligibility = useCallback(
    async (date: string) => {
      if (!token) return;
      const eligRes = await apiFetch<{ ratedMeals: Record<MealType, boolean> }>(
        `/api/reviews/eligibility?date=${encodeURIComponent(date)}`,
      );
      setEligibilityByDate(eligRes.ratedMeals);
    },
    [token, apiFetch],
  );

  const login = useCallback(
    async (studentId: string, studentName: string, password: string) => {
      setIsLoading(true);
      try {
        const res = await apiFetch<{ token: string; user: AuthenticatedUser }>(
          '/api/auth/login',
          {
            method: 'POST',
            body: JSON.stringify({ studentId, studentName, password }),
          },
          null,
        );
        setToken(res.token);
        await loadWorkspaceData(res.token, res.user.role);
        setActiveSection('dashboard');
        setUser(res.user);
        pushToast('success', `Welcome back, ${res.user.name}.`);
      } finally {
        setIsLoading(false);
      }
    },
    [apiFetch, loadWorkspaceData, pushToast],
  );

  const register = useCallback(
    async (studentId: string, studentName: string, password: string) => {
      setIsLoading(true);
      try {
        const res = await apiFetch<{ token: string; user: AuthenticatedUser }>(
          '/api/auth/register',
          {
            method: 'POST',
            body: JSON.stringify({ studentId, studentName, password }),
          },
          null,
        );
        setToken(res.token);
        await loadWorkspaceData(res.token, res.user.role);
        setActiveSection('dashboard');
        setUser(res.user);
        pushToast('success', `Account created. Welcome, ${res.user.name}.`);
      } finally {
        setIsLoading(false);
      }
    },
    [apiFetch, loadWorkspaceData, pushToast],
  );

  const logout = useCallback(() => {
    setToken(null);
    setUser(null);
    setMeals([]);
    setReviews([]);
    setManagedUsers([]);
    setActiveSection('dashboard');
    setPreselectedMeal(null);
    pushToast('info', 'Signed out securely.');
  }, [pushToast]);

  const openRateMeal = useCallback((meal?: MealType) => {
    if (meal) {
      setPreselectedMeal(meal);
    }
    setActiveSection('rate');
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  const submitReview = useCallback(
    async (payload: {
      mealType: MealType;
      mealDate: string;
      categoryRatings: {
        foodTaste: number;
        foodQuality: number;
        hygiene: number;
        foodTemperature: number;
        portionSize: number;
        overallExperience: number;
      };
      reviewText: string;
      feedbackTags: string[];
    }) => {
      const res = await apiFetch<{ review: AnonymousReview; message: string }>('/api/reviews', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      await refreshData();
      await refreshEligibility(payload.mealDate);
      pushToast('success', res.message);
      return res.review;
    },
    [apiFetch, refreshData, refreshEligibility, pushToast],
  );

  const saveMeal = useCallback(
    async (payload: {
      mealType: MealType;
      date: string;
      menuItems: string[];
      servingWindow: string;
      active: boolean;
    }) => {
      await apiFetch('/api/meals', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      await refreshData();
      pushToast('success', `${payload.mealType} menu for ${payload.date} saved.`);
    },
    [apiFetch, refreshData, pushToast],
  );

  const toggleMealActive = useCallback(
    async (mealId: string, active: boolean) => {
      await apiFetch(`/api/meals/${encodeURIComponent(mealId)}`, {
        method: 'PATCH',
        body: JSON.stringify({ active }),
      });
      await refreshData();
      pushToast('success', active ? 'Meal schedule enabled.' : 'Meal schedule paused.');
    },
    [apiFetch, refreshData, pushToast],
  );

  const createUserAccount = useCallback(
    async (payload: {
      studentId: string;
      name: string;
      role: 'STUDENT' | 'MANAGER';
      password: string;
    }) => {
      await apiFetch('/api/users', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      await refreshData();
      pushToast('success', `Account ${payload.studentId.toUpperCase()} created.`);
    },
    [apiFetch, refreshData, pushToast],
  );

  const updateUserAccount = useCallback(
    async (
      uid: string,
      payload: { role?: 'STUDENT' | 'MANAGER'; accountStatus?: 'ACTIVE' | 'SUSPENDED'; resetPassword?: string },
    ) => {
      await apiFetch(`/api/users/${encodeURIComponent(uid)}`, {
        method: 'PATCH',
        body: JSON.stringify(payload),
      });
      await refreshData();
      pushToast('success', 'Account updated.');
    },
    [apiFetch, refreshData, pushToast],
  );

  const updateSettings = useCallback(
    async (payload: Partial<PlatformSettings>) => {
      await apiFetch('/api/settings', {
        method: 'PATCH',
        body: JSON.stringify(payload),
      });
      await refreshData();
      pushToast('success', 'Platform settings saved.');
    },
    [apiFetch, refreshData, pushToast],
  );

  const changePassword = useCallback(
    async (currentPassword: string, newPassword: string) => {
      await apiFetch('/api/auth/change-password', {
        method: 'POST',
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      pushToast('success', 'Password updated securely.');
    },
    [apiFetch, pushToast],
  );

  const resetDemoData = useCallback(async () => {
    await apiFetch('/api/demo/reset', { method: 'POST' });
    await refreshData();
    pushToast('info', 'Demo data restored to initial sample state.');
  }, [apiFetch, refreshData, pushToast]);

  return (
    <AppContext.Provider
      value={{
        theme,
        toggleTheme,
        setTheme,
        user,
        token,
        isLoading,
        activeSection,
        setActiveSection,
        preselectedMeal,
        openRateMeal,
        meals,
        reviews,
        eligibilityByDate,
        settings,
        notifications,
        markAllNotificationsRead,
        platformStats,
        managedUsers,
        toasts,
        pushToast,
        dismissToast,
        login,
        register,
        logout,
        refreshData,
        refreshEligibility,
        submitReview,
        saveMeal,
        toggleMealActive,
        createUserAccount,
        updateUserAccount,
        updateSettings,
        changePassword,
        resetDemoData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used inside AppProvider');
  }
  return ctx;
}

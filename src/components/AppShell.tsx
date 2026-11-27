import React, { useState } from 'react';
import {
  BarChart3,
  Bell,
  CheckCircle2,
  ClipboardList,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquareText,
  Moon,
  Settings,
  Star,
  Sun,
  UserCog,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { NavSection } from '../context/AppContext';
import type { UserRole } from '../lib/types';
import { MessMeterLogo } from './MessMeterLogo';

interface NavItem {
  id: NavSection;
  label: string;
  shortLabel: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
}

const ROLE_NAV_ITEMS: Record<UserRole, NavItem[]> = {
  STUDENT: [
    { id: 'dashboard', label: 'Dashboard', shortLabel: 'Home', icon: LayoutDashboard },
    { id: 'rate', label: 'Rate Meals', shortLabel: 'Rate', icon: Star },
    { id: 'reviews', label: 'Reviews', shortLabel: 'Reviews', icon: MessageSquareText },
    { id: 'settings', label: 'Settings', shortLabel: 'Settings', icon: Settings },
  ],
  MANAGER: [
    { id: 'dashboard', label: 'Dashboard', shortLabel: 'Home', icon: LayoutDashboard },
    { id: 'reviews', label: 'Reviews', shortLabel: 'Reviews', icon: MessageSquareText },
    { id: 'analytics', label: 'Analytics', shortLabel: 'Stats', icon: BarChart3 },
    { id: 'meals', label: 'Meal Management', shortLabel: 'Meals', icon: UtensilsCrossed },
    { id: 'settings', label: 'Settings', shortLabel: 'Settings', icon: Settings },
  ],
  CREATOR: [
    { id: 'dashboard', label: 'Dashboard', shortLabel: 'Home', icon: LayoutDashboard },
    { id: 'users', label: 'User Management', shortLabel: 'Users', icon: UserCog },
    { id: 'meals', label: 'Meal Management', shortLabel: 'Meals', icon: UtensilsCrossed },
    { id: 'reviews', label: 'Reviews', shortLabel: 'Reviews', icon: MessageSquareText },
    { id: 'analytics', label: 'Analytics', shortLabel: 'Stats', icon: BarChart3 },
    { id: 'settings', label: 'Settings', shortLabel: 'Settings', icon: Settings },
  ],
};

function formatFormattedToday(): string {
  return new Date().toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export const AppShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    user,
    theme,
    toggleTheme,
    activeSection,
    setActiveSection,
    logout,
    notifications,
    markAllNotificationsRead,
    isLoading,
  } = useApp();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  if (!user) return null;

  const navItems = ROLE_NAV_ITEMS[user.role];
  const unreadCount = notifications.filter((n) => !n.read).length;

  const handleNavClick = (id: NavSection) => {
    setActiveSection(id);
    setMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen bg-[#FAFAF7] dark:bg-[#141513] text-[#292A27] dark:text-[#EEEDE8] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 border-r border-[#E8E6DF] dark:border-[#2C2E28] bg-white dark:bg-[#1C1E1A]">
        <div className="px-5 py-5 border-b border-[#E8E6DF] dark:border-[#2C2E28] flex items-center gap-3">
          <MessMeterLogo size="md" />
          <div className="min-w-0">
            <div className="font-display text-base font-bold tracking-tight truncate">
              Mess Meter
            </div>
            <div className="text-[11px] text-[#77776F] dark:text-[#A2A298] truncate">
              {user.role === 'STUDENT'
                ? 'Student Portal'
                : user.role === 'MANAGER'
                  ? 'Manager Portal'
                  : 'Creator Console'}
            </div>
          </div>
        </div>

        <nav aria-label="Primary Navigation" className="flex-1 px-3 py-4 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  active
                    ? 'bg-[#E6E0FA] dark:bg-[#2C2840] text-[#292A27] dark:text-[#F4F2FA]'
                    : 'text-[#5C5D55] dark:text-[#B5B4AA] hover:bg-[#F3F0FC] dark:hover:bg-[#221F31] hover:text-[#292A27] dark:hover:text-[#EEEDE8]'
                }`}
              >
                <Icon
                  size={18}
                  className={
                    active
                      ? 'text-[#657B50] dark:text-[#A7BE8E] shrink-0'
                      : 'text-[#77776F] dark:text-[#A2A298] shrink-0'
                  }
                />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-3 border-t border-[#E8E6DF] dark:border-[#2C2E28] space-y-2">
          <div className="px-3 py-2 rounded-xl bg-[#FAFAF7] dark:bg-[#141513] border border-[#E8E6DF] dark:border-[#2C2E28]">
            <div className="text-xs font-medium truncate">{user.name}</div>
            <div className="text-[11px] font-mono-tabular text-[#77776F] dark:text-[#A2A298]">
              {user.studentId} · Demo Mode
            </div>
          </div>
          <button
            type="button"
            onClick={logout}
            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-[#8C3737] dark:text-[#E59898] hover:bg-[#FDF2F2] dark:hover:bg-[#2D1B1B] transition-colors cursor-pointer"
          >
            <LogOut size={18} />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/45"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-72 max-w-[82vw] bg-white dark:bg-[#1C1E1A] h-full flex flex-col border-r border-[#E8E6DF] dark:border-[#2C2E28]">
            <div className="px-4 py-4 border-b border-[#E8E6DF] dark:border-[#2C2E28] flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <MessMeterLogo size="sm" />
                <span className="font-display font-bold text-base">Mess Meter</span>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close navigation menu"
                className="p-2 rounded-lg text-[#77776F] hover:text-[#292A27] dark:hover:text-[#EEEDE8]"
              >
                <X size={18} />
              </button>
            </div>
            <nav aria-label="Mobile Drawer Navigation" className="flex-1 px-3 py-4 space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = activeSection === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNavClick(item.id)}
                    className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                      active
                        ? 'bg-[#E6E0FA] dark:bg-[#2C2840] text-[#292A27] dark:text-[#F4F2FA]'
                        : 'text-[#5C5D55] dark:text-[#B5B4AA] hover:bg-[#F3F0FC] dark:hover:bg-[#221F31]'
                    }`}
                  >
                    <Icon size={18} />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
            <div className="p-3 border-t border-[#E8E6DF] dark:border-[#2C2E28]">
              <button
                type="button"
                onClick={logout}
                className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-[#8C3737] dark:text-[#E59898] hover:bg-[#FDF2F2] dark:hover:bg-[#2D1B1B]"
              >
                <LogOut size={18} />
                <span>Logout</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Header */}
        <header className="sticky top-0 z-30 h-14 sm:h-16 bg-white/95 dark:bg-[#1C1E1A]/95 backdrop-blur border-b border-[#E8E6DF] dark:border-[#2C2E28] px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 -ml-2 rounded-lg text-[#292A27] dark:text-[#EEEDE8] hover:bg-[#F3F0FC] dark:hover:bg-[#221F31]"
            >
              <Menu size={20} />
            </button>
            <MessMeterLogo size="sm" className="lg:hidden" />
            <div className="min-w-0">
              <div className="text-sm font-semibold truncate">
                Hi, {user.name}
              </div>
              <div className="hidden sm:block text-xs text-[#77776F] dark:text-[#A2A298] truncate">
                {formatFormattedToday()} · Local Demonstration Mode
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {/* Notifications */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setNotifOpen((p) => !p);
                  setProfileOpen(false);
                }}
                aria-label="Notifications"
                aria-expanded={notifOpen}
                className="relative p-2 rounded-xl border border-[#E8E6DF] dark:border-[#2C2E28] bg-[#FAFAF7] dark:bg-[#141513] hover:bg-[#F3F0FC] dark:hover:bg-[#221F31] transition-colors cursor-pointer"
              >
                <Bell size={17} />
                {unreadCount > 0 && (
                  <span className="sr-only">{unreadCount} unread notifications</span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 max-w-[calc(100vw-2rem)] rounded-2xl bg-white dark:bg-[#1C1E1A] border border-[#E8E6DF] dark:border-[#2C2E28] shadow-lg p-4 z-40">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-semibold">Notifications</span>
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={markAllNotificationsRead}
                        className="text-[11px] font-medium text-[#657B50] dark:text-[#A7BE8E] hover:underline"
                      >
                        Mark all read
                      </button>
                    )}
                  </div>
                  <div className="space-y-2.5 max-h-64 overflow-y-auto">
                    {notifications.map((n) => (
                      <div
                        key={n.id}
                        className={`rounded-xl p-3 text-xs border ${
                          n.read
                            ? 'bg-[#FAFAF7] dark:bg-[#141513] border-[#E8E6DF] dark:border-[#2C2E28]'
                            : 'bg-[#F3F0FC] dark:bg-[#221F31] border-[#E6E0FA] dark:border-[#342F4B]'
                        }`}
                      >
                        <div className="font-semibold text-[#292A27] dark:text-[#EEEDE8]">{n.title}</div>
                        <p className="mt-1 text-[#77776F] dark:text-[#A2A298] leading-relaxed">{n.message}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Theme toggle */}
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
              className="p-2 rounded-xl border border-[#E8E6DF] dark:border-[#2C2E28] bg-[#FAFAF7] dark:bg-[#141513] hover:bg-[#F3F0FC] dark:hover:bg-[#221F31] transition-colors cursor-pointer"
            >
              {theme === 'light' ? <Moon size={17} /> : <Sun size={17} />}
            </button>

            {/* Profile menu */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setProfileOpen((p) => !p);
                  setNotifOpen(false);
                }}
                aria-label="Account menu"
                aria-expanded={profileOpen}
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border border-[#E8E6DF] dark:border-[#2C2E28] bg-[#FAFAF7] dark:bg-[#141513] hover:bg-[#F3F0FC] dark:hover:bg-[#221F31] text-xs font-medium transition-colors cursor-pointer"
              >
                <span className="font-mono-tabular text-[#657B50] dark:text-[#A7BE8E]">
                  {user.studentId}
                </span>
                <span className="hidden sm:inline text-[#77776F] dark:text-[#A2A298]">
                  · {user.role}
                </span>
              </button>

              {profileOpen && (
                <div className="absolute right-0 mt-2 w-56 rounded-2xl bg-white dark:bg-[#1C1E1A] border border-[#E8E6DF] dark:border-[#2C2E28] shadow-lg p-2 z-40">
                  <div className="px-3 py-2 border-b border-[#E8E6DF] dark:border-[#2C2E28] mb-1">
                    <div className="text-xs font-semibold">{user.name}</div>
                    <div className="text-[11px] text-[#77776F] dark:text-[#A2A298]">
                      {user.studentId} · {user.role}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveSection('settings');
                      setProfileOpen(false);
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium hover:bg-[#F3F0FC] dark:hover:bg-[#221F31] text-left"
                  >
                    <Settings size={14} />
                    <span>Settings & Security</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(false);
                      logout();
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-[#8C3737] dark:text-[#E59898] hover:bg-[#FDF2F2] dark:hover:bg-[#2D1B1B] text-left"
                  >
                    <LogOut size={14} />
                    <span>Logout</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Main Viewport */}
        <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-20 lg:pb-10">
          {children}
        </main>

        {/* Mobile Bottom Navigation (compact <= 15% viewport height) */}
        <nav
          aria-label="Mobile Quick Navigation"
          className="lg:hidden fixed bottom-0 inset-x-0 z-30 h-14 bg-white/95 dark:bg-[#1C1E1A]/95 backdrop-blur border-t border-[#E8E6DF] dark:border-[#2C2E28] flex items-center justify-around px-2"
        >
          {navItems.slice(0, 4).map((item) => {
            const Icon = item.icon;
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`flex flex-col items-center justify-center gap-0.5 px-2 py-1 rounded-lg text-[11px] font-medium min-w-[56px] ${
                  active
                    ? 'text-[#657B50] dark:text-[#A7BE8E]'
                    : 'text-[#77776F] dark:text-[#A2A298]'
                }`}
              >
                <Icon size={18} />
                <span className="truncate max-w-[72px]">{item.shortLabel}</span>
              </button>
            );
          })}
          {user.role === 'CREATOR' && (
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="flex flex-col items-center justify-center gap-0.5 px-2 py-1 rounded-lg text-[11px] font-medium text-[#77776F] dark:text-[#A2A298]"
            >
              <ClipboardList size={18} />
              <span>More</span>
            </button>
          )}
        </nav>
      </div>

      {/* Loading Screen Overlay with original logo */}
      {isLoading && (
        <div
          role="status"
          aria-live="polite"
          className="fixed inset-0 z-50 bg-[#FAFAF7]/90 dark:bg-[#141513]/90 backdrop-blur-sm flex flex-col items-center justify-center gap-4"
        >
          <MessMeterLogo size="lg" />
          <div className="text-sm font-medium text-[#292A27] dark:text-[#EEEDE8]">
            Loading Mess Meter...
          </div>
        </div>
      )}
    </div>
  );
};

export const ToastContainer: React.FC = () => {
  const { toasts, dismissToast } = useApp();
  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed bottom-18 lg:bottom-6 right-4 sm:right-6 z-50 flex flex-col gap-2 max-w-sm w-[calc(100vw-2rem)]"
    >
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`flex items-start justify-between gap-3 rounded-xl px-4 py-3 text-xs font-medium shadow-md border ${
            t.type === 'error'
              ? 'bg-[#FDF2F2] dark:bg-[#331B1B] border-[#F4C7C7] dark:border-[#5C2B2B] text-[#9B2C2C] dark:text-[#F5B5B5]'
              : t.type === 'success'
                ? 'bg-[#F1F6EC] dark:bg-[#1E2719] border-[#CFE0BC] dark:border-[#394A29] text-[#3D522B] dark:text-[#C8DFB0]'
                : 'bg-[#F3F0FC] dark:bg-[#221F31] border-[#E6E0FA] dark:border-[#342F4B] text-[#292A27] dark:text-[#EEEDE8]'
          }`}
        >
          <div className="flex items-start gap-2">
            <CheckCircle2 size={15} className="shrink-0 mt-0.5" />
            <span>{t.text}</span>
          </div>
          <button
            type="button"
            onClick={() => dismissToast(t.id)}
            aria-label="Dismiss notification"
            className="opacity-70 hover:opacity-100"
          >
            <X size={14} />
          </button>
        </div>
      ))}
    </div>
  );
};

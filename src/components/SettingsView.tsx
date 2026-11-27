import React, { useState } from 'react';
import {
  KeyRound,
  Moon,
  RotateCcw,
  Sliders,
  Sun,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { RatingCategoryKey } from '../lib/types';
import { DEFAULT_RATING_CATEGORIES } from '../lib/types';

export const SettingsView: React.FC = () => {
  const {
    user,
    theme,
    setTheme,
    settings,
    updateSettings,
    changePassword,
    resetDemoData,
    pushToast,
  } = useApp();

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [savingPw, setSavingPw] = useState(false);

  const [messName, setMessName] = useState(settings?.messName ?? 'Mess Meter Hostel Dining');
  const [allowText, setAllowText] = useState(settings?.allowAnonymousTextReviews ?? true);
  const [rateLimit, setRateLimit] = useState(settings?.rateLimitPerHour ?? 12);
  const [enabledCategories, setEnabledCategories] = useState<Record<RatingCategoryKey, boolean>>(
    settings?.enabledCategories ?? {
      foodTaste: true,
      foodQuality: true,
      hygiene: true,
      foodTemperature: true,
      portionSize: true,
      overallExperience: true,
    },
  );
  const [savingPlatform, setSavingPlatform] = useState(false);

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPassword || newPassword.length < 8) {
      pushToast('error', 'New password must be at least 8 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      pushToast('error', 'New password and confirmation do not match.');
      return;
    }
    setSavingPw(true);
    try {
      await changePassword(currentPassword, newPassword);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      pushToast('error', err instanceof Error ? err.message : 'Unable to update password.');
    } finally {
      setSavingPw(false);
    }
  };

  const handleSavePlatformSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingPlatform(true);
    try {
      await updateSettings({
        messName: messName.trim(),
        allowAnonymousTextReviews: allowText,
        rateLimitPerHour: rateLimit,
        enabledCategories,
      });
    } catch (err) {
      pushToast('error', err instanceof Error ? err.message : 'Unable to save settings.');
    } finally {
      setSavingPlatform(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
          Settings & Privacy
        </h1>
        <p className="mt-1 text-sm text-[#77776F] dark:text-[#A2A298]">
          Manage your appearance preferences, password security, and platform configuration.
        </p>
      </div>

      {/* Theme Appearance */}
      <section className="rounded-2xl bg-white dark:bg-[#1C1E1A] border border-[#E8E6DF] dark:border-[#2C2E28] p-6 space-y-4">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-lg font-semibold">Theme Appearance</h2>
            <p className="text-xs text-[#77776F] dark:text-[#A2A298]">
              Your selected theme is saved automatically across sessions. The official Mess Meter logo remains unaltered in both modes.
            </p>
          </div>
          <div className="inline-flex items-center gap-1.5 p-1 rounded-xl bg-[#FAFAF7] dark:bg-[#141513] border border-[#E8E6DF] dark:border-[#2C2E28]">
            <button
              type="button"
              onClick={() => setTheme('light')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${
                theme === 'light'
                  ? 'bg-[#E6E0FA] text-[#292A27]'
                  : 'text-[#77776F] dark:text-[#A2A298]'
              }`}
            >
              <Sun size={14} />
              <span>Light</span>
            </button>
            <button
              type="button"
              onClick={() => setTheme('dark')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${
                theme === 'dark'
                  ? 'bg-[#2C2840] text-[#F4F2FA]'
                  : 'text-[#77776F] dark:text-[#A2A298]'
              }`}
            >
              <Moon size={14} />
              <span>Dark</span>
            </button>
          </div>
        </div>
      </section>

      {/* Change Password */}
      <section className="rounded-2xl bg-white dark:bg-[#1C1E1A] border border-[#E8E6DF] dark:border-[#2C2E28] p-6 space-y-4">
        <div className="flex items-center gap-2">
          <KeyRound size={18} className="text-[#657B50] dark:text-[#A7BE8E]" />
          <h2 className="font-display text-lg font-semibold">Account Security</h2>
        </div>
        <p className="text-xs text-[#77776F] dark:text-[#A2A298]">
          Signed in as <strong className="text-[#292A27] dark:text-[#EEEDE8]">{user?.name}</strong> ({user?.studentId} · {user?.role}). Replace demo passwords before using in a live hostel deployment.
        </p>

        <form onSubmit={handlePasswordSubmit} className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input
            type="password"
            aria-label="Current password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            placeholder="Current password"
            className="rounded-xl border border-[#E8E6DF] dark:border-[#2C2E28] bg-[#FAFAF7] dark:bg-[#141513] px-3.5 py-2 text-sm"
          />
          <input
            type="password"
            aria-label="New password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="New password (min 8 chars)"
            className="rounded-xl border border-[#E8E6DF] dark:border-[#2C2E28] bg-[#FAFAF7] dark:bg-[#141513] px-3.5 py-2 text-sm"
          />
          <input
            type="password"
            aria-label="Confirm new password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Confirm new password"
            className="rounded-xl border border-[#E8E6DF] dark:border-[#2C2E28] bg-[#FAFAF7] dark:bg-[#141513] px-3.5 py-2 text-sm"
          />
          <div className="sm:col-span-3 flex justify-end">
            <button
              type="submit"
              disabled={savingPw}
              className="px-4 py-2 rounded-xl bg-[#657B50] text-white dark:bg-[#8FA677] dark:text-[#141513] text-xs font-semibold cursor-pointer disabled:opacity-60"
            >
              {savingPw ? 'Updating...' : 'Update Password'}
            </button>
          </div>
        </form>
      </section>

      {/* Creator-only Platform & Rating Category Settings */}
      {user?.role === 'CREATOR' && (
        <section className="rounded-2xl bg-white dark:bg-[#1C1E1A] border border-[#E8E6DF] dark:border-[#2C2E28] p-6 space-y-5">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <Sliders size={18} className="text-[#657B50] dark:text-[#A7BE8E]" />
              <h2 className="font-display text-lg font-semibold">Platform & Rating Categories</h2>
            </div>
            <button
              type="button"
              onClick={resetDemoData}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#E8E6DF] dark:border-[#2C2E28] text-xs font-medium hover:bg-[#F3F0FC] dark:hover:bg-[#221F31] cursor-pointer"
            >
              <RotateCcw size={13} />
              <span>Reset Demo Data</span>
            </button>
          </div>

          <form onSubmit={handleSavePlatformSettings} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="settings-mess-name" className="block text-xs font-medium mb-1">
                  Mess / Dining Hall Name
                </label>
                <input
                  id="settings-mess-name"
                  type="text"
                  value={messName}
                  onChange={(e) => setMessName(e.target.value)}
                  className="w-full rounded-xl border border-[#E8E6DF] dark:border-[#2C2E28] bg-[#FAFAF7] dark:bg-[#141513] px-3.5 py-2 text-sm"
                />
              </div>

              <div>
                <label htmlFor="settings-rate-limit" className="block text-xs font-medium mb-1">
                  Hourly Submission Limit per Student
                </label>
                <input
                  id="settings-rate-limit"
                  type="number"
                  min={1}
                  max={60}
                  value={rateLimit}
                  onChange={(e) => setRateLimit(Number(e.target.value))}
                  className="w-full rounded-xl border border-[#E8E6DF] dark:border-[#2C2E28] bg-[#FAFAF7] dark:bg-[#141513] px-3.5 py-2 text-sm font-mono-tabular"
                />
              </div>
            </div>

            <label className="flex items-center gap-2.5 text-xs font-medium cursor-pointer">
              <input
                type="checkbox"
                checked={allowText}
                onChange={(e) => setAllowText(e.target.checked)}
                className="rounded accent-[#657B50]"
              />
              <span>Allow optional written text comments alongside star ratings</span>
            </label>

            <div>
              <div className="text-xs font-semibold mb-2">Active Rating Categories</div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {DEFAULT_RATING_CATEGORIES.map((cat) => (
                  <label
                    key={cat.key}
                    className="flex items-center justify-between rounded-xl border border-[#E8E6DF] dark:border-[#2C2E28] bg-[#FAFAF7] dark:bg-[#141513] px-3.5 py-2.5 text-xs cursor-pointer"
                  >
                    <span>{cat.label}</span>
                    <input
                      type="checkbox"
                      checked={enabledCategories[cat.key]}
                      disabled={cat.key === 'overallExperience'}
                      onChange={(e) =>
                        setEnabledCategories((prev) => ({
                          ...prev,
                          [cat.key]: e.target.checked,
                        }))
                      }
                      className="accent-[#657B50]"
                    />
                  </label>
                ))}
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={savingPlatform}
                className="px-4 py-2 rounded-xl bg-[#657B50] text-white dark:bg-[#8FA677] dark:text-[#141513] text-xs font-semibold cursor-pointer disabled:opacity-60"
              >
                {savingPlatform ? 'Saving...' : 'Save Platform Settings'}
              </button>
            </div>
          </form>
        </section>
      )}
    </div>
  );
};

import React, { useState } from 'react';
import { Calendar, Plus, Save } from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { MealType } from '../lib/types';
import { MEAL_TYPES } from '../lib/types';

function getTodayDateString(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export const MealManagementView: React.FC = () => {
  const { meals, settings, saveMeal, toggleMealActive, pushToast } = useApp();

  const [mealType, setMealType] = useState<MealType>('Breakfast');
  const [date, setDate] = useState<string>(getTodayDateString());
  const [itemsText, setItemsText] = useState('Poha, Bread, Milk, Tea');
  const [servingWindow, setServingWindow] = useState(
    settings?.mealWindows?.Breakfast ?? '07:30 AM – 09:30 AM',
  );
  const [saving, setSaving] = useState(false);

  const handleLoadMealIntoForm = (m: (typeof meals)[number]) => {
    setMealType(m.mealType);
    setDate(m.date);
    setItemsText(m.menuItems.join(', '));
    setServingWindow(m.servingWindow);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsedItems = itemsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    if (parsedItems.length === 0) {
      pushToast('error', 'Enter at least one comma-separated menu item.');
      return;
    }

    setSaving(true);
    try {
      await saveMeal({
        mealType,
        date,
        menuItems: parsedItems,
        servingWindow: servingWindow.trim(),
        active: true,
      });
    } catch (err) {
      pushToast('error', err instanceof Error ? err.message : 'Unable to save meal menu.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
          Meal & Menu Management
        </h1>
        <p className="mt-1 text-sm text-[#77776F] dark:text-[#A2A298]">
          Publish daily Breakfast, Lunch, and Dinner menus and control serving schedules.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Editor Form */}
        <section className="lg:col-span-5 rounded-2xl bg-white dark:bg-[#1C1E1A] border border-[#E8E6DF] dark:border-[#2C2E28] p-6">
          <div className="flex items-center gap-2 mb-4">
            <Plus size={18} className="text-[#657B50] dark:text-[#A7BE8E]" />
            <h2 className="font-display text-lg font-semibold">Publish or Update Menu</h2>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="meal-mgmt-type" className="block text-xs font-medium mb-1.5">
                Meal Type
              </label>
              <select
                id="meal-mgmt-type"
                value={mealType}
                onChange={(e) => {
                  const nextType = e.target.value as MealType;
                  setMealType(nextType);
                  if (settings?.mealWindows?.[nextType]) {
                    setServingWindow(settings.mealWindows[nextType]);
                  }
                }}
                className="w-full rounded-xl border border-[#E8E6DF] dark:border-[#2C2E28] bg-[#FAFAF7] dark:bg-[#141513] px-3.5 py-2 text-sm"
              >
                {MEAL_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="meal-mgmt-date" className="block text-xs font-medium mb-1.5">
                Date
              </label>
              <input
                id="meal-mgmt-date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full rounded-xl border border-[#E8E6DF] dark:border-[#2C2E28] bg-[#FAFAF7] dark:bg-[#141513] px-3.5 py-2 text-sm font-mono-tabular"
              />
            </div>

            <div>
              <label htmlFor="meal-mgmt-window" className="block text-xs font-medium mb-1.5">
                Serving Window
              </label>
              <input
                id="meal-mgmt-window"
                type="text"
                value={servingWindow}
                onChange={(e) => setServingWindow(e.target.value)}
                placeholder="e.g. 12:30 PM – 02:30 PM"
                className="w-full rounded-xl border border-[#E8E6DF] dark:border-[#2C2E28] bg-[#FAFAF7] dark:bg-[#141513] px-3.5 py-2 text-sm"
              />
            </div>

            <div>
              <label htmlFor="meal-mgmt-items" className="block text-xs font-medium mb-1.5">
                Menu Items (comma-separated)
              </label>
              <textarea
                id="meal-mgmt-items"
                rows={3}
                value={itemsText}
                onChange={(e) => setItemsText(e.target.value)}
                placeholder="Dal, Rice, Roti, Seasonal vegetables, Salad"
                className="w-full rounded-xl border border-[#E8E6DF] dark:border-[#2C2E28] bg-[#FAFAF7] dark:bg-[#141513] px-3.5 py-2.5 text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={saving}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#657B50] hover:bg-[#566943] dark:bg-[#8FA677] dark:hover:bg-[#7D9466] text-white dark:text-[#141513] text-xs font-semibold cursor-pointer disabled:opacity-60"
            >
              <Save size={15} />
              <span>{saving ? 'Saving...' : 'Save Menu'}</span>
            </button>
          </form>
        </section>

        {/* Scheduled Meals List */}
        <section className="lg:col-span-7 rounded-2xl bg-white dark:bg-[#1C1E1A] border border-[#E8E6DF] dark:border-[#2C2E28] p-6">
          <div className="flex items-center gap-2 mb-4">
            <Calendar size={18} className="text-[#657B50] dark:text-[#A7BE8E]" />
            <h2 className="font-display text-lg font-semibold">Scheduled Menus</h2>
          </div>

          <div className="divide-y divide-[#E8E6DF] dark:divide-[#2C2E28]">
            {meals.map((meal) => (
              <div
                key={meal.mealId}
                className="py-4 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="font-semibold text-[#657B50] dark:text-[#A7BE8E]">
                      {meal.mealType}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-tabular">{meal.date}</span>
                    <span aria-hidden="true">·</span>
                    <span className="text-[#77776F] dark:text-[#A2A298]">
                      {meal.servingWindow}
                    </span>
                  </div>
                  <div className="text-sm text-[#292A27] dark:text-[#EEEDE8]">
                    {meal.menuItems.join(', ')}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleLoadMealIntoForm(meal)}
                    className="px-3 py-1.5 rounded-xl bg-[#FAFAF7] dark:bg-[#141513] border border-[#E8E6DF] dark:border-[#2C2E28] text-xs font-medium hover:bg-[#F3F0FC] dark:hover:bg-[#221F31] cursor-pointer"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleMealActive(meal.mealId, !meal.active)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-medium cursor-pointer ${
                      meal.active
                        ? 'bg-[#F1F6EC] dark:bg-[#1E2719] text-[#3D522B] dark:text-[#B9D19E]'
                        : 'bg-[#FDF2F2] dark:bg-[#331B1B] text-[#9B2C2C] dark:text-[#F5B5B5]'
                    }`}
                  >
                    {meal.active ? 'Active' : 'Paused'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};

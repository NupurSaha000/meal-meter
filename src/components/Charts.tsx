import React, { useState } from 'react';
import type { CategoryRatings, MealType } from '../lib/types';
import type { TrendPoint } from '../lib/analytics';

interface TrendChartProps {
  data: TrendPoint[];
  height?: number;
  title?: string;
}

export const TrendChart: React.FC<TrendChartProps> = ({ data, height = 220 }) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  if (data.length === 0) {
    return (
      <div className="h-[200px] flex items-center justify-center text-sm text-[#77776F] dark:text-[#A2A298]">
        No rating history in this range yet.
      </div>
    );
  }

  const width = 640;
  const padLeft = 36;
  const padRight = 18;
  const padTop = 18;
  const padBottom = 32;
  const innerW = width - padLeft - padRight;
  const innerH = height - padTop - padBottom;

  const points = data.map((d, i) => {
    const x =
      data.length === 1
        ? padLeft + innerW / 2
        : padLeft + (i / (data.length - 1)) * innerW;
    const clamped = Math.max(1, Math.min(5, d.average || 1));
    const y = padTop + ((5 - clamped) / 4) * innerH;
    return { x, y, ...d };
  });

  const linePath = points
    .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(' ');

  const areaPath =
    points.length > 0
      ? `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${(padTop + innerH).toFixed(1)} L ${points[0].x.toFixed(1)} ${(padTop + innerH).toFixed(1)} Z`
      : '';

  const hovered = hoveredIdx !== null ? points[hoveredIdx] : null;

  return (
    <div className="relative w-full">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-auto overflow-visible"
        role="img"
        aria-label="Meal rating trend chart"
      >
        <defs>
          <linearGradient id="mmTrendArea" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#9BAE83" stopOpacity="0.32" />
            <stop offset="100%" stopColor="#E6E0FA" stopOpacity="0.04" />
          </linearGradient>
        </defs>

        {[1, 2, 3, 4, 5].map((tick) => {
          const y = padTop + ((5 - tick) / 4) * innerH;
          return (
            <g key={tick}>
              <line
                x1={padLeft}
                y1={y}
                x2={width - padRight}
                y2={y}
                stroke="currentColor"
                className="text-[#E8E6DF] dark:text-[#2C2E28]"
                strokeDasharray={tick === 1 ? undefined : '3 3'}
                strokeWidth="1"
              />
              <text
                x={padLeft - 8}
                y={y + 4}
                textAnchor="end"
                className="fill-[#77776F] dark:fill-[#A2A298] text-[11px] font-mono-tabular"
              >
                {tick}.0
              </text>
            </g>
          );
        })}

        {points.length > 1 && <path d={areaPath} fill="url(#mmTrendArea)" />}

        {points.length > 1 && (
          <path
            d={linePath}
            fill="none"
            stroke="#657B50"
            className="dark:stroke-[#A7BE8E]"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}

        {points.map((p, idx) => {
          const isActive = hoveredIdx === idx;
          return (
            <g key={p.dateKey}>
              <text
                x={p.x}
                y={height - 8}
                textAnchor="middle"
                className="fill-[#77776F] dark:fill-[#A2A298] text-[11px] font-mono-tabular"
              >
                {p.label}
              </text>
              <circle
                cx={p.x}
                cy={p.y}
                r={isActive ? 6 : 4.5}
                className="fill-[#FFFFFF] dark:fill-[#1C1E1A] stroke-[#657B50] dark:stroke-[#A7BE8E] transition-all duration-150 cursor-pointer"
                strokeWidth={isActive ? 3 : 2.25}
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
              />
              <circle
                cx={p.x}
                cy={p.y}
                r={14}
                fill="transparent"
                className="cursor-pointer"
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
              />
            </g>
          );
        })}
      </svg>

      {hovered && (
        <div
          className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-lg bg-[#F3F0FC] dark:bg-[#221F31] px-3 py-2 text-xs text-[#292A27] dark:text-[#EEEDE8] border border-[#E6E0FA] dark:border-[#342F4B]"
          aria-live="polite"
        >
          <span className="font-medium">{hovered.dateKey}</span>
          <span className="tabular-nums">
            Average: <strong>{hovered.average.toFixed(1)}</strong> / 5 · {hovered.count} {hovered.count === 1 ? 'review' : 'reviews'}
          </span>
        </div>
      )}
    </div>
  );
};

interface MealComparisonProps {
  averages: Record<MealType, { average: number; count: number }>;
}

export const MealComparisonChart: React.FC<MealComparisonProps> = ({ averages }) => {
  const meals: MealType[] = ['Breakfast', 'Lunch', 'Dinner'];
  const barColors: Record<MealType, string> = {
    Breakfast: 'bg-[#9BAE83] dark:bg-[#8FA677]',
    Lunch: 'bg-[#657B50] dark:bg-[#A7BE8E]',
    Dinner: 'bg-[#B5A9E6] dark:bg-[#7D6EC2]',
  };

  return (
    <div className="space-y-4">
      {meals.map((meal) => {
        const item = averages[meal];
        const pct = Math.min(100, Math.max(0, (item.average / 5) * 100));
        return (
          <div key={meal} className="space-y-1.5">
            <div className="flex items-center justify-between text-sm">
              <span className="font-medium text-[#292A27] dark:text-[#EEEDE8]">{meal}</span>
              <span className="text-xs text-[#77776F] dark:text-[#A2A298] tabular-nums">
                {item.average > 0 ? `${item.average.toFixed(1)} / 5` : 'No ratings'} · {item.count} {item.count === 1 ? 'review' : 'reviews'}
              </span>
            </div>
            <div className="h-3 w-full rounded-full bg-[#F3F0FC] dark:bg-[#221F31] overflow-hidden">
              <div
                className={`h-full rounded-full transition-opacity duration-150 ${barColors[meal]}`}
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
};

interface QualityDistributionProps {
  distribution: Array<{ stars: 5 | 4 | 3 | 2 | 1; count: number; percentage: number }>;
}

export const QualityDistributionChart: React.FC<QualityDistributionProps> = ({ distribution }) => {
  return (
    <div className="space-y-3">
      {distribution.map((row) => (
        <div key={row.stars} className="flex items-center gap-3 text-xs">
          <span className="w-12 font-medium tabular-nums text-[#292A27] dark:text-[#EEEDE8]">
            {row.stars} star
          </span>
          <div className="flex-1 h-2.5 rounded-full bg-[#F3F0FC] dark:bg-[#221F31] overflow-hidden">
            <div
              className="h-full rounded-full bg-[#657B50] dark:bg-[#A7BE8E] transition-opacity duration-150"
              style={{ width: `${row.percentage}%` }}
            />
          </div>
          <span className="w-16 text-right tabular-nums text-[#77776F] dark:text-[#A2A298]">
            {row.count} ({row.percentage}%)
          </span>
        </div>
      ))}
    </div>
  );
};

interface CategoryBreakdownProps {
  categories: CategoryRatings;
}

const CATEGORY_LABELS: Array<{ key: keyof CategoryRatings; label: string }> = [
  { key: 'foodTaste', label: 'Food Taste' },
  { key: 'foodQuality', label: 'Food Quality' },
  { key: 'hygiene', label: 'Hygiene' },
  { key: 'foodTemperature', label: 'Food Temperature' },
  { key: 'portionSize', label: 'Portion Size' },
  { key: 'overallExperience', label: 'Overall Experience' },
];

export const CategoryBreakdownChart: React.FC<CategoryBreakdownProps> = ({ categories }) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      {CATEGORY_LABELS.map(({ key, label }) => {
        const val = categories[key];
        const pct = Math.min(100, Math.max(0, (val / 5) * 100));
        return (
          <div key={key} className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-[#292A27] dark:text-[#EEEDE8]">{label}</span>
              <span className="tabular-nums font-medium text-[#657B50] dark:text-[#A7BE8E]">
                {val > 0 ? val.toFixed(1) : '—'}
              </span>
            </div>
            <div className="h-2 rounded-full bg-[#F3F0FC] dark:bg-[#221F31] overflow-hidden">
              <div
                className="h-full rounded-full bg-[#9BAE83] dark:bg-[#8FA677] transition-opacity duration-150"
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
};

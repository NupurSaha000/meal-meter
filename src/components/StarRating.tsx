import React from 'react';
import { Star } from 'lucide-react';

interface StarDisplayProps {
  rating: number;
  size?: number;
  showValue?: boolean;
}

export const StarDisplay: React.FC<StarDisplayProps> = ({
  rating,
  size = 15,
  showValue = false,
}) => {
  const rounded = Math.round(rating);
  return (
    <div className="inline-flex items-center gap-1.5" aria-label={`${rating.toFixed(1)} out of 5 stars`}>
      <div className="inline-flex items-center gap-0.5">
        {[1, 2, 3, 4, 5].map((star) => {
          const filled = star <= rounded;
          return (
            <Star
              key={star}
              size={size}
              className={
                filled
                  ? 'fill-[#657B50] text-[#657B50] dark:fill-[#A7BE8E] dark:text-[#A7BE8E]'
                  : 'fill-transparent text-[#C9C6BE] dark:text-[#44473F]'
              }
              aria-hidden="true"
            />
          );
        })}
      </div>
      {showValue && (
        <span className="text-xs font-medium tabular-nums text-[#292A27] dark:text-[#EEEDE8]">
          {rating.toFixed(1)}
        </span>
      )}
    </div>
  );
};

interface InteractiveStarRatingProps {
  label: string;
  value: number;
  onChange: (value: number) => void;
  id?: string;
}

export const InteractiveStarRating: React.FC<InteractiveStarRatingProps> = ({
  label,
  value,
  onChange,
  id,
}) => {
  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
      e.preventDefault();
      onChange(Math.min(5, (value || 0) + 1));
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
      e.preventDefault();
      onChange(Math.max(1, (value || 2) - 1));
    }
  };

  return (
    <div
      id={id}
      role="radiogroup"
      aria-label={label}
      onKeyDown={handleKeyDown}
      className="inline-flex items-center gap-1"
    >
      {[1, 2, 3, 4, 5].map((star) => {
        const active = star <= value;
        return (
          <button
            key={star}
            type="button"
            role="radio"
            aria-checked={value === star}
            aria-label={`${label}: ${star} ${star === 1 ? 'star' : 'stars'}`}
            onClick={() => onChange(star)}
            className={`p-1.5 rounded-lg transition-transform duration-150 hover:scale-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#657B50] ${
              active
                ? 'text-[#657B50] dark:text-[#A7BE8E]'
                : 'text-[#C9C6BE] hover:text-[#9BAE83] dark:text-[#4A4D44]'
            }`}
          >
            <Star
              size={22}
              className={active ? 'fill-current' : 'fill-transparent'}
              aria-hidden="true"
            />
          </button>
        );
      })}
      <span className="ml-2 text-xs font-medium tabular-nums text-[#77776F] dark:text-[#A2A298] min-w-[2.5rem]">
        {value > 0 ? `${value}.0 / 5` : 'Select'}
      </span>
    </div>
  );
};

import React from 'react';

interface MessMeterLogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

const SIZE_CLASSES: Record<NonNullable<MessMeterLogoProps['size']>, string> = {
  sm: 'h-9 w-9',
  md: 'h-12 w-12',
  lg: 'h-20 w-20',
  xl: 'h-28 w-28',
};

/**
 * Displays the exact original uploaded Mess Meter logo untouched:
 * - object-fit: contain
 * - no CSS filters, recoloring, shadows, cropping, or distortion
 */
export const MessMeterLogo: React.FC<MessMeterLogoProps> = ({
  className = '',
  size = 'md',
}) => {
  return (
    <img
      src="/assets/aistudio/image_f15db170.png"
      alt="Mess Meter official logo"
      referrerPolicy="no-referrer"
      className={`${SIZE_CLASSES[size]} object-contain shrink-0 select-none ${className}`}
      style={{ filter: 'none', boxShadow: 'none' }}
    />
  );
};

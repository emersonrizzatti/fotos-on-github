import React from 'react';
import { cn } from './Button';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  glass?: boolean;
}

export const Card = ({ className, glass = true, ...props }: CardProps) => {
  return (
    <div
      className={cn(
        glass ? 'glass-card' : 'bg-neutral-bg2 rounded-xl border border-white/10',
        'p-6 relative overflow-hidden transition-all hover:bg-white/[0.07]',
        className
      )}
      {...props}
    />
  );
};

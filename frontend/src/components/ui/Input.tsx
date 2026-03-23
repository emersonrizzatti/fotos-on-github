import React from 'react';
import { cn } from './Button';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, error, ...props }, ref) => {
    return (
      <div className="flex flex-col space-y-2 w-full">
        {label && (
          <label className="text-sm font-medium text-text-secondary ml-1">
            {label}
          </label>
        )}
        <input
          ref={ref}
          className={cn(
            'glass-input flex h-11 w-full rounded-md px-4 py-2 text-sm text-white transition-all focus:outline-none focus:ring-2 focus:ring-brand focus:ring-offset-2 focus:ring-offset-neutral-bg1 disabled:opacity-50 disabled:cursor-not-allowed',
            error ? 'border-status-error focus:ring-status-error' : '',
            className
          )}
          {...props}
        />
        {error && (
          <p className="text-xs text-status-error ml-1 font-medium animate-in">
            {error}
          </p>
        )}
      </div>
    );
  }
);

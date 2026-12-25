import React from 'react';
import { Loader2 } from 'lucide-react';

interface LoadingSpinnerProps {
  message?: string;
  size?: 'sm' | 'md' | 'lg';
}

const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({
  message = 'Loading...',
  size = 'md',
}) => {
  const sizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-8 h-8',
    lg: 'w-12 h-12',
  };

  return (
    <div
      role="status"
      aria-live="polite"
      className="flex flex-col items-center justify-center p-8"
    >
      <Loader2
        data-testid="loading-spinner-icon"
        className={`${sizeClasses[size]} text-[var(--accent)] animate-spin`}
        strokeWidth={1.5}
      />
      <p className="mt-3 text-[var(--text-secondary)] text-sm">{message}</p>
    </div>
  );
};

export default LoadingSpinner;

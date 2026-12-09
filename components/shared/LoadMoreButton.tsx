import React from 'react';

interface LoadMoreButtonProps {
  onClick: () => void;
  loading: boolean;
  disabled?: boolean;
  label?: string;
  loadingLabel?: string;
  className?: string;
  spinnerColor?: string;
}

export default function LoadMoreButton({
  onClick,
  loading,
  disabled,
  label = 'Load More',
  loadingLabel = 'Loading...',
  className = 'w-full px-6 py-2.5 bg-white border border-primary/10 rounded-lg text-primary hover:text-white transition-colors font-medium cursor-pointer flex items-center justify-center space-x-2 disabled:opacity-50 hover:bg-secondary',
  spinnerColor = 'border-primary',
}: LoadMoreButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled || loading}
      className={className}
    >
      {loading ? (
        <>
          <div className={`animate-spin rounded-full h-4 w-4 border-b-2 ${spinnerColor}`}></div>
          <span>{loadingLabel}</span>
        </>
      ) : (
        <span>{label}</span>
      )}
    </button>
  );
}

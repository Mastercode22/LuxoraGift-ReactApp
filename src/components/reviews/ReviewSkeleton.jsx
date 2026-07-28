import React from 'react';

export default function ReviewSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      {/* Summary Skeleton */}
      <div className="p-8 rounded-[32px] bg-black/5 dark:bg-black/40 border border-line dark:border-white/10 grid grid-cols-1 md:grid-cols-12 gap-8">
        <div className="md:col-span-4 flex flex-col items-center justify-center space-y-3">
          <div className="h-14 w-24 bg-white/10 rounded-2xl" />
          <div className="h-4 w-32 bg-white/10 rounded-full" />
          <div className="h-3 w-40 bg-white/5 rounded-full" />
        </div>
        <div className="md:col-span-8 space-y-2">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-4 bg-white/10 rounded-xl w-full" />
          ))}
        </div>
      </div>

      {/* Review Card Skeletons */}
      {Array.from({ length: 3 }).map((_, i) => (
        <div
          key={i}
          className="p-6 rounded-[28px] bg-black/5 dark:bg-black/40 border border-line dark:border-white/10 space-y-4"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-white/10 shrink-0" />
            <div className="space-y-1.5 flex-1">
              <div className="h-3 bg-white/10 rounded w-1/4" />
              <div className="h-2 bg-white/5 rounded w-1/6" />
            </div>
          </div>
          <div className="h-4 bg-white/10 rounded w-1/3" />
          <div className="h-3 bg-white/5 rounded w-full" />
          <div className="h-3 bg-white/5 rounded w-4/5" />
        </div>
      ))}
    </div>
  );
}

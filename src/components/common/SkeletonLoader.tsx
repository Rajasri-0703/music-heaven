import React from 'react';

export const CardSkeleton: React.FC = () => {
  return (
    <div className="p-3 rounded-2xl bg-zinc-900/40 border border-white/5 animate-pulse">
      <div className="aspect-square w-full rounded-xl bg-zinc-800/80 mb-3" />
      <div className="h-4 bg-zinc-800/80 rounded w-3/4 mb-2" />
      <div className="h-3 bg-zinc-800/50 rounded w-1/2" />
    </div>
  );
};

export const RowSkeleton: React.FC = () => {
  return (
    <div className="flex items-center justify-between p-3 rounded-xl bg-zinc-900/30 border border-white/5 animate-pulse">
      <div className="flex items-center gap-3 flex-1">
        <div className="w-5 h-4 bg-zinc-800 rounded" />
        <div className="w-10 h-10 rounded-lg bg-zinc-800" />
        <div className="space-y-1.5 flex-1">
          <div className="h-3.5 bg-zinc-800 rounded w-48" />
          <div className="h-3 bg-zinc-800/60 rounded w-28" />
        </div>
      </div>
      <div className="w-12 h-3 bg-zinc-800 rounded" />
    </div>
  );
};

export const GridSkeleton: React.FC<{ count?: number }> = ({ count = 6 }) => {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
      {Array.from({ length: count }).map((_, i) => (
        <CardSkeleton key={i} />
      ))}
    </div>
  );
};

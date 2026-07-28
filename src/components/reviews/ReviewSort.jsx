import React from 'react';
import { ArrowUpDown } from 'lucide-react';

const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest First' },
  { value: 'oldest', label: 'Oldest First' },
  { value: 'highest', label: 'Highest Rating' },
  { value: 'lowest', label: 'Lowest Rating' },
  { value: 'helpful', label: 'Most Helpful' },
];

export default function ReviewSort({ value = 'newest', onChange }) {
  return (
    <div className="flex items-center gap-2">
      <ArrowUpDown size={14} className="text-ink/40 dark:text-white/40" />
      <span className="text-xs font-bold text-ink/50 dark:text-white/40 uppercase tracking-wider hidden sm:inline">
        Sort:
      </span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="px-3.5 py-1.5 rounded-xl bg-black/5 dark:bg-black/40 border border-line dark:border-white/10 text-xs font-bold text-ink dark:text-white outline-none focus:border-[#6C4DFF] cursor-pointer"
      >
        {SORT_OPTIONS.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  );
}

import React from 'react';
import { ShieldCheck } from 'lucide-react';

export default function VerifiedPurchaseBadge({ className = '' }) {
  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 ${className}`}
      title="Verified Customer - Purchased this product directly from LuxoraGift"
    >
      <ShieldCheck size={12} className="shrink-0" />
      Verified Purchase
    </span>
  );
}

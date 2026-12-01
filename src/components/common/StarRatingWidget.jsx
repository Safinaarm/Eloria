import React, { useState } from 'react';
import { Star } from 'lucide-react';
import { useStorage } from '../../context/StorageContext';

/**
 * Interactive 5-star rating control persisted in the ratings database table.
 */
export default function StarRatingWidget({
  nomineeId,
  type,
  title,
  currentRating = 4.8,
  ratingCount = 1,
}) {
  const { ratings = [], currentUser, submitRating } = useStorage();
  const [hoverScore, setHoverScore] = useState(0);

  const userRating = currentUser
    ? ratings.find(
        (r) =>
          r.userId === currentUser.id &&
          r.nomineeId === nomineeId &&
          r.type === type
      )
    : null;

  const displayScore = hoverScore || userRating?.score || 0;
  const itemRatingsCount = ratings.filter(
    (r) => r.nomineeId === nomineeId && r.type === type
  ).length;
  const effectiveCount = Math.max(ratingCount || 0, itemRatingsCount);

  return (
    <div className="p-3 rounded-2xl border dark:bg-[#131D35] bg-slate-50 dark:border-white/10 border-slate-200 space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
          Penilaian Pengguna
        </span>
        <span className="text-xs font-bold text-amber-400 flex items-center gap-1">
          <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
          <span>{Number(currentRating || 4.8).toFixed(1)} / 5.0</span>
          {effectiveCount > 0 && (
            <span className="text-[11px] font-normal text-slate-400">
              ({effectiveCount} ulasan)
            </span>
          )}
        </span>
      </div>

      <div className="flex items-center justify-between gap-3">
        <div
          className="flex items-center gap-1"
          onMouseLeave={() => setHoverScore(0)}
        >
          {[1, 2, 3, 4, 5].map((star) => {
            const filled = star <= displayScore;
            return (
              <button
                key={star}
                type="button"
                onMouseEnter={() => setHoverScore(star)}
                onClick={() =>
                  submitRating({ nomineeId, type, score: star, title })
                }
                className="p-1 rounded-lg transition-transform duration-150 hover:scale-125 active:scale-95 focus:outline-none"
                title={`Beri ${star} bintang`}
                aria-label={`Beri ${star} bintang`}
              >
                <Star
                  className={`w-5 h-5 transition-colors ${
                    filled
                      ? 'text-amber-400 fill-amber-400 drop-shadow-[0_0_6px_rgba(251,191,36,0.45)]'
                      : 'text-slate-400 dark:text-slate-600'
                  }`}
                />
              </button>
            );
          })}
        </div>

        <span className="text-[11px] font-medium text-slate-500 dark:text-slate-300">
          {userRating
            ? `Nilai Anda: ${userRating.score}/5`
            : currentUser
            ? 'Klik bintang untuk menilai'
            : 'Masuk untuk memberi nilai'}
        </span>
      </div>
    </div>
  );
}

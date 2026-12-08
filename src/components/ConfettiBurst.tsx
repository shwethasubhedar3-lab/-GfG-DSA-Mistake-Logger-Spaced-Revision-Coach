import React from 'react';

const CONFETTI_COLORS = [
  'bg-emerald-500',
  'bg-amber-400',
  'bg-sky-500',
  'bg-violet-500',
  'bg-rose-500',
];

/**
 * Lightweight celebratory confetti burst rendered briefly on XP/badge/mastery wins.
 */
export function ConfettiBurst({ burstKey }: { burstKey: number }) {
  if (burstKey === 0) return null;

  const pieces = Array.from({ length: 24 }, (_, idx) => {
    const leftPct = 10 + ((idx * 37) % 80);
    const delayMs = (idx % 6) * 45;
    const color = CONFETTI_COLORS[idx % CONFETTI_COLORS.length];
    return { idx, leftPct, delayMs, color };
  });

  return (
    <div
      key={burstKey}
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-14 z-50 flex justify-center overflow-hidden print:hidden"
    >
      <div className="relative h-44 w-full max-w-3xl">
        {pieces.map((p) => (
          <span
            key={p.idx}
            className={`confetti-piece absolute top-0 h-2.5 w-2 rounded-xs ${p.color}`}
            style={{
              left: `${p.leftPct}%`,
              animationDelay: `${p.delayMs}ms`,
            }}
          />
        ))}
      </div>
    </div>
  );
}

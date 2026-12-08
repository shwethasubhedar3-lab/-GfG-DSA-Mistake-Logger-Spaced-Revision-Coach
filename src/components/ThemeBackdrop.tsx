import React from 'react';
import type { ThemeId } from '../types';

interface ThemeBackdropProps {
  theme: ThemeId;
}

/**
 * Full-viewport artistic backdrop tailored to each of the 5 MistakeQuest themes.
 * Uses crisp layered SVG illustrations, patterns, and ambient glows so the entire
 * canvas feels alive and true to each theme without hurting card readability.
 */
export function ThemeBackdrop({ theme }: ThemeBackdropProps) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden print:hidden"
    >
      {theme === 'lavender-clay' && <LavenderClayBackdrop />}
      {theme === 'mocha-cafe' && <MochaCafeBackdrop />}
      {theme === 'doodle-pop' && <DoodlePopBackdrop />}
      {theme === 'cosmic-galaxy' && <CosmicGalaxyBackdrop />}
      {theme === 'anime-flame' && <AnimeFlameBackdrop />}
    </div>
  );
}

function LavenderClayBackdrop() {
  return (
    <div
      className="absolute inset-0"
      style={{
        background:
          'linear-gradient(145deg, #f3ebff 0%, #fcf4f7 48%, #ede8ff 100%)',
      }}
    >
      {/* Soft 3D studio clay glows */}
      <div
        className="mq-float-slow absolute -top-24 -left-20 h-96 w-96 rounded-full blur-2xl opacity-70"
        style={{
          background:
            'radial-gradient(circle at 35% 35%, #d8ccff, #a992f6 65%, transparent 80%)',
        }}
      />
      <div
        className="mq-float-slower absolute top-1/4 -right-24 h-[28rem] w-[28rem] rounded-full blur-2xl opacity-65"
        style={{
          background:
            'radial-gradient(circle at 40% 40%, #ffe2da, #f9b5a6 65%, transparent 82%)',
        }}
      />
      <div
        className="mq-float-slow absolute -bottom-28 left-1/4 h-[26rem] w-[26rem] rounded-full blur-2xl opacity-65"
        style={{
          background:
            'radial-gradient(circle at 45% 45%, #fff3c4, #fcd38d 65%, transparent 82%)',
        }}
      />
      <div
        className="absolute bottom-12 right-10 h-64 w-64 rounded-full blur-2xl opacity-55"
        style={{
          background:
            'radial-gradient(circle at 50% 50%, #cde9ff, #93c5fd 70%, transparent 85%)',
        }}
      />

      {/* Pillowy 3D clay spheres & pastel sparkles */}
      <svg
        className="absolute inset-0 h-full w-full opacity-85"
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          <radialGradient id="clay-purple" cx="32%" cy="28%" r="68%">
            <stop offset="0%" stopColor="#efeaff" />
            <stop offset="55%" stopColor="#b9a7f8" />
            <stop offset="100%" stopColor="#8b73e6" />
          </radialGradient>
          <radialGradient id="clay-peach" cx="32%" cy="28%" r="68%">
            <stop offset="0%" stopColor="#fff0ec" />
            <stop offset="60%" stopColor="#ffc3b4" />
            <stop offset="100%" stopColor="#f2947f" />
          </radialGradient>
          <radialGradient id="clay-butter" cx="32%" cy="28%" r="68%">
            <stop offset="0%" stopColor="#fffbe6" />
            <stop offset="60%" stopColor="#fde69a" />
            <stop offset="100%" stopColor="#f4bd54" />
          </radialGradient>
          <radialGradient id="clay-sky" cx="32%" cy="28%" r="68%">
            <stop offset="0%" stopColor="#f0f9ff" />
            <stop offset="60%" stopColor="#bae6fd" />
            <stop offset="100%" stopColor="#7dd3fc" />
          </radialGradient>
        </defs>

        {/* Soft layered waves */}
        <path
          d="M0 740 C 320 660, 560 830, 920 750 C 1180 695, 1320 760, 1440 720 L 1440 900 L 0 900 Z"
          fill="#e7dcff"
          opacity="0.55"
        />
        <path
          d="M0 800 C 380 740, 740 870, 1140 790 C 1300 760, 1390 790, 1440 810 L 1440 900 L 0 900 Z"
          fill="#ffe4dd"
          opacity="0.55"
        />

        {/* Floating 3D clay spheres */}
        <circle cx="95" cy="180" r="46" fill="url(#clay-purple)" opacity="0.7" />
        <circle cx="1350" cy="210" r="56" fill="url(#clay-peach)" opacity="0.68" />
        <circle cx="1290" cy="700" r="42" fill="url(#clay-butter)" opacity="0.72" />
        <circle cx="145" cy="680" r="34" fill="url(#clay-sky)" opacity="0.72" />
        <circle cx="760" cy="95" r="22" fill="url(#clay-butter)" opacity="0.55" />

        {/* Cute 4-point sparkles */}
        <path
          d="M210 115 Q214 130 229 134 Q214 138 210 153 Q206 138 191 134 Q206 130 210 115 Z"
          fill="#b8a5f5"
          opacity="0.65"
        />
        <path
          d="M1220 390 Q1223 402 1235 405 Q1223 408 1220 420 Q1217 408 1205 405 Q1217 402 1220 390 Z"
          fill="#f59e8b"
          opacity="0.65"
        />
      </svg>
    </div>
  );
}

function MochaCafeBackdrop() {
  return (
    <div
      className="absolute inset-0"
      style={{
        background:
          'linear-gradient(155deg, #fbf3e6 0%, #f4e3cc 52%, #ead2b4 100%)',
      }}
    >
      {/* Subtle roasted coffee bean & latte swirl wallpaper */}
      <svg
        className="absolute inset-0 h-full w-full"
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          <pattern
            id="cafe-pattern"
            width="180"
            height="180"
            patternUnits="userSpaceOnUse"
          >
            {/* Coffee Bean 1 */}
            <g transform="translate(36 42) rotate(-25)" opacity="0.11">
              <ellipse cx="0" cy="0" rx="14" ry="20" fill="#6f4e37" />
              <path
                d="M0 -18 C -5 -6, 5 6, 0 18"
                stroke="#f6ecde"
                strokeWidth="3"
                fill="none"
                strokeLinecap="round"
              />
            </g>
            {/* Latte Heart Swirl */}
            <g transform="translate(128 52)" opacity="0.1">
              <circle cx="0" cy="0" r="18" stroke="#8b5e3c" strokeWidth="2.5" fill="none" />
              <path
                d="M-8 -2 C-8 -8, -1 -8, 0 -3 C1 -8, 8 -8, 8 -2 C8 4, 0 9, 0 9 C0 9, -8 4, -8 -2 Z"
                fill="#8b5e3c"
              />
            </g>
            {/* Coffee Cup Silhouette */}
            <g transform="translate(96 132)" opacity="0.09">
              <rect x="-13" y="-8" width="24" height="19" rx="5" fill="#5c3a25" />
              <path
                d="M11 -4 C17 -4, 17 6, 11 6"
                stroke="#5c3a25"
                strokeWidth="3"
                fill="none"
              />
              <path
                d="M-6 -14 Q-4 -20 -6 -24 M2 -14 Q4 -20 2 -24"
                stroke="#8b5e3c"
                strokeWidth="2"
                fill="none"
                strokeLinecap="round"
              />
            </g>
            {/* Bean 2 */}
            <g transform="translate(26 138) rotate(35)" opacity="0.09">
              <ellipse cx="0" cy="0" rx="10" ry="15" fill="#7c5236" />
              <path
                d="M0 -13 C -4 -4, 4 4, 0 13"
                stroke="#f6ecde"
                strokeWidth="2.5"
                fill="none"
                strokeLinecap="round"
              />
            </g>
          </pattern>
        </defs>

        <rect width="1440" height="900" fill="url(#cafe-pattern)" />

        {/* Cozy caramel & cocoa architectural arches/waves */}
        <path
          d="M0 710 C 310 640, 620 810, 960 720 C 1190 660, 1340 710, 1440 680 L 1440 900 L 0 900 Z"
          fill="#d9b28a"
          opacity="0.34"
        />
        <path
          d="M0 790 C 380 735, 760 855, 1180 775 C 1320 750, 1400 770, 1440 790 L 1440 900 L 0 900 Z"
          fill="#8b5e3c"
          opacity="0.22"
        />
        <circle cx="1320" cy="120" r="140" fill="#c68b59" opacity="0.14" />
        <circle cx="110" cy="240" r="110" fill="#8b5e3c" opacity="0.1" />
      </svg>
    </div>
  );
}

function DoodlePopBackdrop() {
  return (
    <div
      className="absolute inset-0"
      style={{
        background:
          'linear-gradient(150deg, #dcf8f3 0%, #e7fbf6 55%, #d6f4fb 100%)',
      }}
    >
      <svg
        className="absolute inset-0 h-full w-full"
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          <pattern
            id="doodle-grid"
            width="220"
            height="220"
            patternUnits="userSpaceOnUse"
          >
            {/* Halftone dots */}
            <circle cx="24" cy="24" r="2.2" fill="#0f172a" opacity="0.14" />
            <circle cx="110" cy="110" r="2.2" fill="#0f172a" opacity="0.14" />
            <circle cx="192" cy="40" r="2.2" fill="#0f172a" opacity="0.14" />

            {/* Playful lime squiggle */}
            <path
              d="M38 66 Q50 52 62 66 T86 66 T110 66"
              stroke="#84cc16"
              strokeWidth="4.5"
              strokeLinecap="round"
              fill="none"
              opacity="0.55"
            />
            <path
              d="M38 66 Q50 52 62 66 T86 66 T110 66"
              stroke="#111827"
              strokeWidth="1.8"
              strokeLinecap="round"
              fill="none"
              opacity="0.35"
            />

            {/* Comic Star */}
            <path
              d="M168 38 L174 52 L189 53 L177 63 L181 78 L168 69 L155 78 L159 63 L147 53 L162 52 Z"
              fill="#facc15"
              stroke="#111827"
              strokeWidth="2.2"
              strokeLinejoin="round"
              opacity="0.55"
            />

            {/* Pop Donut Ring */}
            <circle
              cx="56"
              cy="168"
              r="14"
              fill="#fda4af"
              stroke="#111827"
              strokeWidth="2.2"
              opacity="0.5"
            />
            <circle cx="56" cy="168" r="5" fill="#dff6f2" stroke="#111827" strokeWidth="1.8" opacity="0.65" />

            {/* Lightning Spark */}
            <path
              d="M158 140 L146 164 L160 164 L152 186 L176 156 L160 156 Z"
              fill="#38bdf8"
              stroke="#111827"
              strokeWidth="2"
              strokeLinejoin="round"
              opacity="0.5"
            />

            {/* Confetti Triangle */}
            <polygon
              points="118,176 130,196 106,196"
              fill="#d9f94c"
              stroke="#111827"
              strokeWidth="2"
              strokeLinejoin="round"
              opacity="0.5"
            />
          </pattern>
        </defs>

        <rect width="1440" height="900" fill="url(#doodle-grid)" />

        {/* Large pop-art accent shapes in corners */}
        <circle
          cx="45"
          cy="835"
          r="95"
          fill="#d9f94c"
          stroke="#111827"
          strokeWidth="3"
          opacity="0.55"
        />
        <circle
          cx="1400"
          cy="115"
          r="82"
          fill="#fde047"
          stroke="#111827"
          strokeWidth="3"
          opacity="0.55"
        />
        <rect
          x="1310"
          y="740"
          width="110"
          height="110"
          rx="24"
          transform="rotate(14 1365 795)"
          fill="#67e8f9"
          stroke="#111827"
          strokeWidth="3"
          opacity="0.45"
        />
      </svg>
    </div>
  );
}

function CosmicGalaxyBackdrop() {
  return (
    <div
      className="absolute inset-0"
      style={{
        background:
          'radial-gradient(ellipse at 20% 20%, #3b176c 0%, #1b0a3d 42%, #0a041a 100%)',
      }}
    >
      {/* Rich glowing magenta, violet, and indigo nebula clouds */}
      <div
        className="absolute -top-20 left-1/6 h-[34rem] w-[34rem] rounded-full blur-3xl opacity-55"
        style={{
          background:
            'radial-gradient(circle, rgba(192,132,252,0.75) 0%, rgba(126,34,206,0.35) 55%, transparent 80%)',
        }}
      />
      <div
        className="absolute top-1/3 -right-24 h-[36rem] w-[36rem] rounded-full blur-3xl opacity-50"
        style={{
          background:
            'radial-gradient(circle, rgba(244,114,182,0.7) 0%, rgba(168,85,247,0.3) 55%, transparent 80%)',
        }}
      />
      <div
        className="absolute -bottom-24 -left-16 h-[32rem] w-[32rem] rounded-full blur-3xl opacity-55"
        style={{
          background:
            'radial-gradient(circle, rgba(99,102,241,0.7) 0%, rgba(147,51,234,0.35) 55%, transparent 80%)',
        }}
      />

      {/* Starfield + Saturn Planet + Crescent + Constellations */}
      <svg
        className="absolute inset-0 h-full w-full"
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          <radialGradient id="galaxy-planet" cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#f5d0fe" />
            <stop offset="50%" stopColor="#a855f7" />
            <stop offset="100%" stopColor="#4c1d95" />
          </radialGradient>
        </defs>

        {/* Milky Way diagonal glow band */}
        <path
          d="M-80 760 Q 520 460 1520 120"
          stroke="rgba(216, 180, 254, 0.14)"
          strokeWidth="220"
          strokeLinecap="round"
          fill="none"
        />

        {/* Dense Starfield */}
        {[
          [60, 90, 2.2], [140, 210, 1.4], [230, 70, 1.8], [310, 180, 2.4], [410, 95, 1.5],
          [520, 150, 2.1], [630, 65, 1.6], [740, 190, 2.5], [840, 80, 1.5], [960, 140, 2.2],
          [1080, 75, 1.7], [1190, 210, 2.3], [1310, 95, 1.6], [1390, 260, 2],
          [95, 360, 1.8], [190, 460, 2.6], [280, 330, 1.5], [390, 420, 2], [490, 310, 1.4],
          [610, 390, 2.2], [720, 480, 1.6], [860, 350, 2.4], [980, 440, 1.5], [1110, 360, 2],
          [1240, 490, 1.7], [1360, 410, 2.3], [70, 620, 2.1], [175, 750, 1.6], [290, 650, 2.5],
          [430, 780, 1.4], [550, 670, 2], [680, 790, 1.8], [810, 640, 2.4], [930, 770, 1.5],
          [1040, 660, 2.1], [1160, 810, 1.7], [1280, 680, 2.5], [1395, 790, 1.8],
        ].map(([cx, cy, r], idx) => (
          <circle
            key={idx}
            cx={cx}
            cy={cy}
            r={r}
            fill={idx % 4 === 0 ? '#f9a8d4' : idx % 3 === 0 ? '#ddd6fe' : '#ffffff'}
            className={idx % 2 === 0 ? 'mq-twinkle' : 'mq-twinkle-delay'}
            opacity="0.88"
          />
        ))}

        {/* Twinkling 4-point Cosmic Stars */}
        <path
          d="M180 140 Q184 156 200 160 Q184 164 180 180 Q176 164 160 160 Q176 156 180 140 Z"
          fill="#ffffff"
          className="mq-twinkle"
        />
        <path
          d="M1150 280 Q1153 292 1165 295 Q1153 298 1150 310 Q1147 298 1135 295 Q1147 292 1150 280 Z"
          fill="#f9a8d4"
          className="mq-twinkle-delay"
        />
        <path
          d="M680 610 Q683 622 695 625 Q683 628 680 640 Q677 628 665 625 Q677 622 680 610 Z"
          fill="#c4b5fd"
          className="mq-twinkle"
        />

        {/* Ringed Planet */}
        <g transform="translate(1285 165) rotate(-18)" opacity="0.55">
          <ellipse
            cx="0"
            cy="0"
            rx="82"
            ry="20"
            fill="none"
            stroke="#f0abfc"
            strokeWidth="5"
          />
          <circle cx="0" cy="0" r="42" fill="url(#galaxy-planet)" />
          <path
            d="M-80 2 A 82 20 0 0 0 80 2"
            fill="none"
            stroke="#f5d0fe"
            strokeWidth="6"
          />
        </g>

        {/* Crescent Moon */}
        <path
          d="M110 715 A 40 40 0 1 0 155 775 A 31 31 0 1 1 110 715 Z"
          fill="#e9d5ff"
          opacity="0.45"
        />

        {/* Shooting Star */}
        <line
          x1="460"
          y1="110"
          x2="585"
          y2="175"
          stroke="url(#galaxy-planet)"
          strokeWidth="2.5"
          strokeLinecap="round"
          opacity="0.7"
        />
        <circle cx="585" cy="175" r="3.5" fill="#ffffff" opacity="0.95" />
      </svg>
    </div>
  );
}

function AnimeFlameBackdrop() {
  return (
    <div
      className="absolute inset-0"
      style={{
        background:
          'linear-gradient(145deg, #0b0e15 0%, #141925 48%, #1d1215 100%)',
      }}
    >
      {/* Fiery Amber-Orange & Electric Chakra-Blue Ambient Auras */}
      <div
        className="absolute -bottom-24 -left-16 h-[32rem] w-[36rem] rounded-full blur-3xl opacity-55"
        style={{
          background:
            'radial-gradient(circle, rgba(249,115,22,0.85) 0%, rgba(234,88,12,0.35) 55%, transparent 82%)',
        }}
      />
      <div
        className="absolute -top-24 -right-16 h-[32rem] w-[32rem] rounded-full blur-3xl opacity-50"
        style={{
          background:
            'radial-gradient(circle, rgba(56,189,248,0.8) 0%, rgba(14,165,233,0.3) 55%, transparent 82%)',
        }}
      />

      <svg
        className="absolute inset-0 h-full w-full"
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          <linearGradient id="flame-grad" x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#ea580c" stopOpacity="0.6" />
            <stop offset="55%" stopColor="#f97316" stopOpacity="0.32" />
            <stop offset="100%" stopColor="#facc15" stopOpacity="0.08" />
          </linearGradient>
          <radialGradient id="chakra-orb" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#e0f2fe" stopOpacity="0.9" />
            <stop offset="40%" stopColor="#38bdf8" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#0284c7" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Dynamic Diagonal Anime Action Lines */}
        <g opacity="0.16" stroke="#fb923c" strokeWidth="2">
          <line x1="-60" y1="880" x2="540" y2="220" />
          <line x1="80" y1="940" x2="720" y2="240" stroke="#38bdf8" />
          <line x1="860" y1="820" x2="1500" y2="120" stroke="#38bdf8" />
          <line x1="1020" y1="880" x2="1520" y2="330" />
        </g>

        {/* Swirling Blue Energy Orb (Top Right) */}
        <g transform="translate(1280 180)" opacity="0.72">
          <circle cx="0" cy="0" r="125" fill="url(#chakra-orb)" />
          <ellipse
            cx="0"
            cy="0"
            rx="115"
            ry="38"
            transform="rotate(-24)"
            fill="none"
            stroke="#7dd3fc"
            strokeWidth="2.5"
            opacity="0.7"
          />
          <ellipse
            cx="0"
            cy="0"
            rx="115"
            ry="38"
            transform="rotate(32)"
            fill="none"
            stroke="#38bdf8"
            strokeWidth="2"
            opacity="0.65"
          />
          <circle cx="0" cy="0" r="36" fill="none" stroke="#e0f2fe" strokeWidth="2.5" opacity="0.8" />
        </g>

        {/* Stylized Flame Silhouette Waves (Bottom) */}
        <path
          d="M0 900 L0 740 Q120 640 220 730 Q330 580 460 720 Q600 650 740 760 Q920 690 1120 790 Q1290 730 1440 770 L1440 900 Z"
          fill="url(#flame-grad)"
        />
        <path
          d="M0 900 L0 805 Q160 725 290 800 Q430 695 570 810 Q740 760 910 835 Q1160 775 1440 835 L1440 900 Z"
          fill="#f97316"
          opacity="0.22"
        />

        {/* Floating Glowing Embers */}
        {[
          [110, 720, 4], [240, 620, 3], [360, 740, 5], [490, 580, 2.8],
          [640, 700, 3.5], [780, 610, 2.5], [960, 760, 3.8], [1180, 640, 3],
          [1320, 540, 3.2], [1160, 320, 2.8], [1380, 310, 3.5],
        ].map(([cx, cy, r], i) => (
          <circle
            key={i}
            cx={cx}
            cy={cy}
            r={r}
            fill={i >= 9 ? '#7dd3fc' : i % 2 === 0 ? '#fb923c' : '#fde047'}
            className={i % 2 === 0 ? 'mq-twinkle' : 'mq-twinkle-delay'}
            opacity="0.85"
          />
        ))}
      </svg>
    </div>
  );
}

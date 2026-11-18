import React from 'react';

interface ChameleonLogoProps {
  className?: string;
  size?: number;
}

export const ChameleonLogo: React.FC<ChameleonLogoProps> = ({ className = 'w-7 h-7', size }) => {
  return (
    <svg
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      style={size ? { width: size, height: size } : undefined}
      aria-label="ChameleonSQL Logo"
    >
      {/* Classic SQL Database Drum (Minimalist White / Dark Neutral) */}
      <g stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
        {/* Top Cylinder Rim */}
        <path d="M 32 46 C 32 39 76 39 76 46 C 76 53 32 53 32 46 Z" className="opacity-90" />
        {/* Cylinder Left and Right Walls */}
        <path d="M 32 46 L 32 74" className="opacity-90" />
        <path d="M 76 46 L 76 74" className="opacity-90" />
        {/* Middle Disc Layer */}
        <path d="M 32 60 C 32 67 76 67 76 60" className="opacity-80" />
        {/* Bottom Disc Base */}
        <path d="M 32 74 C 32 81 76 81 76 74" className="opacity-90" />
      </g>

      {/* SQL Status Indicator Dots (Chameleon Emerald Green) */}
      <circle cx="68" cy="53" r="2.2" className="fill-emerald-500" />
      <circle cx="68" cy="67" r="2.2" className="fill-emerald-500" />

      {/* Minimalist Chameleon perching atop the database drum */}
      {/* Tail: Iconic prehensile spiral curling at the left */}
      <path
        d="M 35 48 C 26 50 18 56 16 64 C 14 73 21 80 29 79 C 36 78 40 71 38 65 C 36 59 29 58 25 61 C 22 63 23 68 27 68 C 29 68 31 66 30 64"
        stroke="#10B981"
        strokeWidth="3.2"
        strokeLinecap="round"
        fill="none"
      />

      {/* Chameleon Body (Arched back with crest) */}
      <path
        d="M 35 48 C 38 34 46 22 58 19 C 64 17 71 20 75 25 C 78 28 83 31 82 34 C 80 37 74 38 71 38 C 66 43 59 47 48 48 Z"
        className="fill-emerald-500/15 stroke-emerald-500 dark:stroke-emerald-400"
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Dorsal crest notches (Minimalist spines on chameleon back) */}
      <path
        d="M 44 28 L 46 25 M 50 24 L 52 21 M 57 21 L 59 18 M 63 20 L 65 17"
        stroke="#10B981"
        strokeWidth="2.2"
        strokeLinecap="round"
      />

      {/* Grasping feet resting on the SQL drum rim */}
      <path d="M 43 45 L 41 50 M 45 45 L 46 50" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M 64 43 L 63 48 M 67 43 L 68 48" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />

      {/* Chameleon Turret Eye */}
      <circle cx="68" cy="27" r="4.5" className="fill-white dark:fill-black stroke-emerald-500" strokeWidth="2" />
      <circle cx="69" cy="27" r="2" className="fill-emerald-500 dark:fill-emerald-400" />
      <circle cx="69.8" cy="26.2" r="0.7" fill="#ffffff" />
    </svg>
  );
};


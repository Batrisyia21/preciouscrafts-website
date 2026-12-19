import React from 'react';

interface PCLogoEmblemProps {
  size?: number;
  className?: string;
}

/**
 * Circular "PC" monogram emblem with delicate ribbon bow and star sparkles,
 * inspired directly by the PreciousCrafts brand brief PDF.
 */
export function PCLogoEmblem({ size = 56, className = '' }: PCLogoEmblemProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <circle
        cx="60"
        cy="60"
        r="54"
        fill="#FDF2ED"
        stroke="#B76E79"
        strokeWidth="2.5"
      />
      {/* Overlapping classic serif P and C monogram */}
      <text
        x="48"
        y="72"
        textAnchor="middle"
        fontFamily="Lora, Georgia, serif"
        fontSize="58"
        fontWeight="500"
        fill="#B76E79"
      >
        P
      </text>
      <text
        x="73"
        y="83"
        textAnchor="middle"
        fontFamily="Lora, Georgia, serif"
        fontSize="54"
        fontWeight="500"
        fill="#8E5A5F"
      >
        C
      </text>
      {/* Delicate ribbon bow tied across the P stem */}
      <g transform="translate(27, 50)">
        <path
          d="M21 15C14 8 6 7 4 12C2 17 11 19 21 15Z"
          fill="#E8B4B0"
          stroke="#8E5A5F"
          strokeWidth="1.6"
        />
        <path
          d="M21 15C28 8 36 7 38 12C40 17 31 19 21 15Z"
          fill="#E8B4B0"
          stroke="#8E5A5F"
          strokeWidth="1.6"
        />
        <path
          d="M21 16C18 24 13 30 9 33"
          stroke="#8E5A5F"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M21 16C25 23 31 28 36 30"
          stroke="#8E5A5F"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <circle cx="21" cy="15" r="3.4" fill="#B76E79" stroke="#8E5A5F" strokeWidth="1.2" />
      </g>
      {/* 4-point star sparkle */}
      <path
        d="M90 34L92 40L98 42L92 44L90 50L88 44L82 42L88 40L90 34Z"
        fill="#B76E79"
      />
    </svg>
  );
}

/**
 * Small ribbon bow icon used as a gentle brand motif next to headings or accents.
 */
export function RibbonBowIcon({ className = 'w-6 h-5' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 42"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M32 20C22 7 7 6 5 14C3 22 17 26 32 20Z"
        fill="#E8B4B0"
        stroke="#8E5A5F"
        strokeWidth="2.4"
      />
      <path
        d="M32 20C42 7 57 6 59 14C61 22 47 26 32 20Z"
        fill="#E8B4B0"
        stroke="#8E5A5F"
        strokeWidth="2.4"
      />
      <path
        d="M29 22C24 31 18 36 12 39"
        stroke="#8E5A5F"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <path
        d="M35 22C40 31 46 36 52 39"
        stroke="#8E5A5F"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <circle cx="32" cy="20" r="5" fill="#B76E79" stroke="#8E5A5F" strokeWidth="2" />
    </svg>
  );
}

/**
 * Horizontal section divider featuring a central ribbon bow motif.
 */
export function RibbonBowDivider({ className = '' }: { className?: string }) {
  return (
    <div
      className={`flex items-center justify-center gap-4 my-8 ${className}`}
      aria-hidden="true"
    >
      <span className="h-px flex-1 max-w-[160px] bg-rose-gold/55" />
      <RibbonBowIcon className="w-10 h-7 shrink-0" />
      <span className="h-px flex-1 max-w-[160px] bg-rose-gold/55" />
    </div>
  );
}

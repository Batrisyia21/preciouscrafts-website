import React, { useState } from 'react';
import { RibbonBowIcon } from './BrandMark';

interface CraftArtworkProps {
  artKey?: string;
  imageUrl?: string;
  alt: string;
  accentColors?: string[];
  className?: string;
}

/**
 * Renders uploaded product photography with a graceful handmade SVG fallback,
 * or bespoke boutique illustrations for sample items so zero images are ever broken.
 */
export function CraftArtwork({
  artKey,
  imageUrl,
  alt,
  accentColors = ['#E8B4B0', '#B76E79'],
  className = '',
}: CraftArtworkProps) {
  const [imgFailed, setImgFailed] = useState(false);

  if (imageUrl && !imgFailed) {
    return (
      <div className={`relative w-full h-full overflow-hidden bg-blush-soft ${className}`}>
        <img
          src={imageUrl}
          alt={alt}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover"
        />
      </div>
    );
  }

  const c1 = accentColors[0] || '#E8B4B0';
  const c2 = accentColors[1] || '#B76E79';

  return (
    <div
      className={`relative w-full h-full flex items-center justify-center overflow-hidden bg-blush-soft ${className}`}
      role="img"
      aria-label={alt}
    >
      <svg
        viewBox="0 0 320 240"
        className="w-full h-full"
        aria-hidden="true"
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          <radialGradient id={`glow-${artKey || 'default'}`} cx="50%" cy="45%" r="60%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.92" />
            <stop offset="100%" stopColor="#FBE4DA" stopOpacity="1" />
          </radialGradient>
        </defs>
        <rect width="320" height="240" fill={`url(#glow-${artKey || 'default'})`} />
        {/* Soft frame corner flourishes */}
        <path d="M18 32 V18 H32" stroke="#B76E79" strokeWidth="1.5" opacity="0.45" fill="none" />
        <path d="M302 32 V18 H288" stroke="#B76E79" strokeWidth="1.5" opacity="0.45" fill="none" />
        <path d="M18 208 V222 H32" stroke="#B76E79" strokeWidth="1.5" opacity="0.45" fill="none" />
        <path d="M302 208 V222 H288" stroke="#B76E79" strokeWidth="1.5" opacity="0.45" fill="none" />

        {artKey === 'bow-bracelet' && (
          <g>
            {/* Pearl ring */}
            <circle cx="160" cy="130" r="56" stroke={c2} strokeWidth="2.5" fill="none" strokeDasharray="3 3" />
            {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => {
              const rad = (deg * Math.PI) / 180;
              const x = 160 + Math.cos(rad) * 56;
              const y = 130 + Math.sin(rad) * 56;
              return (
                <circle
                  key={deg}
                  cx={x}
                  cy={y}
                  r={deg % 60 === 0 ? 7.5 : 5.5}
                  fill={deg % 60 === 0 ? '#FFFFFF' : c1}
                  stroke="#8E5A5F"
                  strokeWidth="1.5"
                />
              );
            })}
            {/* Satin bow on top */}
            <g transform="translate(115, 48)">
              <path d="M45 28 C25 6 4 10 8 28 C12 43 32 39 45 28Z" fill={c1} stroke="#8E5A5F" strokeWidth="2.2" />
              <path d="M45 28 C65 6 86 10 82 28 C78 43 58 39 45 28Z" fill={c1} stroke="#8E5A5F" strokeWidth="2.2" />
              <path d="M42 32 C34 46 28 56 20 62" stroke="#8E5A5F" strokeWidth="3.5" strokeLinecap="round" fill="none" />
              <path d="M48 32 C56 46 62 56 70 62" stroke="#8E5A5F" strokeWidth="3.5" strokeLinecap="round" fill="none" />
              <circle cx="45" cy="28" r="7" fill={c2} stroke="#8E5A5F" strokeWidth="2" />
            </g>
          </g>
        )}

        {artKey === 'gift-set' && (
          <g transform="translate(82, 54)">
            {/* Shadow */}
            <ellipse cx="78" cy="142" rx="68" ry="12" fill="#E8B4B0" opacity="0.55" />
            {/* Gift box base */}
            <rect x="20" y="52" width="116" height="86" rx="8" fill="#FFFFFF" stroke="#8E5A5F" strokeWidth="2.2" />
            {/* Vertical ribbon */}
            <rect x="68" y="52" width="20" height="86" fill={c1} stroke="#8E5A5F" strokeWidth="1.4" />
            {/* Lid */}
            <rect x="12" y="34" width="132" height="24" rx="6" fill={c1} stroke="#8E5A5F" strokeWidth="2.2" />
            <rect x="68" y="34" width="20" height="24" fill={c2} stroke="#8E5A5F" strokeWidth="1.4" />
            {/* Bow on lid */}
            <path d="M78 34 C58 8 34 10 38 26 C42 38 64 36 78 34Z" fill={c2} stroke="#4A2E2B" strokeWidth="1.8" />
            <path d="M78 34 C98 8 122 10 118 26 C114 38 92 36 78 34Z" fill={c2} stroke="#4A2E2B" strokeWidth="1.8" />
            <circle cx="78" cy="33" r="6.5" fill="#FBE4DA" stroke="#4A2E2B" strokeWidth="1.8" />
            {/* Tag */}
            <g transform="translate(106, 72) rotate(16)">
              <rect width="34" height="46" rx="4" fill="#FBE4DA" stroke="#8E5A5F" strokeWidth="1.6" />
              <circle cx="17" cy="8" r="2.5" fill="#8E5A5F" />
              <line x1="7" y1="22" x2="27" y2="22" stroke="#8E5A5F" strokeWidth="1.5" />
              <line x1="9" y1="30" x2="25" y2="30" stroke="#B76E79" strokeWidth="1.5" />
            </g>
          </g>
        )}

        {artKey === 'hair-clips' && (
          <g>
            {/* First bow hair clip */}
            <g transform="translate(56, 62) rotate(-14)">
              <rect x="14" y="30" width="96" height="8" rx="4" fill="#D4B07A" stroke="#8E5A5F" strokeWidth="1.8" />
              <path d="M62 28 C44 4 22 8 26 28 C30 44 48 40 62 28Z" fill={c1} stroke="#8E5A5F" strokeWidth="2.2" />
              <path d="M62 28 C80 4 102 8 98 28 C94 44 76 40 62 28Z" fill={c1} stroke="#8E5A5F" strokeWidth="2.2" />
              <circle cx="62" cy="28" r="7" fill={c2} stroke="#8E5A5F" strokeWidth="2" />
              <circle cx="102" cy="34" r="4" fill="#FFFFFF" stroke="#8E5A5F" strokeWidth="1.4" />
            </g>
            {/* Second bow hair clip */}
            <g transform="translate(132, 118) rotate(12)">
              <rect x="14" y="30" width="96" height="8" rx="4" fill="#D4B07A" stroke="#8E5A5F" strokeWidth="1.8" />
              <path d="M62 28 C44 4 22 8 26 28 C30 44 48 40 62 28Z" fill={c2} stroke="#4A2E2B" strokeWidth="2.2" />
              <path d="M62 28 C80 4 102 8 98 28 C94 44 76 40 62 28Z" fill={c2} stroke="#4A2E2B" strokeWidth="2.2" />
              <circle cx="62" cy="28" r="7" fill="#FBE4DA" stroke="#4A2E2B" strokeWidth="2" />
            </g>
          </g>
        )}

        {artKey === 'cny-bracelet' && (
          <g>
            {/* Braided red cord */}
            <ellipse cx="160" cy="118" rx="68" ry="44" stroke="#A9323D" strokeWidth="9" fill="none" />
            <ellipse cx="160" cy="118" rx="68" ry="44" stroke="#D4B07A" strokeWidth="2" strokeDasharray="8 6" fill="none" />
            {/* Gold lantern/blossom charm */}
            <circle cx="160" cy="162" r="18" fill="#D4B07A" stroke="#4A2E2B" strokeWidth="2" />
            <circle cx="160" cy="162" r="8" fill="#A9323D" />
            {/* Silk tassels */}
            <path d="M150 180 L144 214" stroke="#A9323D" strokeWidth="4" strokeLinecap="round" />
            <path d="M160 180 L160 218" stroke="#A9323D" strokeWidth="4" strokeLinecap="round" />
            <path d="M170 180 L176 214" stroke="#A9323D" strokeWidth="4" strokeLinecap="round" />
            {/* Knot top */}
            <rect x="144" y="66" width="32" height="16" rx="8" fill="#D4B07A" stroke="#4A2E2B" strokeWidth="2" />
          </g>
        )}

        {artKey === 'glass-painting' && (
          <g transform="translate(88, 36)">
            {/* Frame */}
            <rect x="0" y="0" width="144" height="168" rx="6" fill="#FFFFFF" stroke="#4A2E2B" strokeWidth="5" />
            {/* Painted sunset sky */}
            <rect x="12" y="12" width="120" height="144" fill="#F3D2CF" />
            <path d="M12 108 Q72 68 132 108 L132 156 L12 156 Z" fill={c2} opacity="0.72" />
            <path d="M12 128 Q68 98 132 132 L132 156 L12 156 Z" fill="#4A2E2B" opacity="0.82" />
            {/* Moon / highlight */}
            <circle cx="96" cy="52" r="19" fill="#FFFFFF" opacity="0.92" />
            {/* Sakura petals */}
            <circle cx="42" cy="48" r="5" fill="#E8B4B0" />
            <circle cx="56" cy="64" r="4" fill="#FFFFFF" />
            <circle cx="34" cy="76" r="3.5" fill="#E8B4B0" />
            {/* Diagonal glass shine */}
            <path d="M24 12 L52 12 L12 68 L12 36 Z" fill="#FFFFFF" opacity="0.45" />
            <path d="M62 12 L74 12 L12 96 L12 80 Z" fill="#FFFFFF" opacity="0.3" />
          </g>
        )}

        {artKey === 'bouquet' && (
          <g transform="translate(82, 26)">
            {/* Paper wrap cone */}
            <path d="M78 190 L24 88 Q78 62 132 88 Z" fill="#FFFFFF" stroke="#8E5A5F" strokeWidth="2.2" />
            <path d="M78 190 L38 96 Q78 78 118 96 Z" fill="#FBE4DA" stroke="#8E5A5F" strokeWidth="1.6" />
            {/* Satin roses */}
            {[
              { x: 52, y: 74, fill: c1 },
              { x: 78, y: 54, fill: c2 },
              { x: 104, y: 74, fill: c1 },
              { x: 64, y: 92, fill: '#FFFFFF' },
              { x: 92, y: 92, fill: c2 },
            ].map((rose, i) => (
              <g key={i} transform={`translate(${rose.x}, ${rose.y})`}>
                <circle r="21" fill={rose.fill} stroke="#8E5A5F" strokeWidth="1.8" />
                <path d="M-9 -2 C-6 -10 6 -10 9 -2 C8 8 -4 10 -8 4 C-6 0 2 -2 4 3" stroke="#4A2E2B" strokeWidth="1.4" fill="none" opacity="0.65" />
              </g>
            ))}
            {/* Wide tied ribbon */}
            <g transform="translate(46, 128)">
              <path d="M32 16 C14 2 2 8 6 20 C10 30 24 24 32 16Z" fill={c2} stroke="#4A2E2B" strokeWidth="1.8" />
              <path d="M32 16 C50 2 62 8 58 20 C54 30 40 24 32 16Z" fill={c2} stroke="#4A2E2B" strokeWidth="1.8" />
              <path d="M30 20 L22 46" stroke={c2} strokeWidth="5" strokeLinecap="round" />
              <path d="M34 20 L42 46" stroke={c2} strokeWidth="5" strokeLinecap="round" />
              <circle cx="32" cy="16" r="6" fill="#FBE4DA" stroke="#4A2E2B" strokeWidth="1.8" />
            </g>
          </g>
        )}

        {/* Generic handmade fallback motif */}
        {!['bow-bracelet', 'gift-set', 'hair-clips', 'cny-bracelet', 'glass-painting', 'bouquet'].includes(artKey || '') && (
          <g transform="translate(110, 74)">
            <circle cx="50" cy="46" r="46" fill="#FFFFFF" stroke="#B76E79" strokeWidth="2" />
            <g transform="translate(18, 25)">
              <path d="M32 20C22 7 7 6 5 14C3 22 17 26 32 20Z" fill={c1} stroke="#8E5A5F" strokeWidth="2.4" />
              <path d="M32 20C42 7 57 6 59 14C61 22 47 26 32 20Z" fill={c1} stroke="#8E5A5F" strokeWidth="2.4" />
              <circle cx="32" cy="20" r="5" fill={c2} stroke="#8E5A5F" strokeWidth="2" />
            </g>
          </g>
        )}

        {/* Quiet 4-point sparkle accents */}
        <path d="M46 56L48 61L53 63L48 65L46 70L44 65L39 63L44 61L46 56Z" fill="#B76E79" opacity="0.6" />
        <path d="M272 174L274 179L279 181L274 183L272 188L270 183L265 181L270 179L272 174Z" fill="#B76E79" opacity="0.6" />
      </svg>
      {!artKey && (
        <span className="sr-only">{alt}</span>
      )}
      {imageUrl && imgFailed && (
        <div className="absolute bottom-3 left-3 right-3 bg-white/95 text-cocoa-brown rounded-lg px-3 py-1.5 text-center text-sm flex items-center justify-center gap-2 border border-rose-gold/30">
          <RibbonBowIcon className="w-5 h-3.5" />
          <span>Photo unavailable</span>
        </div>
      )}
    </div>
  );
}

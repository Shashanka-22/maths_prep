import React from 'react';
import { motion } from 'motion/react';

export type MascotMood = 'happy' | 'cheering' | 'thinking' | 'encouraging' | 'celebrating';

interface MascotProps {
  mood?: MascotMood;
  size?: number;
  className?: string;
}

export const Mascot: React.FC<MascotProps> = ({ mood = 'happy', size = 112, className = '' }) => {
  const isJumping = mood === 'cheering' || mood === 'celebrating';

  return (
    <motion.div
      className={`inline-flex items-center justify-center select-none ${className}`}
      animate={
        isJumping
          ? { y: [0, -8, 0], rotate: [0, -3, 3, 0] }
          : { y: [0, -3, 0] }
      }
      transition={{
        duration: isJumping ? 0.9 : 2.6,
        repeat: Infinity,
        ease: 'easeInOut',
      }}
      aria-hidden="true"
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 140 140"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Soft Shadow */}
        <ellipse cx="70" cy="130" rx="34" ry="6" fill="#CBD5E1" opacity="0.55" />

        {/* Left & Right Wings */}
        <motion.path
          d={
            isJumping
              ? 'M26 70 C10 52, 12 34, 30 44 C36 48, 38 62, 34 78 Z'
              : 'M26 74 C16 82, 18 102, 32 104 C36 96, 36 82, 32 74 Z'
          }
          fill="#2563EB"
        />
        <motion.path
          d={
            isJumping
              ? 'M114 70 C130 52, 128 34, 110 44 C104 48, 102 62, 106 78 Z'
              : 'M114 74 C124 82, 122 102, 108 104 C104 96, 104 82, 108 74 Z'
          }
          fill="#2563EB"
        />

        {/* Body */}
        <ellipse cx="70" cy="80" rx="40" ry="44" fill="#3B82F6" />

        {/* Belly */}
        <ellipse cx="70" cy="92" rx="26" ry="28" fill="#EFF6FF" />

        {/* Belly Feather Pattern */}
        <path d="M58 88 Q64 93 70 88 Q76 93 82 88" stroke="#93C5FD" strokeWidth="2.5" strokeLinecap="round" fill="none" />
        <path d="M61 99 Q66 104 70 99 Q74 104 79 99" stroke="#93C5FD" strokeWidth="2.5" strokeLinecap="round" fill="none" />

        {/* Owl Ear Tufts */}
        <path d="M35 44 L28 24 L48 36 Z" fill="#1D4ED8" />
        <path d="M105 44 L112 24 L92 36 Z" fill="#1D4ED8" />

        {/* Face Mask */}
        <circle cx="54" cy="58" r="16" fill="#FFFFFF" />
        <circle cx="86" cy="58" r="16" fill="#FFFFFF" />
        <circle cx="54" cy="58" r="13" fill="#FEF9C3" opacity="0.5" />
        <circle cx="86" cy="58" r="13" fill="#FEF9C3" opacity="0.5" />

        {/* Eyes */}
        {mood === 'celebrating' ? (
          <>
            <path d="M46 58 Q54 50 62 58" stroke="#1E293B" strokeWidth="3.5" strokeLinecap="round" fill="none" />
            <path d="M78 58 Q86 50 94 58" stroke="#1E293B" strokeWidth="3.5" strokeLinecap="round" fill="none" />
          </>
        ) : (
          <>
            <circle cx={mood === 'thinking' ? 56 : 54} cy={mood === 'thinking' ? 55 : 58} r="7" fill="#1E293B" />
            <circle cx={mood === 'thinking' ? 88 : 86} cy={mood === 'thinking' ? 55 : 58} r="7" fill="#1E293B" />
            <circle cx={mood === 'thinking' ? 58 : 56} cy={mood === 'thinking' ? 53 : 55} r="2.5" fill="#FFFFFF" />
            <circle cx={mood === 'thinking' ? 90 : 88} cy={mood === 'thinking' ? 53 : 55} r="2.5" fill="#FFFFFF" />
          </>
        )}

        {/* Rosy Cheeks */}
        <ellipse cx="38" cy="68" rx="5" ry="3" fill="#FDA4AF" opacity="0.8" />
        <ellipse cx="102" cy="68" rx="5" ry="3" fill="#FDA4AF" opacity="0.8" />

        {/* Beak */}
        <path d="M64 63 L76 63 L70 73 Z" fill="#F59E0B" stroke="#D97706" strokeWidth="1.5" strokeLinejoin="round" />

        {/* Smile / Expression */}
        {mood === 'encouraging' ? (
          <path d="M64 76 Q70 79 76 76" stroke="#1E3A8A" strokeWidth="2.5" strokeLinecap="round" fill="none" />
        ) : (
          <path d="M63 75 Q70 81 77 75" stroke="#1E3A8A" strokeWidth="2.5" strokeLinecap="round" fill="none" />
        )}

        {/* Cute Star Cap */}
        <path d="M46 34 C50 20, 90 20, 94 34 Z" fill="#FACC15" stroke="#EAB308" strokeWidth="2" />
        <rect x="42" y="32" width="56" height="6" rx="3" fill="#F59E0B" />
        <circle cx="70" cy="20" r="5" fill="#FB7185" />

        {/* Feet */}
        <path d="M52 122 L46 128 M52 122 L52 129 M52 122 L58 128" stroke="#F59E0B" strokeWidth="3.5" strokeLinecap="round" />
        <path d="M88 122 L82 128 M88 122 L88 129 M88 122 L94 128" stroke="#F59E0B" strokeWidth="3.5" strokeLinecap="round" />
      </svg>
    </motion.div>
  );
};

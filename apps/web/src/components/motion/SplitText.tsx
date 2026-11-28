'use client';

import { motion, type Variants } from 'motion/react';
import { EASE_OUT } from '@/lib/motion';

const container: Variants = {
  hidden: {},
  show: (custom: { delay: number; stagger: number }) => ({
    transition: { delayChildren: custom.delay, staggerChildren: custom.stagger },
  }),
};

const piece: Variants = {
  hidden: { y: '115%', rotate: 14 },
  show: { y: '0%', rotate: 0, transition: { duration: 1, ease: EASE_OUT } },
};

interface Props {
  text: string;
  by?: 'letter' | 'word';
  delay?: number;
  stagger?: number;
  className?: string;
  /** Faz cada letra pular quando o ponteiro passa por cima. */
  playful?: boolean;
}

export function SplitText({ text, by = 'word', delay = 0, stagger, className, playful }: Props) {
  const words = text.split(' ').filter(Boolean);

  return (
    <motion.span
      className={`split ${className ?? ''}`}
      variants={container}
      custom={{ delay, stagger: stagger ?? (by === 'letter' ? 0.045 : 0.07) }}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 0.3 }}
    >
      <span className="sr-only">{text}</span>
      {words.map((word, wordIndex) => (
        <span key={`${word}-${wordIndex}`} aria-hidden>
          <span className="split__mask">
            {by === 'word' ? (
              <motion.span className="split__piece" variants={piece}>
                {word}
              </motion.span>
            ) : (
              Array.from(word).map((letter, letterIndex) => (
                <motion.span key={letterIndex} className="split__piece" variants={piece}>
                  <motion.span
                    className="split__letter"
                    whileHover={playful ? { y: '-9%', rotate: letterIndex % 2 ? 9 : -9, color: 'var(--signal)' } : undefined}
                    transition={{ type: 'spring', stiffness: 500, damping: 9 }}
                  >
                    {letter}
                  </motion.span>
                </motion.span>
              ))
            )}
          </span>
          {wordIndex < words.length - 1 && ' '}
        </span>
      ))}
    </motion.span>
  );
}

'use client';

import { motion, useAnimationFrame, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform, useVelocity } from 'motion/react';
import { useRef } from 'react';

const wrap = (min: number, max: number, value: number) => {
  const range = max - min;
  return ((((value - min) % range) + range) % range) + min;
};

/** Faixa infinita que acelera, inclina e muda de sentido conforme a rolagem. */
export function VelocityMarquee({ children, speed = 3, className }: { children: React.ReactNode; speed?: number; className?: string }) {
  const reduced = useReducedMotion();
  const base = useMotionValue(0);
  const direction = useRef(1);
  const { scrollY } = useScroll();
  const velocity = useSpring(useVelocity(scrollY), { damping: 50, stiffness: 400 });
  const boost = useTransform(velocity, [-1000, 0, 1000], [-5, 0, 5], { clamp: false });
  const skewX = useTransform(velocity, [-3000, 3000], [12, -12]);
  const x = useTransform(base, (value) => `${wrap(-25, 0, value)}%`);

  useAnimationFrame((_, delta) => {
    if (reduced) return;
    const factor = boost.get();
    if (factor < -0.05) direction.current = -1;
    else if (factor > 0.05) direction.current = 1;
    base.set(base.get() - direction.current * speed * (Math.min(delta, 50) / 1000) * (1 + Math.abs(factor)));
  });

  return (
    <div className={`marquee ${className ?? ''}`}>
      <motion.div className="marquee__track" style={{ x, skewX: reduced ? 0 : skewX }}>
        {[0, 1, 2, 3].map((copy) => (
          <div className="marquee__group" key={copy} aria-hidden={copy > 0}>
            {children}
          </div>
        ))}
      </motion.div>
    </div>
  );
}

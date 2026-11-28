'use client';

import { motion, useScroll, useTransform, type MotionValue } from 'motion/react';
import { useRef } from 'react';
import type { Profile } from '@/lib/types';

function Word({ children, progress, range }: { children: string; progress: MotionValue<number>; range: [number, number] }) {
  const opacity = useTransform(progress, range, [0.12, 1]);
  const y = useTransform(progress, range, [14, 0]);
  return (
    <motion.span style={{ opacity, y }} className="about__word">
      {children}
    </motion.span>
  );
}

/** O texto "acende" palavra por palavra conforme a página rola. */
export function About({ profile }: { profile: Profile }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.9', 'end 0.55'] });
  const words = profile.about.split(/\s+/).filter(Boolean);

  return (
    <section className="about section" id="sobre">
      <div className="about__aside">
        <p className="eyebrow">(01) Sobre</p>
        {profile.photoUrl && (
          <motion.img
            className="about__photo"
            src={profile.photoUrl}
            alt={`Foto de ${profile.name}`}
            initial={{ clipPath: 'inset(100% 0 0 0)', rotate: -8, scale: 1.2 }}
            whileInView={{ clipPath: 'inset(0% 0 0 0)', rotate: -3, scale: 1 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
          />
        )}
      </div>
      <p className="about__text" ref={ref}>
        <span className="sr-only">{profile.about}</span>
        <span aria-hidden>
          {words.map((word, index) => (
            <span key={index}>
              <Word progress={scrollYProgress} range={[index / words.length, Math.min(1, (index + 4) / words.length)]}>
                {word}
              </Word>{' '}
            </span>
          ))}
        </span>
      </p>
    </section>
  );
}

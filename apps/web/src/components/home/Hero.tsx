'use client';

import { motion, useScroll, useTransform, type MotionStyle } from 'motion/react';
import { useRef } from 'react';
import { INTRO_DELAY } from '@/lib/motion';
import type { Profile } from '@/lib/types';
import { Magnetic } from '../motion/Magnetic';
import { SplitText } from '../motion/SplitText';
import { VelocityMarquee } from '../motion/VelocityMarquee';

function Sticker({ children, className, rotate, delay, bounds }: {
  children: React.ReactNode;
  className: string;
  rotate: number;
  delay: number;
  bounds: React.RefObject<HTMLElement | null>;
}) {
  return (
    <motion.div
      className={`sticker ${className}`}
      drag
      dragConstraints={bounds}
      dragElastic={0.22}
      dragTransition={{ bounceStiffness: 420, bounceDamping: 14 }}
      initial={{ scale: 0, rotate: rotate - 80 }}
      animate={{ scale: 1, rotate }}
      transition={{ type: 'spring', stiffness: 220, damping: 11, delay }}
      whileHover={{ scale: 1.08, rotate: -rotate }}
      whileDrag={{ scale: 1.16, rotate: rotate * 2.5 }}
      data-cursor="Arraste"
    >
      {children}
    </motion.div>
  );
}

export function Hero({ profile }: { profile: Profile }) {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const titleY = useTransform(scrollYProgress, [0, 1], [0, 220]);
  const badgeRotate = useTransform(scrollYProgress, [0, 1], [0, 540]);
  const stickersY = useTransform(scrollYProgress, [0, 1], [0, -180]);
  const [first, ...rest] = profile.name.split(' ');

  return (
    <section className="hero" ref={ref}>
      <div className="hero__top">
        <p className="eyebrow">
          <SplitText text={[profile.role, profile.location].filter(Boolean).join(' — ')} delay={INTRO_DELAY + 0.3} stagger={0.03} />
        </p>
        <p className="hero__headline">
          <SplitText text={profile.headline} delay={INTRO_DELAY + 0.45} />
        </p>
      </div>

      <motion.h1
        className="hero__title"
        style={{ y: titleY, '--longest': Math.max(first.length, rest.join(' ').length) } as MotionStyle}
      >
        <SplitText text={first} by="letter" delay={INTRO_DELAY} playful />
        {rest.length > 0 && <SplitText text={rest.join(' ')} by="letter" delay={INTRO_DELAY + 0.2} className="hero__surname" playful />}
      </motion.h1>

      <motion.div className="hero__stickers" style={{ y: stickersY }}>
        {profile.availability && (
          <Sticker className="sticker--status" rotate={-7} delay={INTRO_DELAY + 0.9} bounds={ref}>
            <b /> {profile.availability}
          </Sticker>
        )}
        <Sticker className="sticker--stack" rotate={9} delay={INTRO_DELAY + 1.05} bounds={ref}>
          {profile.skills.slice(0, 3).join(' + ') || 'Sistemas web'}
        </Sticker>
        <Sticker className="sticker--star" rotate={-14} delay={INTRO_DELAY + 1.2} bounds={ref}>
          ✺
        </Sticker>
      </motion.div>

      <div className="hero__bottom">
        <p className="hero__bio">{profile.shortBio}</p>
        <Magnetic strength={0.5}>
          <a href="#sistemas" className="badge" aria-label="Ir para os sistemas">
            <motion.svg viewBox="0 0 160 160" style={{ rotate: badgeRotate }} aria-hidden>
              <defs>
                <path id="badge-circle" d="M80 80 m-62 0 a62 62 0 1 1 124 0 a62 62 0 1 1 -124 0" />
              </defs>
              <text>
                <textPath href="#badge-circle" textLength="386">
                  ver os sistemas ✦ role para baixo ✦
                </textPath>
              </text>
            </motion.svg>
            <motion.span animate={{ y: [0, 9, 0] }} transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }} aria-hidden>
              ↓
            </motion.span>
          </a>
        </Magnetic>
      </div>

      <VelocityMarquee className="hero__marquee" speed={2.4}>
        <span>{profile.name}</span>
        <em>✺</em>
        <span className="outline">{profile.role}</span>
        <em>✺</em>
      </VelocityMarquee>
    </section>
  );
}

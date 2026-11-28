'use client';

import { motion, useScroll, useSpring } from 'motion/react';
import { useRef } from 'react';
import type { Experience } from '@/lib/types';
import { SplitText } from '../motion/SplitText';

export function Timeline({ experiences }: { experiences: Experience[] }) {
  const ref = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.75', 'end 0.6'] });
  const scaleY = useSpring(scrollYProgress, { stiffness: 120, damping: 24 });

  if (!experiences.length) return null;

  return (
    <section className="timeline section" id="trajetoria">
      <div className="timeline__title">
        <p className="eyebrow">(02) Trajetória</p>
        <h2 className="display">
          <SplitText text="Por onde" /> <SplitText text="passei" className="serif" delay={0.15} />
        </h2>
      </div>
      <ol ref={ref}>
        <motion.span className="timeline__line" style={{ scaleY }} aria-hidden />
        {experiences.map((item, index) => (
          <motion.li
            key={`${item.title}-${index}`}
            initial={{ opacity: 0, x: 130, rotate: 5 }}
            whileInView={{ opacity: 1, x: 0, rotate: 0 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{ type: 'spring', stiffness: 110, damping: 15 }}
          >
            <p className="eyebrow">{item.period}</p>
            <h3>{item.title}</h3>
            <p className="timeline__company">{item.company}</p>
            <p>{item.description}</p>
          </motion.li>
        ))}
      </ol>
    </section>
  );
}

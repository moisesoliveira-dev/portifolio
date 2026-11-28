'use client';

import { motion, useScroll, useTransform, type MotionValue } from 'motion/react';
import Link from 'next/link';
import { useRef } from 'react';
import type { Project } from '@/lib/types';
import { ProjectArt } from '../ProjectArt';
import { SplitText } from '../motion/SplitText';

function Card({ project, index, total, progress }: { project: Project; index: number; total: number; progress: MotionValue<number> }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'start start'] });
  const artScale = useTransform(scrollYProgress, [0, 1], [1.7, 1]);
  const entryRotate = useTransform(scrollYProgress, [0, 1], [index % 2 ? -9 : 9, 0]);
  const scale = useTransform(progress, [index / total, 1], [1, 1 - (total - 1 - index) * 0.06]);

  return (
    <div className="stack__slot" ref={ref}>
      <motion.article className="stack__card" style={{ scale, rotate: entryRotate, top: `${index * 22}px` }}>
        <div className="stack__info">
          <p className="eyebrow">
            {String(index + 1).padStart(2, '0')} — {project.category}
          </p>
          <h3>{project.title}</h3>
          <p>{project.summary}</p>
          <ul className="tags">
            {project.stack.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          <Link href={`/sistemas/${project.slug}`} className="pill">
            Abrir estudo do sistema <span aria-hidden>↗</span>
          </Link>
        </div>
        <Link href={`/sistemas/${project.slug}`} className="stack__art" data-cursor="Abrir" tabIndex={-1} aria-hidden>
          <motion.div style={{ scale: artScale }}>
            <ProjectArt project={project} />
          </motion.div>
        </Link>
      </motion.article>
    </div>
  );
}

export function FeaturedStack({ projects }: { projects: Project[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });

  if (!projects.length) return null;

  return (
    <section className="featured section" aria-labelledby="featured-title">
      <h2 className="display" id="featured-title">
        <SplitText text="Em" by="letter" /> <SplitText text="destaque" by="letter" delay={0.15} className="serif" />
      </h2>
      <div className="stack" ref={ref}>
        {projects.map((project, index) => (
          <Card key={project.id} project={project} index={index} total={projects.length} progress={scrollYProgress} />
        ))}
      </div>
    </section>
  );
}

'use client';

import { motion, useScroll, useTransform } from 'motion/react';
import Link from 'next/link';
import { useRef } from 'react';
import { EASE_OUT } from '@/lib/motion';
import type { Project } from '@/lib/types';
import { ProjectArt } from './ProjectArt';
import { Magnetic } from './motion/Magnetic';
import { SplitText } from './motion/SplitText';

function Parallax({ children, className }: { children: React.ReactNode; className: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], ['-12%', '12%']);
  const clipPath = useTransform(scrollYProgress, [0, 0.35], ['inset(0% 12% round 40px)', 'inset(0% 0% round 8px)']);

  return (
    <motion.div className={className} ref={ref} style={{ clipPath }}>
      <motion.div style={{ y, scale: 1.28 }}>{children}</motion.div>
    </motion.div>
  );
}

export function ProjectView({ project, next }: { project: Project; next: Project | null }) {
  const facts = [
    ['Ano', String(project.year)],
    ['Categoria', project.category],
    ['Meu papel', project.role],
    ['Situação', project.status],
  ].filter(([, value]) => value);

  return (
    <main className="case">
      <div className="case__head">
        <Link href="/#sistemas" className="case__back">
          ← todos os sistemas
        </Link>
        <h1>
          <SplitText text={project.title} delay={0.35} />
        </h1>
        <p className="case__summary">
          <SplitText text={project.summary} delay={0.6} stagger={0.025} />
        </p>
      </div>

      <motion.dl
        className="case__facts"
        initial="hidden"
        animate="show"
        variants={{ show: { transition: { staggerChildren: 0.09, delayChildren: 0.7 } } }}
      >
        {facts.map(([label, value]) => (
          <motion.div key={label} variants={{ hidden: { opacity: 0, y: 50 }, show: { opacity: 1, y: 0, transition: { duration: 0.8, ease: EASE_OUT } } }}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </motion.div>
        ))}
      </motion.dl>

      <Parallax className="case__cover">
        <ProjectArt project={project} />
      </Parallax>

      <section className="case__body section">
        <div className="case__side">
          <p className="eyebrow">Tecnologias</p>
          <ul className="tags">
            {project.stack.map((item, index) => (
              <motion.li
                key={item}
                initial={{ scale: 0, rotate: -25 }}
                whileInView={{ scale: 1, rotate: 0 }}
                viewport={{ once: true }}
                transition={{ type: 'spring', stiffness: 300, damping: 12, delay: index * 0.06 }}
              >
                {item}
              </motion.li>
            ))}
          </ul>
          <div className="case__links">
            {project.liveUrl && (
              <Magnetic>
                <a href={project.liveUrl} target="_blank" rel="noreferrer" className="pill pill--solid">
                  Acessar sistema ↗
                </a>
              </Magnetic>
            )}
            {project.repoUrl && (
              <Magnetic>
                <a href={project.repoUrl} target="_blank" rel="noreferrer" className="pill">
                  Ver código ↗
                </a>
              </Magnetic>
            )}
          </div>
        </div>
        <div className="case__text">
          {project.description
            .split(/\n\s*\n/)
            .filter(Boolean)
            .map((paragraph, index) => (
              <motion.p
                key={index}
                initial={{ opacity: 0, y: 70, skewY: 3 }}
                whileInView={{ opacity: 1, y: 0, skewY: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 1, ease: EASE_OUT }}
              >
                {paragraph}
              </motion.p>
            ))}
        </div>
      </section>

      {project.gallery.length > 0 && (
        <section className="case__gallery" aria-label="Telas do sistema">
          {project.gallery.map((src) => (
            <Parallax key={src} className="case__shot">
              <ProjectArt project={project} src={src} />
            </Parallax>
          ))}
        </section>
      )}

      {next && (
        <Link href={`/sistemas/${next.slug}`} className="case__next" data-cursor="Próximo">
          <span className="eyebrow">Próximo sistema</span>
          <motion.strong whileHover={{ x: 40, skewX: -8 }} transition={{ type: 'spring', stiffness: 200, damping: 12 }}>
            {next.title} →
          </motion.strong>
        </Link>
      )}
    </main>
  );
}

'use client';

import { AnimatePresence, motion, useMotionValue, useSpring, useTransform, useVelocity } from 'motion/react';
import Link from 'next/link';
import { useState } from 'react';
import { EASE_CURTAIN } from '@/lib/motion';
import type { Project } from '@/lib/types';
import { ProjectArt } from '../ProjectArt';
import { SplitText } from '../motion/SplitText';

const ALL = 'Todos';

export function ProjectIndex({ projects }: { projects: Project[] }) {
  const [filter, setFilter] = useState(ALL);
  const [hovered, setHovered] = useState<number | null>(null);

  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 150, damping: 18, mass: 0.6 });
  const springY = useSpring(y, { stiffness: 150, damping: 18, mass: 0.6 });
  // A janela de preview inclina conforme a velocidade do ponteiro.
  const tilt = useSpring(useTransform(useVelocity(springX), [-2200, 2200], [-18, 18]), { stiffness: 200, damping: 20 });

  const categories = [ALL, ...Array.from(new Set(projects.map((project) => project.category)))];
  const visible = filter === ALL ? projects : projects.filter((project) => project.category === filter);

  return (
    <section className="index section" id="sistemas">
      <div className="index__head">
        <h2 className="display">
          <SplitText text="Sistemas" by="letter" />
          <sup>{String(projects.length).padStart(2, '0')}</sup>
        </h2>
        {categories.length > 2 && (
          <div className="filters" role="group" aria-label="Filtrar por categoria">
            {categories.map((category) => (
              <button
                key={category}
                type="button"
                aria-pressed={filter === category}
                onClick={() => {
                  setFilter(category);
                  setHovered(null);
                }}
              >
                {filter === category && (
                  <motion.span layoutId="filter-pill" className="filters__pill" transition={{ type: 'spring', stiffness: 400, damping: 26 }} />
                )}
                <span>{category}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {projects.length === 0 ? (
        <p className="index__empty">Os primeiros sistemas estão sendo cadastrados.</p>
      ) : (
        <ul
          className="rows"
          data-cursor-hide
          onPointerMove={(event) => {
            x.set(event.clientX);
            y.set(event.clientY);
          }}
          onPointerEnter={(event) => {
            x.jump(event.clientX);
            y.jump(event.clientY);
          }}
          onPointerLeave={() => setHovered(null)}
        >
          <AnimatePresence mode="popLayout" initial={false}>
            {visible.map((project, index) => (
              <motion.li
                layout
                key={project.id}
                initial={{ opacity: 0, x: -80 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 80 }}
                transition={{ type: 'spring', stiffness: 220, damping: 26 }}
                onPointerEnter={() => setHovered(index)}
              >
                <Link href={`/sistemas/${project.slug}`} className="row">
                  <span className="row__thumb">
                    <ProjectArt project={project} />
                  </span>
                  <span className="row__title">{project.title}</span>
                  <span className="row__meta">
                    {project.category}
                    <br />
                    {project.year} · {project.status}
                  </span>
                </Link>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      )}

      <motion.div className="preview" style={{ x: springX, y: springY }} aria-hidden>
        <AnimatePresence>
          {hovered !== null && visible[hovered] && (
            <motion.div
              className="preview__anchor"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0 }}
              transition={{ duration: 0.45, ease: EASE_CURTAIN }}
            >
              <motion.div className="preview__window" style={{ rotate: tilt }}>
                <motion.div
                  className="preview__reel"
                  initial={false}
                  animate={{ y: `${hovered * -100}%` }}
                  transition={{ duration: 0.55, ease: EASE_CURTAIN }}
                >
                  {visible.map((project) => (
                    <div key={project.id} style={{ background: project.color }}>
                      <ProjectArt project={project} />
                    </div>
                  ))}
                </motion.div>
              </motion.div>
              <span className="preview__badge">Ver</span>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </section>
  );
}

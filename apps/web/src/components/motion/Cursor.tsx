'use client';

import { motion, useMotionValue, useSpring } from 'motion/react';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';

type State = { mode: 'idle' | 'link' | 'label' | 'hidden'; label: string };

/** Cursor que segue com mola. Elementos com data-cursor="Texto" viram um selo grande. */
export function Cursor() {
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const springX = useSpring(x, { stiffness: 520, damping: 38, mass: 0.6 });
  const springY = useSpring(y, { stiffness: 520, damping: 38, mass: 0.6 });
  const [enabled, setEnabled] = useState(false);
  const [state, setState] = useState<State>({ mode: 'idle', label: '' });
  const pathname = usePathname();

  useEffect(() => setState({ mode: 'idle', label: '' }), [pathname]);

  useEffect(() => {
    if (!window.matchMedia('(pointer: fine) and (prefers-reduced-motion: no-preference)').matches) return;
    setEnabled(true);

    const move = (event: PointerEvent) => {
      x.set(event.clientX);
      y.set(event.clientY);
    };
    const over = (event: PointerEvent) => {
      const target = event.target as Element;
      // Onde já existe um selo próprio seguindo o ponteiro (lista de sistemas), o cursor some.
      if (target.closest('[data-cursor-hide]') && window.innerWidth >= 900) return setState({ mode: 'hidden', label: '' });
      const labelled = target.closest<HTMLElement>('[data-cursor]');
      if (labelled) return setState({ mode: 'label', label: labelled.dataset.cursor ?? '' });
      setState({ mode: target.closest('a, button, input, textarea') ? 'link' : 'idle', label: '' });
    };

    window.addEventListener('pointermove', move);
    window.addEventListener('pointerover', over);
    return () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerover', over);
    };
  }, [x, y]);

  if (!enabled) return null;
  const size = { label: 104, link: 48, idle: 14, hidden: 0 }[state.mode];

  return (
    <motion.div className="cursor" data-mode={state.mode} style={{ x: springX, y: springY }} aria-hidden>
      <motion.div className="cursor__blob" animate={{ width: size, height: size }} transition={{ type: 'spring', stiffness: 380, damping: 24 }}>
        {state.mode === 'label' && (
          <motion.span key={state.label} initial={{ scale: 0, rotate: -35 }} animate={{ scale: 1, rotate: 0 }}>
            {state.label}
          </motion.span>
        )}
      </motion.div>
    </motion.div>
  );
}

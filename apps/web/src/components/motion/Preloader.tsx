'use client';

import { useLenis } from 'lenis/react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useState } from 'react';
import { EASE_CURTAIN } from '@/lib/motion';

const GREETINGS = ['Olá', 'Hello', 'Hola', 'Bonjour', 'Ciao', 'こんにちは', 'Hallo', 'E aí?'];
const SEEN_KEY = 'portfolio:intro';

export function Preloader() {
  const [index, setIndex] = useState(0);
  const [visible, setVisible] = useState(true);
  const [instant, setInstant] = useState(false);
  const lenis = useLenis();

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced || sessionStorage.getItem(SEEN_KEY)) {
      setInstant(true);
      setVisible(false);
    }
  }, []);

  useEffect(() => {
    if (!visible) {
      lenis?.start();
      return;
    }
    lenis?.stop();
    const last = index === GREETINGS.length - 1;
    const timer = window.setTimeout(
      () => {
        if (!last) return setIndex(index + 1);
        sessionStorage.setItem(SEEN_KEY, '1');
        setVisible(false);
      },
      index === 0 ? 650 : last ? 520 : 150,
    );
    return () => window.clearTimeout(timer);
  }, [index, visible, lenis]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className="preloader"
          aria-hidden
          exit={instant ? { opacity: 0, transition: { duration: 0 } } : { y: '-135vh' }}
          transition={{ duration: 1, ease: EASE_CURTAIN }}
        >
          <p>
            <span className="preloader__dot" />
            {GREETINGS[index]}
          </p>
          <svg viewBox="0 0 100 100" preserveAspectRatio="none">
            <motion.path
              initial={{ d: 'M0 0 L100 0 Q50 200 0 0' }}
              exit={{ d: 'M0 0 L100 0 Q50 0 0 0' }}
              transition={{ duration: 0.9, ease: EASE_CURTAIN, delay: 0.15 }}
            />
          </svg>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

'use client';

import { motion } from 'motion/react';
import { EASE_CURTAIN } from '@/lib/motion';

const COLUMNS = [0, 1, 2, 3, 4];

/** Transição entre páginas: colunas que sobem em cascata. Fica ao lado do conteúdo para não quebrar o sticky. */
export default function Template({ children }: { children: React.ReactNode }) {
  return (
    <>
      <div className="wipe" aria-hidden>
        {COLUMNS.map((column) => (
          <motion.i
            key={column}
            initial={{ scaleY: 1 }}
            animate={{ scaleY: 0 }}
            transition={{ duration: 0.75, delay: column * 0.07, ease: EASE_CURTAIN }}
          />
        ))}
      </div>
      {children}
    </>
  );
}

'use client';

import { motion, useMotionValue, useSpring } from 'motion/react';
import { useRef } from 'react';

export function Magnetic({ children, strength = 0.45 }: { children: React.ReactNode; strength?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 160, damping: 11, mass: 0.25 });
  const springY = useSpring(y, { stiffness: 160, damping: 11, mass: 0.25 });

  return (
    <motion.div
      ref={ref}
      className="magnetic"
      style={{ x: springX, y: springY }}
      onPointerMove={(event) => {
        if (event.pointerType !== 'mouse' || !ref.current) return;
        const box = ref.current.getBoundingClientRect();
        // Desconta o deslocamento atual para o centro não "fugir" do ponteiro.
        x.set((event.clientX - (box.left - springX.get() + box.width / 2)) * strength);
        y.set((event.clientY - (box.top - springY.get() + box.height / 2)) * strength);
      }}
      onPointerLeave={() => {
        x.set(0);
        y.set(0);
      }}
    >
      {children}
    </motion.div>
  );
}

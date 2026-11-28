'use client';

import { ReactLenis, useLenis } from 'lenis/react';
import { MotionConfig, useReducedMotion } from 'motion/react';
import { usePathname } from 'next/navigation';
import { useEffect } from 'react';

function ResetOnNavigate() {
  const pathname = usePathname();
  const lenis = useLenis();

  useEffect(() => {
    if (!window.location.hash) lenis?.scrollTo(0, { immediate: true, force: true });
  }, [pathname, lenis]);

  return null;
}

export function SmoothScroll({ children }: { children: React.ReactNode }) {
  const reduced = useReducedMotion();

  return (
    <MotionConfig reducedMotion="user">
      <ReactLenis root options={{ lerp: 0.085, anchors: true, smoothWheel: !reduced }}>
        <ResetOnNavigate />
        {children}
      </ReactLenis>
    </MotionConfig>
  );
}

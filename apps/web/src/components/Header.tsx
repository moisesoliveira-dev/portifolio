'use client';

import { useLenis } from 'lenis/react';
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'motion/react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { EASE_CURTAIN } from '@/lib/motion';
import type { Link as ProfileLink } from '@/lib/types';
import { Magnetic } from './motion/Magnetic';

const NAV = [
  { href: '/#sobre', label: 'Sobre' },
  { href: '/#sistemas', label: 'Sistemas' },
  { href: '/#trajetoria', label: 'Trajetória' },
  { href: '/#contato', label: 'Contato' },
];

export function Header({ name, links, hasTimeline }: { name: string; links: ProfileLink[]; hasTimeline: boolean }) {
  const nav = NAV.filter((item) => hasTimeline || item.href !== '/#trajetoria');
  const { scrollY, scrollYProgress } = useScroll();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const lenis = useLenis();

  useMotionValueEvent(scrollY, 'change', (value) => setScrolled(value > 220));
  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    if (!open) return;
    const close = (event: KeyboardEvent) => event.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', close);
    return () => window.removeEventListener('keydown', close);
  }, [open]);

  return (
    <>
      <motion.div className="progress" style={{ scaleX: scrollYProgress }} aria-hidden />

      <header className="header">
        <Link href="/" className="header__brand">
          <span>©</span> {name}
        </Link>
        <nav className="header__nav" aria-label="Principal">
          {nav.map((item) => (
            <Magnetic key={item.href} strength={0.35}>
              <Link href={item.href} className="roll">
                <span data-text={item.label}>{item.label}</span>
              </Link>
            </Magnetic>
          ))}
        </nav>
      </header>

      <motion.div
        className="menu-button"
        initial={false}
        animate={{ scale: scrolled || open ? 1 : 0, rotate: scrolled || open ? 0 : -120 }}
        transition={{ type: 'spring', stiffness: 260, damping: 18 }}
        data-open={open}
      >
        <Magnetic strength={0.6}>
          <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} aria-label={open ? 'Fechar menu' : 'Abrir menu'}>
            <i />
            <i />
          </button>
        </Magnetic>
      </motion.div>

      <AnimatePresence>
        {open && (
          <>
            <motion.div className="menu__shade" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(false)} />
            <motion.aside
              className="menu"
              data-lenis-prevent
              initial={{ x: 'calc(100% + 120px)' }}
              animate={{ x: 0 }}
              exit={{ x: 'calc(100% + 120px)' }}
              transition={{ duration: 0.8, ease: EASE_CURTAIN }}
            >
              <svg className="menu__curve" viewBox="0 0 100 1000" preserveAspectRatio="none" aria-hidden>
                <motion.path
                  initial={{ d: 'M100 0 L100 1000 Q-100 500 100 0' }}
                  animate={{ d: 'M100 0 L100 1000 Q100 500 100 0' }}
                  exit={{ d: 'M100 0 L100 1000 Q-100 500 100 0' }}
                  transition={{ duration: 1, ease: EASE_CURTAIN }}
                />
              </svg>
              <p className="eyebrow">Navegação</p>
              <ul>
                {[{ href: '/', label: 'Início' }, ...nav].map((item, index) => (
                  <motion.li
                    key={item.href}
                    initial={{ x: 140, rotate: 6 }}
                    animate={{ x: 0, rotate: 0 }}
                    exit={{ x: 140 }}
                    transition={{ duration: 0.8, delay: 0.05 * index, ease: EASE_CURTAIN }}
                  >
                    <Link
                      href={item.href}
                      onClick={() => {
                        setOpen(false);
                        if (item.href === '/' && pathname === '/') lenis?.scrollTo(0);
                      }}
                    >
                      {item.label}
                    </Link>
                  </motion.li>
                ))}
              </ul>
              <div className="menu__links">
                {links.map((link) => (
                  <a key={link.url} href={link.url} target="_blank" rel="noreferrer">
                    {link.label}
                  </a>
                ))}
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}

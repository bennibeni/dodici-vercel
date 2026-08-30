'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';
import { tonalities } from '../lib/musicData';
import { useAppState } from '../lib/store';

export default function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { key, selectKey, t } = useAppState();
  const isActive = (href: string) => pathname === href;

  return (
    <>
      <header className="topbar">
        <nav>
          <Link className={isActive('/lezione') ? 'active' : ''} href="/lezione">
            Lezione
          </Link>
          <Link className={isActive('/tastiera') ? 'active' : ''} href="/tastiera">
            Tastiera
          </Link>
        </nav>
        <Link className={'brand' + (isActive('/') ? ' active' : '')} href="/">
          <span>12</span>DODICI · Studio quotidiano delle tonalità
        </Link>
        <a className="reel" href={t.reelUrl} target="_blank" rel="noopener noreferrer">
          Reel {t.id} ↗
        </a>
      </header>
      <section className="keys" aria-label="Scegli la tonalità">
        {tonalities.map((x, i) => (
          <button className={i === key ? 'active' : ''} onClick={() => selectKey(i)} key={x.id}>
            <small>{x.id}</small>
            <strong>{x.short}</strong>
          </button>
        ))}
      </section>
      {children}
      <footer className="projects-footer">
        <a href="https://links-page-bennibeni.vercel.app/">&larr; All projects</a>
      </footer>
    </>
  );
}

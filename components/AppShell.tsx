'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';
import { useAppState } from '../lib/store';

export default function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { key, selectKey, t, mode, selectMode, availableTonalities } = useAppState();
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
        {t.reelUrl && <a className="reel" href={t.reelUrl} target="_blank" rel="noopener noreferrer">
          Reel {t.id} ↗
        </a>}
      </header>
      <div className="modeControls" role="group" aria-label="Modo della tonalità">
        <div className="seg">
          <button aria-pressed={mode === 'major'} className={mode === 'major' ? 'active' : ''}
            onClick={() => selectMode('major')}>Maggiore</button>
          <button aria-pressed={mode === 'naturalMinor'} className={mode === 'naturalMinor' ? 'active' : ''}
            onClick={() => selectMode('naturalMinor')}>Minore naturale</button>
        </div>
      </div>
      <section className="keys" aria-label="Scegli la tonalità">
        {availableTonalities.map((x, i) => (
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

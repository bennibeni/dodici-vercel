'use client';
import Image from 'next/image';
import Link from 'next/link';
import { useAppState } from '../lib/store';

export default function Home() {
  const { t } = useAppState();
  return (
    <main>
      <section className="heroBanner">
        <Image
          src="/og.png"
          alt="Dodici — Atlante interattivo delle tonalità maggiori"
          width={1731}
          height={909}
          priority
          className="heroBanner-img"
        />
      </section>
      <section className="hero">
        <div>
          <p className="eyebrow">
            ATLANTE INTERATTIVO · TONALITÀ {t.id}/12 · {t.short} MAGGIORE
          </p>
          <p className="intro">
            Scala, arpeggio e campo armonico. Segui le dita lentamente, ascolta ogni passaggio e poi
            mettiti alla prova senza guida.
          </p>
          <div className="heroCta">
            <Link href="/lezione" className="heroCta-primary">
              Inizia una lezione
            </Link>
            <Link href="/tastiera" className="heroCta-secondary">
              Mettiti alla prova →
            </Link>
          </div>
        </div>
        <div className="orbit">
          <span>{t.short}</span>
          <small>MAGGIORE</small>
        </div>
      </section>
    </main>
  );
}

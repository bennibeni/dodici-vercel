import { tonalities as baseTonalities, type Tonality } from './musicData';

/**
 * Diteggiatura alternativa per una singola tonalità.
 * Ogni campo è opzionale: se assente, per quella parte/mano resta valida
 * la diteggiatura "di base" già presente in `musicData.ts`.
 */
export type FingeringAlt = {
  /** Etichetta mostrata nell'UI per descrivere la variante. */
  label: string;
  scaleRH?: number[];
  scaleLH?: number[];
  arpeggioRH?: number[];
  arpeggioLH?: number[];
};

export type TonalityWithAlt = Tonality & { alt?: FingeringAlt[] };

/**
 * Alternative desunte dalla "Guida alla Diteggiatura" (fonte cartacea).
 *
 * Nota: l'app ha preso una strada indipendente rispetto sia ai reel
 * originali (Yasmim dos Reis, "12 dias 12 tonalidades") sia al testo di
 * questa guida — non sono quindi "correzioni" di un presunto errore, ma
 * varianti storiche/alternative da offrire come scelta a chi studia,
 * esattamente come nella guida stessa spesso convivono più diteggiature
 * ugualmente valide per la stessa tonalità.
 *
 * - scale su tasti neri: l'app usa spesso già la diteggiatura "opzionale"
 *   della guida (es. finale con 3 anziché 2); qui si offre l'altra
 *   opzione, anch'essa corretta secondo il testo.
 * - arpeggi, gruppo Mib/Lab/Do♯-Reb (MS): la guida indica 2-1-4-3 su
 *   un'ottava; l'app usa 2-1-4-2-1-4-2 su due ottave. Il valore qui
 *   proposto (2-1-4-3-1-4-3) estende la formula della guida con lo
 *   stesso criterio usato per gli altri due gruppi (Do/Sol/Fa e Re/La/
 *   Mi/Si/Fa♯, entrambi verificati contro l'app).
 * - arpeggio di Sib (MS): la guida assegna a Sib una formula propria
 *   (3-2-1-3), diversa da quella del gruppo Mib/Lab/Do♯ usata invece
 *   dall'app. Il reel mostra una terza variante ancora (un'ottava sola,
 *   5-2-1-2 in salita), che non è stata incorporata qui perché non
 *   compatibile con la struttura dati attuale (salita/discesa con le
 *   stesse dita invertite — vedi store.tsx).
 */
const altsById: Record<string, FingeringAlt[]> = {
  '01': [{ label: 'Arpeggio MS: variante 5-3-2-1 (invece di 5-4-2-1)', arpeggioLH: [5, 3, 2, 1, 3, 2, 1] }],
  '02': [{ label: 'Arpeggio MS: variante 5-3-2-1 (invece di 5-4-2-1)', arpeggioLH: [5, 3, 2, 1, 3, 2, 1] }],
  '12': [{ label: 'Arpeggio MS: variante 5-3-2-1 (invece di 5-4-2-1)', arpeggioLH: [5, 3, 2, 1, 3, 2, 1] }],

  '07': [{ label: 'Scala MS: finale 2 (invece di 4)', scaleLH: [4, 3, 2, 1, 3, 2, 1, 2] }],

  '08': [
    { label: 'Scala MD: rotazione standard, inizio 2', scaleRH: [2, 3, 1, 2, 3, 4, 1, 2] },
    { label: 'Scala MS: finale 2 (invece di 3)', scaleLH: [3, 2, 1, 4, 3, 2, 1, 2] },
    { label: 'Arpeggio MD: inizio 4 (invece di 2)', arpeggioRH: [4, 1, 2, 4, 1, 2, 4] },
    { label: 'Arpeggio MS: formula da guida 2-1-4-3 (l\'app usa 2-1-4-2-1-4-2) — da verificare', arpeggioLH: [2, 1, 4, 3, 1, 4, 3] },
  ],
  '09': [
    { label: 'Scala MD: formula da guida 2-3-1-2-3-1-2-3 (l\'app usa 3-4-1-2-3-1-2-3) — da verificare', scaleRH: [2, 3, 1, 2, 3, 1, 2, 3] },
    { label: 'Scala MS: finale 2 (invece di 3)', scaleLH: [3, 2, 1, 4, 3, 2, 1, 2] },
    { label: 'Arpeggio MD: inizio 4 (invece di 2)', arpeggioRH: [4, 1, 2, 4, 1, 2, 4] },
    { label: 'Arpeggio MS: formula da guida 2-1-4-3 (l\'app usa 2-1-4-2-1-4-2) — da verificare', arpeggioLH: [2, 1, 4, 3, 1, 4, 3] },
  ],
  '10': [
    { label: 'Scala MD: inizio 2 (invece di 3)', scaleRH: [2, 1, 2, 3, 4, 1, 2, 3] },
    { label: 'Scala MS: finale 2 (invece di 3)', scaleLH: [3, 2, 1, 4, 3, 2, 1, 2] },
    { label: 'Arpeggio MD: inizio 4 (invece di 2)', arpeggioRH: [4, 1, 2, 4, 1, 2, 4] },
    { label: 'Arpeggio MS: formula da guida 2-1-4-3 (l\'app usa 2-1-4-2-1-4-2) — da verificare', arpeggioLH: [2, 1, 4, 3, 1, 4, 3] },
  ],
  '11': [
    { label: 'Scala MD: inizio 4 (invece di 2)', scaleRH: [4, 1, 2, 3, 1, 2, 3, 4] },
    { label: 'Scala MS: finale 2 (invece di 3)', scaleLH: [3, 2, 1, 4, 3, 2, 1, 2] },
    { label: 'Arpeggio MD: inizio 4 (invece di 2)', arpeggioRH: [4, 1, 2, 4, 1, 2, 4] },
    { label: 'Arpeggio MS: formula propria da guida 3-2-1-3 (l\'app usa la formula del gruppo Mib/Lab/Do♯) — da verificare', arpeggioLH: [3, 2, 1, 3, 2, 1, 3] },
  ],
};

export const tonalitiesWithAlt: TonalityWithAlt[] = baseTonalities.map((t) => ({
  ...t,
  alt: altsById[t.id],
}));

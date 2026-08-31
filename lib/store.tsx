'use client';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { tonalitiesWithAlt, type TonalityWithAlt } from './musicData.alt';
import { computeMelodicPitches, computeUpDownPitches } from './music';
import { playMidiNotes, preloadPiano } from './piano';

export type Part = 'scale' | 'arpeggio' | 'harmony';
export type Hand = 'RH' | 'LH';
export type Octaves = 1 | 2;
type AltField = 'scaleRH' | 'scaleLH' | 'arpeggioRH' | 'arpeggioLH';

interface AppState {
  key: number;
  t: TonalityWithAlt;
  part: Part;
  hand: Hand;
  dir: 'up' | 'down';
  octaves: Octaves;
  altIndex: number | null;
  step: number;
  setStep: (s: number) => void;
  safeStep: number;
  playing: boolean;
  speed: number;
  lesson: {
    notes: string[];
    fingers: number[];
    pitches: number[];
    displayNotes: string[];
    displayFingers: number[];
  };
  active: string[];
  finger: number | null;
  setSpeed: (s: number) => void;
  setPlaying: (p: boolean) => void;
  setPart: (p: Part) => void;
  choose: (i: number) => void;
  selectKey: (i: number) => void;
  selectPart: (p: Part) => void;
  selectHand: (h: Hand) => void;
  selectDir: (d: 'up' | 'down') => void;
  selectOctaves: (o: Octaves) => void;
  selectAlt: (i: number | null) => void;
}

const AppContext = createContext<AppState | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [key, setKey] = useState(0);
  const [part, setPart] = useState<Part>('scale');
  const [hand, setHand] = useState<Hand>('RH');
  const [dir, setDir] = useState<'up' | 'down'>('up');
  const [octaves, setOctaves] = useState<Octaves>(2);
  const [altIndex, setAltIndex] = useState<number | null>(null);
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const t = tonalitiesWithAlt[key];

  const lesson = useMemo(() => {
    if (part === 'harmony') {
      const notes = t.harmony.map((c) => c.symbol);
      return { notes, fingers: [] as number[], pitches: [] as number[], displayNotes: notes, displayFingers: [] as number[] };
    }
    const notesFull = part === 'scale' ? t.scale : t.arpeggio;
    const baseFingersFull =
      part === 'scale' ? (hand === 'RH' ? t.scaleRH : t.scaleLH) : hand === 'RH' ? t.arpeggioRH : t.arpeggioLH;
    // Se per la tonalità/parte/mano corrente è selezionata una diteggiatura
    // alternativa (vedi musicData.alt.ts), sostituisce solo il campo
    // pertinente — le note restano sempre quelle "ufficiali" di t.scale/
    // t.arpeggio, cambia solo quale dito viene indicato.
    const altField: AltField =
      part === 'scale' ? (hand === 'RH' ? 'scaleRH' : 'scaleLH') : hand === 'RH' ? 'arpeggioRH' : 'arpeggioLH';
    const activeAlt = altIndex !== null ? t.alt?.[altIndex] : undefined;
    const fingersFull = activeAlt?.[altField] ?? baseFingersFull;

    if (part === 'arpeggio' && octaves === 1) {
      // Un'ottava sola: salita e discesa come un'unica sequenza continua
      // di 7 note (fondamentale-3ª-5ª-ottava-5ª-3ª-fondamentale), non due
      // modalità separate selezionabili con 'dir' — perché la discesa non
      // è garantito che sia lo specchio esatto della salita (per Sib, ad
      // es., i reel originali mostrano dita diverse in discesa).
      // Per ora, in assenza di dati di discesa verificati per le altre 11
      // tonalità, le dita di discesa restano lo specchio di quelle di
      // salita: se in futuro emerge una diteggiatura di discesa diversa e
      // confermata per una tonalità specifica, va aggiunta qui come
      // eccezione dedicata invece che dedotta per riflesso.
      const oneOctaveLen = 4;
      const upNotes = notesFull.slice(0, oneOctaveLen);
      const upFingers = fingersFull.slice(0, oneOctaveLen);
      const downNotes = [...upNotes].reverse().slice(1);
      const downFingers = [...upFingers].reverse().slice(1);
      const notesRaw = [...upNotes, ...downNotes];
      const fingersRaw = [...upFingers, ...downFingers];
      const pitches = computeUpDownPitches(notesRaw, oneOctaveLen - 1);
      return { notes: notesRaw, fingers: fingersRaw, pitches, displayNotes: notesRaw, displayFingers: fingersRaw };
    }

    const ascending = dir === 'up';
    const notes = ascending ? notesFull : [...notesFull].reverse();
    const fingers = ascending ? fingersFull : [...fingersFull].reverse();
    const pitches = computeMelodicPitches(notes, ascending);
    return { notes, fingers, pitches, displayNotes: notesFull, displayFingers: fingersFull };
  }, [t, part, hand, dir, octaves, altIndex]);

  const safeStep = Math.min(step, (part === 'harmony' ? t.harmony.length : lesson.notes.length) - 1);
  const active = part === 'harmony' ? t.harmony[safeStep].notes : [lesson.notes[safeStep]];
  const finger = part === 'harmony' ? null : lesson.fingers[safeStep];

  const choose = useCallback(
    (i: number) => {
      setPlaying(false);
      setStep(i);
      if (part === 'harmony') {
        const chordMidis = computeMelodicPitches(t.harmony[i].notes, true);
        playMidiNotes(chordMidis, { durationMs: 1800, velocity: 0.8 });
      } else {
        playMidiNotes([lesson.pitches[i]], { durationMs: 1200, velocity: 0.9 });
      }
    },
    [part, t, lesson],
  );

  // Warm the sample cache for whatever the current lesson needs, so the
  // first note/chord played after switching tonality or part isn't held up
  // by a real network fetch + decode round trip.
  useEffect(() => {
    const midis =
      part === 'harmony' ? t.harmony.flatMap((c) => computeMelodicPitches(c.notes, true)) : lesson.pitches;
    preloadPiano(midis);
  }, [t, part, lesson]);

  useEffect(() => {
    if (!playing) return;
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | null = null;
    (async () => {
      // Aspetta che la nota/accordo corrente sia stato davvero schedulato
      // prima di far partire il conto alla rovescia per il prossimo passo:
      // se si armasse subito, sulla primissima nota della sessione lo
      // sblocco dell'AudioContext + il decode del campione possono durare
      // più del gap tra due note, facendo partire la nota successiva prima
      // che la precedente abbia iniziato a suonare.
      if (part === 'harmony') {
        const chordMidis = computeMelodicPitches(t.harmony[step].notes, true);
        await playMidiNotes(chordMidis, { durationMs: 1800, velocity: 0.8 });
      } else {
        await playMidiNotes([lesson.pitches[step]], { durationMs: 1200, velocity: 0.9 });
      }
      if (cancelled) return;
      timer = setTimeout(
        () => (step === lesson.notes.length - 1 ? setPlaying(false) : setStep((x) => x + 1)),
        920 / speed,
      );
    })();
    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, [playing, step, speed, part, t, lesson]);

  const selectKey = useCallback((i: number) => {
    setKey(i);
    setStep(0);
    setPlaying(false);
    setAltIndex(null);
  }, []);
  const selectPart = useCallback((p: Part) => {
    setPart(p);
    setStep(0);
    setPlaying(false);
    setAltIndex(null);
  }, []);
  const selectHand = useCallback((h: Hand) => {
    setHand(h);
    setStep(0);
    setPlaying(false);
    setAltIndex(null);
  }, []);
  const selectDir = useCallback((d: 'up' | 'down') => {
    setDir(d);
    setStep(0);
    setPlaying(false);
  }, []);
  const selectOctaves = useCallback((o: Octaves) => {
    setOctaves(o);
    setStep(0);
    setPlaying(false);
  }, []);
  const selectAlt = useCallback((i: number | null) => {
    setAltIndex(i);
    setStep(0);
    setPlaying(false);
  }, []);

  const value: AppState = {
    key,
    t,
    part,
    hand,
    dir,
    octaves,
    altIndex,
    step,
    setStep,
    safeStep,
    playing,
    speed,
    lesson,
    active,
    finger,
    setSpeed,
    setPlaying,
    setPart,
    choose,
    selectKey,
    selectPart,
    selectHand,
    selectDir,
    selectOctaves,
    selectAlt,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useAppState() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useAppState must be used within an AppProvider');
  return ctx;
}

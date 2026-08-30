'use client';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { tonalities, type Tonality } from './musicData';
import { computeMelodicPitches } from './music';
import { playMidiNotes, preloadPiano } from './piano';

export type Part = 'scale' | 'arpeggio' | 'harmony';
export type Hand = 'RH' | 'LH';

interface AppState {
  key: number;
  t: Tonality;
  part: Part;
  hand: Hand;
  dir: 'up' | 'down';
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
}

const AppContext = createContext<AppState | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [key, setKey] = useState(0);
  const [part, setPart] = useState<Part>('scale');
  const [hand, setHand] = useState<Hand>('RH');
  const [dir, setDir] = useState<'up' | 'down'>('up');
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const t = tonalities[key];

  const lesson = useMemo(() => {
    if (part === 'harmony') {
      const notes = t.harmony.map((c) => c.symbol);
      return { notes, fingers: [] as number[], pitches: [] as number[], displayNotes: notes, displayFingers: [] as number[] };
    }
    const notesRaw = part === 'scale' ? t.scale : t.arpeggio;
    const fingersRaw =
      part === 'scale' ? (hand === 'RH' ? t.scaleRH : t.scaleLH) : hand === 'RH' ? t.arpeggioRH : t.arpeggioLH;
    const ascending = dir === 'up';
    const notes = ascending ? notesRaw : [...notesRaw].reverse();
    const fingers = ascending ? fingersRaw : [...fingersRaw].reverse();
    const pitches = computeMelodicPitches(notes, ascending);
    return { notes, fingers, pitches, displayNotes: notesRaw, displayFingers: fingersRaw };
  }, [t, part, hand, dir]);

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
    if (part === 'harmony') {
      const chordMidis = computeMelodicPitches(t.harmony[step].notes, true);
      playMidiNotes(chordMidis, { durationMs: 1800, velocity: 0.8 });
    } else {
      playMidiNotes([lesson.pitches[step]], { durationMs: 1200, velocity: 0.9 });
    }
    const timer = setTimeout(
      () => (step === lesson.notes.length - 1 ? setPlaying(false) : setStep((x) => x + 1)),
      920 / speed,
    );
    return () => clearTimeout(timer);
  }, [playing, step, speed, part, t, lesson]);

  const selectKey = useCallback((i: number) => {
    setKey(i);
    setStep(0);
    setPlaying(false);
  }, []);
  const selectPart = useCallback((p: Part) => {
    setPart(p);
    setStep(0);
    setPlaying(false);
  }, []);
  const selectHand = useCallback((h: Hand) => {
    setHand(h);
    setStep(0);
    setPlaying(false);
  }, []);
  const selectDir = useCallback((d: 'up' | 'down') => {
    setDir(d);
    setStep(0);
    setPlaying(false);
  }, []);

  const value: AppState = {
    key,
    t,
    part,
    hand,
    dir,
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
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useAppState() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useAppState must be used within an AppProvider');
  return ctx;
}

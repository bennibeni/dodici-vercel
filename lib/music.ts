export const flats: Record<string, string> = { Db: 'C#', Eb: 'D#', Gb: 'F#', Ab: 'G#', Bb: 'A#', Cb: 'B', Fb: 'E', 'E#': 'F', 'B#': 'C' };
export const it: Record<string, string> = {
  C: 'Do',
  D: 'Re',
  E: 'Mi',
  F: 'Fa',
  G: 'Sol',
  A: 'La',
  B: 'Si',
};
export const norm = (n: string) => flats[n] ?? n;
export type ChordInversion = 0 | 1 | 2 | 3;
export const inversionLabels = ['Fondamentale', '1° rivolto', '2° rivolto', '3° rivolto'] as const;
// Suggested closed-position seventh-chord fingerings, low to high.
// Reference: https://www.skoove.com/en/tools/piano-chords/cmaj7
export const chordFingerings = {
  RH: [[1, 2, 3, 5], [1, 2, 4, 5], [1, 2, 3, 5], [1, 2, 4, 5]],
  LH: [[5, 3, 2, 1], [5, 4, 2, 1], [5, 3, 2, 1], [5, 3, 2, 1]],
} as const;
export function invertChord(notes: string[], inversion: ChordInversion): string[] {
  return [...notes.slice(inversion), ...notes.slice(0, inversion)];
}
/** Preserve the root-position register: each inverted bass moves up one octave. */
export function chordPitches(notes: string[], inversion: ChordInversion): number[] {
  const root = computeMelodicPitches(notes, true);
  return [...root.slice(inversion), ...root.slice(0, inversion).map((pitch) => pitch + 12)];
}
/** Anchor chord roots to the ascending scale instead of restarting at C4 for each chord. */
export function harmonyPitches(chords: { notes: string[] }[], inversion: ChordInversion): number[][] {
  const roots = computeMelodicPitches(chords.map((chord) => chord.notes[0]), true);
  return chords.map((chord, i) => {
    const shift = roots[i] - (60 + semitoneOf(chord.notes[0]));
    return chordPitches(chord.notes, inversion).map((pitch) => pitch + shift);
  });
}
/** Flags the arrival of a thumb crossing in playback order, including changes of direction. */
export function thumbCrossings(pitches: number[], fingers: number[], hand: 'RH' | 'LH'): boolean[] {
  return pitches.map((pitch, i) => {
    if (i === 0 || pitch === pitches[i - 1]) return false;
    const previous = fingers[i - 1];
    const current = fingers[i];
    const thumbUnder = (pitch > pitches[i - 1]) === (hand === 'RH');
    return thumbUnder
      ? current === 1 && previous > 1
      : previous === 1 && current > 1;
  });
}
const SEMITONES: Record<string, number> = {
  C: 0,
  'C#': 1,
  D: 2,
  'D#': 3,
  E: 4,
  F: 5,
  'F#': 6,
  G: 7,
  'G#': 8,
  A: 9,
  'A#': 10,
  B: 11,
};
export const semitoneOf = (n: string) => SEMITONES[norm(n)];
/** Returns the given notes sorted low-to-high by pitch class (no octave concept). */
export const sortByPitch = (notes: string[]) => [...notes].sort((a, b) => semitoneOf(a) - semitoneOf(b));
export const pretty = (n: string) =>
  (it[n[0]] ?? n[0]) + (n.slice(1) === '#' ? '♯' : n.slice(1) === 'b' ? '♭' : '');
/** Converts a chord symbol's root letter to Italian solfège, keeping the quality suffix intact (e.g. "Cmaj7" -> "Domaj7", "Bm7(b5)" -> "Sim7(b5)"). */
export function prettyChord(symbol: string): string {
  const m = symbol.match(/^([A-G])([#b]?)(.*)$/);
  if (!m) return symbol;
  const [, letter, accidental, rest] = m;
  return pretty(letter + accidental) + rest;
}
const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];
/** Returns the roman-numeral scale degree (I-VII) of a note within a tonality's scale. */
export function degreeOf(note: string, scale: string[]): string {
  const idx = scale.findIndex((s) => norm(s) === norm(note));
  return ROMAN[idx % 7] ?? '';
}
export const whites = [
  'C', 'D', 'E', 'F', 'G', 'A', 'B',
  'C', 'D', 'E', 'F', 'G', 'A', 'B',
  'C', 'D', 'E', 'F', 'G', 'A', 'B',
];
export const blacks = [
  ['C#', 4.76],
  ['D#', 9.52],
  ['F#', 19.05],
  ['G#', 23.81],
  ['A#', 28.57],
  ['C#', 38.1],
  ['D#', 42.86],
  ['F#', 52.38],
  ['G#', 57.14],
  ['A#', 61.9],
  ['C#', 71.43],
  ['D#', 76.19],
  ['F#', 85.71],
  ['G#', 90.48],
  ['A#', 95.24],
] as const;
/**
 * Given a melodic sequence already ordered the way it will be played (ascending
 * pitch-class order for an "up" scale/arpeggio, or already-reversed for "down"),
 * return the absolute MIDI note for each entry so the pitch actually rises (or
 * falls) monotonically across octaves instead of collapsing every occurrence of
 * a note name into the same octave.
 */
export function computeMelodicPitches(notes: string[], ascending: boolean): number[] {
  if (notes.length === 0) return [];
  const base = 60; // middle C reference, matches previous single-octave behavior for the first note
  const pitches = [base + semitoneOf(notes[0])];
  for (let i = 1; i < notes.length; i++) {
    const prevOctave = Math.floor((pitches[i - 1] - base) / 12);
    let candidate = base + prevOctave * 12 + semitoneOf(notes[i]);
    if (ascending) {
      while (candidate <= pitches[i - 1]) candidate += 12;
    } else {
      while (candidate >= pitches[i - 1]) candidate -= 12;
    }
    pitches.push(candidate);
  }
  return pitches;
}

/**
 * Like computeMelodicPitches, but for a sequence that ascends through
 * `turnIndex` (inclusive) and then descends for the remaining notes —
 * e.g. a one-octave arpeggio played up and back down in a single pass,
 * where the note at `turnIndex` is the top of the phrase and is not
 * repeated.
 */
export function computeUpDownPitches(notes: string[], turnIndex: number): number[] {
  if (notes.length === 0) return [];
  const base = 60;
  const pitches = [base + semitoneOf(notes[0])];
  for (let i = 1; i < notes.length; i++) {
    const ascending = i <= turnIndex;
    const prevOctave = Math.floor((pitches[i - 1] - base) / 12);
    let candidate = base + prevOctave * 12 + semitoneOf(notes[i]);
    if (ascending) {
      while (candidate <= pitches[i - 1]) candidate += 12;
    } else {
      while (candidate >= pitches[i - 1]) candidate -= 12;
    }
    pitches.push(candidate);
  }
  return pitches;
}

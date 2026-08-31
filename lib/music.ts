export const flats: Record<string, string> = { Db: 'C#', Eb: 'D#', Gb: 'F#', Ab: 'G#', Bb: 'A#' };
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

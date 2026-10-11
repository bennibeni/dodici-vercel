import { pretty, prettyChord } from '../lib/music';

const whiteOffsets = [0, 2, 4, 5, 7, 9, 11];
const whiteNames = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
const blackKeys = [[1, 1], [3, 2], [6, 4], [8, 5], [10, 6]];

export function ChordKeyboard({ notes, pitches, symbol, fingers, octaves = 3 }: {
  notes: string[];
  octaves?: number;
  pitches: number[];
  symbol: string;
  fingers?: readonly number[];
}) {
  // Use the same absolute pitches as chord playback; highlight each voice only once.
  const active = new Map(pitches.map((pitch, i) => [pitch, pretty(notes[i])]));
  const activeFingers = new Map(pitches.map((pitch, i) => [pitch, fingers?.[i]]));
  const description = notes.map((note, i) =>
    `${pretty(note)}${fingers?.[i] ? `, dito ${fingers[i]}` : ''}`).join('; ');
  return (
    <div className="chordKeyboardScroll">
      <svg className="chordKeyboard" viewBox={`0 0 ${(octaves * 7 + 1) * 40} 180`} role="img"
        aria-label={`Tastiera di ${octaves} ottave, ${prettyChord(symbol)}: ${description}`}>
        <title>{prettyChord(symbol)} — {description}</title>
        {Array.from({ length: octaves * 7 + 1 }, (_, i) => {
          const octave = Math.floor(i / 7);
          const pitch = 60 + octave * 12 + whiteOffsets[i % 7];
          const label = active.get(pitch);
          return (
            <g key={pitch} className={`chordKey chordKeyWhite${label ? ' selected' : ''}`}>
              <rect x={i * 40} y={1} width={40} height={178} rx={3} />
              {activeFingers.get(pitch) && <text className="chordFinger" x={i * 40 + 20} y={133}>{activeFingers.get(pitch)}</text>}
              <text x={i * 40 + 20} y={155}>{label ?? pretty(whiteNames[i % 7])}</text>
              {i % 7 === 0 && <text className="octaveLabel" x={i * 40 + 20} y={172}>Do{4 + octave}</text>}
            </g>
          );
        })}
        {Array.from({ length: octaves }, (_, i) => i).flatMap((octave) => blackKeys.map(([offset, boundary]) => {
          const pitch = 60 + octave * 12 + offset;
          const label = active.get(pitch);
          const x = (octave * 7 + boundary) * 40;
          return (
            <g key={pitch} className={`chordKey chordKeyBlack${label ? ' selected' : ''}`}>
              <rect x={x - 13} y={1} width={26} height={108} rx={3} />
              {activeFingers.get(pitch) && <text className="chordFinger" x={x} y={66}>{activeFingers.get(pitch)}</text>}
              {label && <text x={x} y={91}>{label}</text>}
            </g>
          );
        }))}
      </svg>
    </div>
  );
}

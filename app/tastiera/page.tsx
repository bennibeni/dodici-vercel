'use client';
import { useState } from 'react';
import { HandDiagram } from '../../components/HandDiagram';
import { blacks, degreeOf, it, norm, pretty, prettyChord, semitoneOf, whites } from '../../lib/music';
import { playMidiNotes } from '../../lib/piano';
import { useAppState } from '../../lib/store';
import type { Hand } from '../../lib/store';
import type { Tonality } from '../../lib/musicData';

type Flash = 'correct' | 'wrong' | null;
type Part = 'scale' | 'arpeggio' | 'harmony';

function midiFor(letter: string, octave: number) {
  return 60 + octave * 12 + semitoneOf(letter);
}

export default function Tastiera() {
  const { t, part, hand, lesson } = useAppState();

  return (
    <section className="keyboardSection">
      <div className="copy">
        <p className="eyebrow">GUIDA INTERATTIVA</p>
        <h2>Mettiti alla prova.</h2>
        <p>Suona sulla tastiera la sequenza che stai studiando in Lezione. Le note sbagliate vengono segnalate.</p>
      </div>
      {/* Keying on tonality/part/hand remounts this fresh on change, resetting
          the test naturally instead of syncing it via an effect. */}
      <TestKeyboard
        key={`${t.name}-${part}-${hand}`}
        t={t}
        part={part}
        hand={hand}
        lesson={lesson}
      />
    </section>
  );
}

function TestKeyboard({
  t,
  part,
  hand,
  lesson,
}: {
  t: Tonality;
  part: Part;
  hand: Hand;
  lesson: { notes: string[]; fingers: number[] };
}) {
  const [testIndex, setTestIndex] = useState(0);
  const [found, setFound] = useState<Set<string>>(new Set());
  const [mistakes, setMistakes] = useState(0);
  const [completed, setCompleted] = useState(false);
  const [flash, setFlash] = useState<{ key: string; kind: Flash }>({ key: '', kind: null });

  const rawLength = part === 'harmony' ? t.harmony.length : lesson.notes.length;
  // La sequenza va sempre quizzata per intero: anche quando l'ultima nota
  // condivide il grado della prima (I grado di partenza e di arrivo per
  // scale e arpeggi), è comunque un tasto fisicamente diverso (un'ottava
  // sopra/sotto) e va suonato esplicitamente per completare l'esercizio.
  const sequenceLength = rawLength;

  const expected: Set<string> =
    part === 'harmony'
      ? new Set(t.harmony[Math.min(testIndex, t.harmony.length - 1)].notes.map(norm))
      : new Set([norm(lesson.notes[Math.min(testIndex, sequenceLength - 1)])]);

  const currentFinger = part === 'harmony' ? null : lesson.fingers[Math.min(testIndex, sequenceLength - 1)];

  function advanceOrComplete() {
    setTestIndex((i) => {
      if (i >= sequenceLength - 1) {
        setCompleted(true);
        return i;
      }
      setFound(new Set());
      return i + 1;
    });
  }

  function handleKeyClick(letter: string, octave: number, keyId: string) {
    if (completed) return;
    const n = norm(letter);
    playMidiNotes([midiFor(letter, octave)], { durationMs: 900, velocity: 0.9 });

    if (part === 'harmony') {
      if (expected.has(n)) {
        if (!found.has(n)) {
          const next = new Set(found);
          next.add(n);
          setFound(next);
          setFlash({ key: keyId, kind: 'correct' });
          if (next.size === expected.size) {
            window.setTimeout(advanceOrComplete, 500);
          }
        }
      } else {
        setMistakes((m) => m + 1);
        setFlash({ key: keyId, kind: 'wrong' });
      }
    } else {
      if (n === [...expected][0]) {
        setFlash({ key: keyId, kind: 'correct' });
        window.setTimeout(advanceOrComplete, 350);
      } else {
        setMistakes((m) => m + 1);
        setFlash({ key: keyId, kind: 'wrong' });
      }
    }
    window.setTimeout(() => setFlash((f) => (f.key === keyId ? { key: '', kind: null } : f)), 450);
  }

  function restart() {
    setTestIndex(0);
    setFound(new Set());
    setMistakes(0);
    setCompleted(false);
  }

  const promptText =
    part === 'harmony'
      ? `Suona l'accordo di ${t.harmony[testIndex]?.degree ?? ''} grado — ${prettyChord(t.harmony[testIndex]?.symbol ?? '')} (${found.size}/${expected.size} note trovate)`
      : `Suona il ${degreeOf(lesson.notes[testIndex] ?? '', t.scale)} grado di ${t.short}`;

  return (
    <>
      <div className="testPanel">
        {!completed ? (
          <>
            <div className="testPrompt">
              <span className="testPrompt-step">
                Passo {testIndex + 1} di {sequenceLength}
              </span>
              <strong>{promptText}</strong>
              {currentFinger && (
                <div className="handWrap">
                  <HandDiagram hand={hand} finger={currentFinger} />
                  <span>Dito {currentFinger}</span>
                </div>
              )}
            </div>
            <span className="testMistakes">Errori: {mistakes}</span>
          </>
        ) : (
          <div className="testDone">
            <strong>Completato! 🎉</strong>
            <span>Errori totali: {mistakes}</span>
            <button onClick={restart}>Ricomincia</button>
          </div>
        )}
      </div>

      <div className="keyboardScroll">
        <div className="keyboard">
        {whites.map((n, i) => {
          const keyId = `w${i}`;
          const octave = Math.floor(i / 7);
          const isFlashCorrect = flash.key === keyId && flash.kind === 'correct';
          const isFlashWrong = flash.key === keyId && flash.kind === 'wrong';
          const isFound = part === 'harmony' && found.has(norm(n));
          return (
            <button
              key={n + i}
              className={'white ' + (isFlashCorrect || isFound ? 'lit ' : '') + (isFlashWrong ? 'wrongKey' : '')}
              onClick={() => handleKeyClick(n, octave, keyId)}
            >
              <span>{it[n]}</span>
            </button>
          );
        })}
        {blacks.map(([n, left], i) => {
          const keyId = `b${i}`;
          const octave = Math.floor(i / 5);
          const isFlashCorrect = flash.key === keyId && flash.kind === 'correct';
          const isFlashWrong = flash.key === keyId && flash.kind === 'wrong';
          const isFound = part === 'harmony' && found.has(norm(n));
          return (
            <button
              key={n + i}
              style={{ left: `${left}%` }}
              className={'black ' + (isFlashCorrect || isFound ? 'lit ' : '') + (isFlashWrong ? 'wrongKey' : '')}
              onClick={() => handleKeyClick(n, octave, keyId)}
            >
              <span>{pretty(n)}</span>
            </button>
          );
        })}
        </div>
      </div>
    </>
  );
}

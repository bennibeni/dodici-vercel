'use client';
import { HandDiagram } from '../../components/HandDiagram';
import { pretty, prettyChord, sortByPitch } from '../../lib/music';
import { useAppState } from '../../lib/store';

export default function Lezione() {
  const {
    t,
    part,
    selectPart,
    hand,
    selectHand,
    dir,
    selectDir,
    octaves,
    selectOctaves,
    altIndex,
    selectAlt,
    speed,
    setSpeed,
    lesson,
    safeStep,
    finger,
    choose,
    playing,
    setPlaying,
    setStep,
  } = useAppState();

  // Alternative di diteggiatura (da musicData.alt.ts) pertinenti alla
  // combinazione parte+mano corrente — solo quelle che definiscono
  // effettivamente il campo giusto (scaleRH/scaleLH/arpeggioRH/arpeggioLH).
  const altField =
    part === 'scale' ? (hand === 'RH' ? 'scaleRH' : 'scaleLH') : hand === 'RH' ? 'arpeggioRH' : 'arpeggioLH';
  const relevantAlts = (t.alt ?? [])
    .map((a, i) => ({ i, a }))
    .filter(({ a }) => a[altField] !== undefined);

  return (
    <section className="lesson">
      <div className="lessonHead">
        <div>
          <p className="eyebrow">{t.accidentals}</p>
          <h2>{t.name}</h2>
        </div>
        <div className="tabs">
          {(
            [
              ['scale', 'Scala'],
              ['arpeggio', 'Arpeggio'],
              ['harmony', 'Campo armonico'],
            ] as const
          ).map(([v, l]) => (
            <button className={part === v ? 'active' : ''} onClick={() => selectPart(v)} key={v}>
              {l}
            </button>
          ))}
        </div>
      </div>

      <div className="controls">
        {part !== 'harmony' && (
          <>
            <div className="seg">
              <button className={hand === 'LH' ? 'active' : ''} onClick={() => selectHand('LH')}>
                Mano sinistra
              </button>
              <button className={hand === 'RH' ? 'active' : ''} onClick={() => selectHand('RH')}>
                Mano destra
              </button>
            </div>
            {!(part === 'arpeggio' && octaves === 1) && (
              <div className="seg">
                <button className={dir === 'up' ? 'active' : ''} onClick={() => selectDir('up')}>
                  ↑ Salita
                </button>
                <button className={dir === 'down' ? 'active' : ''} onClick={() => selectDir('down')}>
                  ↓ Discesa
                </button>
              </div>
            )}
            {part === 'arpeggio' && (
              <div className="seg">
                <button className={octaves === 1 ? 'active' : ''} onClick={() => selectOctaves(1)}>
                  1 ottava
                </button>
                <button className={octaves === 2 ? 'active' : ''} onClick={() => selectOctaves(2)}>
                  2 ottave
                </button>
              </div>
            )}
            {relevantAlts.length > 0 && (
              <div className="seg">
                <button className={altIndex === null ? 'active' : ''} onClick={() => selectAlt(null)}>
                  Standard
                </button>
                {relevantAlts.map(({ i, a }) => (
                  <button key={i} className={altIndex === i ? 'active' : ''} onClick={() => selectAlt(i)}>
                    {a.label}
                  </button>
                ))}
              </div>
            )}
          </>
        )}
        <label>
          Velocità{' '}
          <select value={speed} onChange={(e) => setSpeed(+e.target.value)}>
            <option value=".5">0,5×</option>
            <option value=".75">0,75×</option>
            <option value="1">1×</option>
          </select>
        </label>
      </div>

      {part === 'harmony' ? (
        <div className="practice">
          <div className="activeChordNotes">
            <span className="activeChordNotes-label">{prettyChord(t.harmony[safeStep].symbol)}</span>
            <strong>{sortByPitch(t.harmony[safeStep].notes).map(pretty).join(' · ')}</strong>
          </div>
          <div className="chords">
            {t.harmony.map((c, i) => (
              <button className={safeStep === i ? 'active' : ''} onClick={() => choose(i)} key={c.degree}>
                <small>{c.degree} grado</small>
                <strong>{prettyChord(c.symbol)}</strong>
                <span>{c.notes.map(pretty).join(' · ')}</span>
              </button>
            ))}
          </div>
          <div className="transport">
            <button disabled={!safeStep} onClick={() => choose(safeStep - 1)}>
              ← Precedente
            </button>
            <button
              className="play"
              onClick={() => {
                if (!playing && safeStep === lesson.notes.length - 1) setStep(0);
                setPlaying(!playing);
              }}
            >
              {playing ? 'Pausa' : '▶ Riproduci in sequenza'}
            </button>
            <button disabled={safeStep === lesson.notes.length - 1} onClick={() => choose(safeStep + 1)}>
              Successivo →
            </button>
          </div>
        </div>
      ) : (
        <div className="practice">
          <div className="current">
            <p>Passaggio {safeStep + 1} di {lesson.notes.length}</p>
            <strong>{pretty(lesson.notes[safeStep])}</strong>
            {finger && (
              <div className={'handWrap' + (hand === 'RH' ? ' handWrap-reverse' : '')}>
                <HandDiagram hand={hand} finger={finger} />
                <span>Dito {finger}</span>
              </div>
            )}
          </div>
          <div className="sequence">
            {lesson.displayNotes.map((n, di) => {
              const isUpDownArpeggio = part === 'arpeggio' && octaves === 1;
              const si = isUpDownArpeggio || dir === 'up' ? di : lesson.displayNotes.length - 1 - di;
              return (
                <button className={si === safeStep ? 'active' : ''} onClick={() => choose(si)} key={n + di}>
                  <small>{di + 1}</small>
                  {pretty(n)}
                  <span>{lesson.displayFingers[di]}</span>
                </button>
              );
            })}
          </div>
          <div className="transport">
            <button disabled={!safeStep} onClick={() => choose(safeStep - 1)}>
              ← Precedente
            </button>
            <button
              className="play"
              onClick={() => {
                if (!playing && safeStep === lesson.notes.length - 1) setStep(0);
                setPlaying(!playing);
              }}
            >
              {playing ? 'Pausa' : '▶ Riproduci lentamente'}
            </button>
            <button disabled={safeStep === lesson.notes.length - 1} onClick={() => choose(safeStep + 1)}>
              Successivo →
            </button>
          </div>
        </div>
      )}
    </section>
  );
}

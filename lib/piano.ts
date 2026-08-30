'use client';
import { createSampleEngine, getOrCreateAudioContext } from './audio-engine';

let engine: ReturnType<typeof createSampleEngine> | null = null;
let pipelineWarmed = false;
let firstPlaybackScheduled = false;

function getEngine() {
  if (!engine) {
    engine = createSampleEngine({
      sampleBasePath: '/samples/piano',
      ext: 'wav',
      maxVoices: 32,
    });
  }
  return engine;
}

// The very first sound scheduled on a freshly-unlocked AudioContext can start
// late or sound clipped while the browser's audio hardware/driver spins up —
// a well-known Web Audio quirk, not specific to this app (every note after
// the first is fine because the pipeline is already warm by then). Playing a
// silent one-sample buffer immediately after unlocking forces that spin-up to
// happen right away, before any real note is scheduled.
function primeAudioPipeline() {
  const ctx = getOrCreateAudioContext();
  if (!ctx) return;
  try {
    const buffer = ctx.createBuffer(1, 1, ctx.sampleRate);
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.connect(ctx.destination);
    source.start(0);
  } catch {
    // Best-effort priming only — a failure here just means we fall back to
    // the browser's normal (slightly rougher) first-sound behavior.
  }
}

/**
 * Plays one or more MIDI notes at once (a single melody note, or every note
 * of a chord in sync via a shared `startAt`). Fire-and-forget from the
 * caller's point of view — errors are swallowed so a missing/failed sample
 * never breaks the UI interaction that triggered it.
 */
export function playMidiNotes(
  midis: number[],
  opts: { durationMs?: number; velocity?: number } = {},
) {
  const { durationMs = 1200, velocity = 0.9 } = opts;
  const eng = getEngine();
  void (async () => {
    try {
      await eng.unlock();
      if (!pipelineWarmed) {
        pipelineWarmed = true;
        primeAudioPipeline();
      }
      // Give only the very first note(s) of the whole session a small head
      // start so they land after the pipeline has actually spun up, instead
      // of racing it at t=0.
      const headStart = firstPlaybackScheduled ? 0 : 0.08;
      firstPlaybackScheduled = true;
      const startAt = eng.now() + headStart;
      await Promise.all(midis.map((m) => eng.playNote(m, { durationMs, velocity, startAt })));
    } catch {
      // Missing sample or decode failure: fail silently, nothing to recover here.
    }
  })();
}

/** Warms the sample cache for the given MIDI notes ahead of playback. */
export function preloadPiano(midis: number[]) {
  return getEngine().preload(midis);
}

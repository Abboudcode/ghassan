import * as Speech from 'expo-speech';

/**
 * Ghassan's teacher voice — deliberately VERY slow.
 *
 * This is a teaching app for toddlers, so speech is band-aware:
 * the younger the child, the slower the voice and the more the
 * word is repeated, teacher-style.
 *
 * Rates by age band (expo-speech rate: 1.0 = normal speaking speed):
 *   1–2 years → 0.55 (very slow, word repeated in a 3-part sequence)
 *   2–3 years → 0.68 (slow, word said then repeated once)
 *   3–4 years → 0.78 (gentle teaching pace, single utterance)
 * Default before a band is chosen: 0.6.
 */

const TEACHER_PITCH = 1.1; // warm teacher voice
const TEACHER_LANGUAGE = 'en-US';

let currentRate = 0.6;
let currentBandMinAge = 1;

/** Rate for a band, given by the band's minimum age (1, 2 or 3). */
export function rateForBand(minAge: number): number {
  if (minAge <= 1) return 0.55;
  if (minAge === 2) return 0.68;
  return 0.78;
}

/**
 * Set the teaching voice for the currently selected age band.
 * Call this whenever the age band changes (and once on mount) so
 * ALL speech — learn cards, game questions and feedback — uses
 * that band's slow rate.
 */
export function setTeachingBand(minAge: number): void {
  currentBandMinAge = minAge;
  currentRate = rateForBand(minAge);
}

export function getTeachingRate(): number {
  return currentRate;
}

function options() {
  return { rate: currentRate, pitch: TEACHER_PITCH, language: TEACHER_LANGUAGE };
}

/** Speak a word/phrase aloud for the child, slowly, at the current band rate. Stops anything already speaking first. */
export function speak(text: string): void {
  try {
    Speech.stop();
    Speech.speak(text, options());
  } catch {
    // Speech is best-effort — the visual card still teaches if audio is unavailable.
  }
}

/**
 * Speak several parts in order as ONE teaching sequence.
 * Stops once at the start, then queues each part with Speech.speak
 * WITHOUT stopping between them — expo-speech plays queued utterances
 * back to back, so the child hears natural pauses between the parts.
 */
export function speakSequence(parts: string[]): void {
  const clean = parts.map((p) => p.trim()).filter((p) => p.length > 0);
  if (clean.length === 0) return;
  try {
    Speech.stop();
    for (const part of clean) {
      Speech.speak(part, options());
    }
  } catch {
    // best-effort, as above
  }
}

export function stopSpeaking(): void {
  try {
    Speech.stop();
  } catch {
    // ignore
  }
}

export interface TeachableItem {
  name: string;
  speak?: string;
  subtitle?: string;
  count?: number;
}

/**
 * Speak a learn-card item the teaching way, for the given band
 * (bandMinAge = the band's minimum age: 1, 2 or 3).
 *
 * 1–2: a slow 3-part sequence — the word alone, then
 *      "Say it with me. <word>.", then the sound/subtitle sentence
 *      ("Lion. Roar!"). The repetition is the teaching.
 * 2–3: the full word + sound once, then the word repeated once.
 * 3–4: a single utterance at the (still slow) 3–4 rate.
 * Numbers keep their spoken counting as one slow utterance.
 */
export function speakItemTeaching(item: TeachableItem, bandMinAge: number): void {
  setTeachingBand(bandMinAge);
  const { name } = item;
  const fullText = item.speak ?? (item.subtitle ? `${name}. ${item.subtitle}` : name);

  // Numbers: the counting utterance ("3. Let's count: 1, 2, 3") stays whole.
  if (typeof item.count === 'number') {
    speak(fullText);
    return;
  }

  if (bandMinAge <= 1) {
    const soundPart = item.subtitle ? `${name}. ${item.subtitle}` : name;
    speakSequence([`${name}.`, `Say it with me. ${name}.`, soundPart]);
    return;
  }

  if (bandMinAge === 2) {
    speakSequence([fullText, `${name}.`]);
    return;
  }

  speak(fullText);
}

/**
 * Backwards-compatible single-item speaker for other callers:
 * one slow utterance at the current band rate.
 */
export function speakItem(name: string, speakText?: string, subtitle?: string): void {
  speak(speakText ?? (subtitle ? `${name}. ${subtitle}` : name));
}

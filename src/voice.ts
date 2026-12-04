import { createAudioPlayer, setAudioModeAsync, type AudioPlayer, type AudioStatus } from 'expo-audio';
import { AUDIO } from './audioMap';

/**
 * Ghassan's recorded teacher voice.
 *
 * Every lesson word, game question and praise line in the app is a real
 * recorded audio clip (assets/audio/*.mp3), played through ONE shared
 * expo-audio player with a small QUEUE: a clip requested while another
 * is still playing waits its turn and starts when the current clip
 * finishes, so words are never chopped off mid-play. At most ONE clip
 * waits — a newer request replaces the waiting one, so rapid tapping
 * never builds a backlog.
 *
 * Callers use playClip(id) and fall back to the slow device speech in
 * src/speech.ts ONLY when a clip id is missing from AUDIO.
 */

let player: AudioPlayer | null = null;
let audioModeReady = false;
let isPlaying = false;
let waitingClipId: string | null = null;

function ensureAudioMode(): void {
  if (audioModeReady) return;
  audioModeReady = true;
  // Play even when the phone's silent switch is on — a teaching app
  // whose voice disappears on silent would confuse parents.
  setAudioModeAsync({ playsInSilentMode: true, shouldPlayInBackground: false }).catch(() => {
    // best-effort: playback still works with default mode on most devices
  });
}

function onPlaybackStatus(status: AudioStatus): void {
  if (status.didJustFinish || status.error) {
    isPlaying = false;
    const next = waitingClipId;
    waitingClipId = null;
    if (next !== null) {
      startClip(next);
    }
  }
}

/** Start a clip right now on the shared player. Assumes the id exists. */
function startClip(clipId: string): boolean {
  const source = AUDIO[clipId];
  if (source === undefined) return false;
  try {
    ensureAudioMode();
    if (!player) {
      player = createAudioPlayer(source);
      player.addListener('playbackStatusUpdate', onPlaybackStatus);
    } else {
      player.replace(source);
    }
    isPlaying = true;
    // Replaying the same clip (e.g. "Hear it again") must start at 0.
    player.seekTo(0).catch(() => {});
    player.play();
    return true;
  } catch {
    isPlaying = false;
    return false;
  }
}

/** True when a recorded clip exists for this id. */
export function hasClip(clipId: string): boolean {
  return Object.prototype.hasOwnProperty.call(AUDIO, clipId);
}

/**
 * Play the recorded clip for `clipId`. If another clip is playing, this
 * one waits (replacing any clip already waiting) and starts when the
 * current clip finishes. Returns true if a clip exists (started or
 * queued), false if the caller should fall back to device speech.
 */
export function playClip(clipId: string): boolean {
  if (!hasClip(clipId)) return false;
  if (isPlaying) {
    waitingClipId = clipId;
    return true;
  }
  return startClip(clipId);
}

/** Stop the recorded voice and clear the queue (used everywhere stopSpeaking is called). */
export function stopVoice(): void {
  waitingClipId = null;
  isPlaying = false;
  try {
    if (player) {
      player.pause();
      player.seekTo(0).catch(() => {});
    }
  } catch {
    // ignore — stopping is best-effort
  }
}

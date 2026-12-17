/**
 * Audio engine: one AudioContext, a conservative master chain
 * (gain -> gentle compressor -> destination), a feedback-delay "room"
 * for reverb-ish decay, and a shared noise buffer.
 *
 * Everything is synthesized; no audio files, so the PWA stays offline.
 * The context is only created/resumed after a user gesture (autoplay
 * policy) via unlockAudio(), wired to the first pointer/key event.
 */

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let roomSend: GainNode | null = null;

/** The three mix buses the settings sliders ride: music, ambience, effects. */
export type Bus = 'music' | 'ambience' | 'effects';
const buses: Record<Bus, GainNode | null> = { music: null, ambience: null, effects: null };
const roomSends: Record<Bus, GainNode | null> = { music: null, ambience: null, effects: null };
let noiseBuffer: AudioBuffer | null = null;
let muted = false;
let unlocked = false;

/** Master level. Deliberately low: this game should never startle. */
const MASTER_GAIN = 0.5;

/** Slider positions (0..1) as last set from settings; gains derive from them. */
const volumes: Record<'master' | Bus, number> = {
  master: 0.8,
  music: 0.8,
  ambience: 0.8,
  effects: 0.8,
};

/** Square curve, matching settings.volumeToGain. */
const gainOf = (position: number) => position * position;

function masterTarget(): number {
  return muted ? 0 : MASTER_GAIN * (gainOf(volumes.master) / gainOf(0.8));
}

export function isMuted(): boolean {
  return muted;
}

export function setMuted(value: boolean): void {
  muted = value;
  applyVolumes();
}

/** Wire the settings sliders to the real gain nodes. Safe before unlock. */
export function setVolumes(next: Record<'master' | Bus, number>): void {
  Object.assign(volumes, next);
  applyVolumes();
}

function applyVolumes(): void {
  if (!ctx || !master) return;
  const t = ctx.currentTime;
  master.gain.cancelScheduledValues(t);
  master.gain.setTargetAtTime(masterTarget(), t, 0.05);
  (Object.keys(buses) as Bus[]).forEach((bus) => {
    const g = gainOf(volumes[bus]) / gainOf(0.8);
    buses[bus]?.gain.setTargetAtTime(g, t, 0.05);
    roomSends[bus]?.gain.setTargetAtTime(g, t, 0.05);
  });
}

function build(c: AudioContext): void {
  master = c.createGain();
  master.gain.value = masterTarget();

  const comp = c.createDynamicsCompressor();
  comp.threshold.value = -24;
  comp.knee.value = 24;
  comp.ratio.value = 6;
  comp.attack.value = 0.004;
  comp.release.value = 0.24;

  master.connect(comp);
  comp.connect(c.destination);

  // Mix buses feed the master; each also gets its own send into the
  // room, so turning music down turns its echo down with it.
  (Object.keys(buses) as Bus[]).forEach((bus) => {
    const g = c.createGain();
    g.gain.value = gainOf(volumes[bus]) / gainOf(0.8);
    g.connect(master as GainNode);
    buses[bus] = g;
  });

  // Feedback delay as a soft room: 0.31s, lowpassed, quiet returns.
  roomSend = c.createGain();
  roomSend.gain.value = 1;
  const delay = c.createDelay(1.5);
  delay.delayTime.value = 0.31;
  const feedback = c.createGain();
  feedback.gain.value = 0.34;
  const damp = c.createBiquadFilter();
  damp.type = 'lowpass';
  damp.frequency.value = 1800;
  const wet = c.createGain();
  wet.gain.value = 0.35;

  // Per-bus room sends: the send gain tracks the bus slider, so
  // turning music down turns its echo down with it. The wet return
  // itself lands on the master.
  (Object.keys(roomSends) as Bus[]).forEach((bus) => {
    const send = c.createGain();
    send.gain.value = gainOf(volumes[bus]) / gainOf(0.8);
    send.connect(delay);
    roomSends[bus] = send;
  });
  roomSend.connect(delay);
  delay.connect(damp);
  damp.connect(feedback);
  feedback.connect(delay);
  delay.connect(wet);
  wet.connect(master);

  // Shared 2s white-noise buffer, reused by every noise recipe.
  const frames = c.sampleRate * 2;
  noiseBuffer = c.createBuffer(1, frames, c.sampleRate);
  const data = noiseBuffer.getChannelData(0);
  for (let i = 0; i < frames; i++) data[i] = Math.random() * 2 - 1;
}

/** The context, or null before unlock / where WebAudio is unavailable. */
export function ac(): AudioContext | null {
  if (!unlocked || typeof window === 'undefined') return null;
  try {
    if (!ctx) {
      const Ctor =
        window.AudioContext ??
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctor) return null;
      ctx = new Ctor();
      build(ctx);
    }
    if (ctx.state === 'suspended' && !document.hidden) void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

/** Call from a user gesture. Safe to call repeatedly. */
export function unlockAudio(): void {
  unlocked = true;
  ac();
}

export function audioReady(): boolean {
  return unlocked && ctx !== null;
}

/** Where dry sounds go: their mix bus (effects unless told otherwise). */
export function dry(bus: Bus = 'effects'): GainNode | null {
  return buses[bus] ?? master;
}

/** Where sounds that want a little room go, scaled by their bus. */
export function room(bus: Bus = 'effects'): GainNode | null {
  return roomSends[bus] ?? roomSend;
}

export function noiseBuf(): AudioBuffer | null {
  return noiseBuffer;
}

// Suspend in a hidden tab; resume on return (if unlocked and unmuted
// handling is left to the master gain, which stays as set).
if (typeof document !== 'undefined') {
  document.addEventListener('visibilitychange', () => {
    if (!ctx) return;
    if (document.hidden) void ctx.suspend();
    else if (unlocked) void ctx.resume();
  });
  const unlock = () => unlockAudio();
  window.addEventListener('pointerdown', unlock, { passive: true });
  window.addEventListener('keydown', unlock);
}

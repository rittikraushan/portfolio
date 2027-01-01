let audioCtx: AudioContext | null = null;
let lastPlayTime = 0;
let enabled = false;
export function setHoverSoundEnabled(value: boolean) { enabled = value; if (value) unlockAudio(); }

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (typeof window.AudioContext !== "function") return null;
  if (!audioCtx) {
    audioCtx = new window.AudioContext();
  }
  return audioCtx;
}

function unlockAudio() {
  const ctx = getAudioContext();
  if (!ctx || ctx.state === "running") return;
  ctx.resume().catch(() => {
    // Browser blocked autoplay until further interaction
  });
}

function triggerTone(ctx: AudioContext) {
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = "sine";
  osc.frequency.setValueAtTime(780, now);
  osc.frequency.exponentialRampToValueAtTime(520, now + 0.055);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(0.05, now + 0.005);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.06);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.addEventListener(
    "ended",
    () => {
      osc.disconnect();
      gain.disconnect();
    },
    { once: true }
  );

  osc.start(now);
  osc.stop(now + 0.065);
}

export function playHoverSound() {
  if (typeof window === "undefined" || !enabled) return;
  const now = performance.now();
  if (now - lastPlayTime < 90) return;
  lastPlayTime = now;

  const ctx = getAudioContext();
  if (!ctx) return;

  if (ctx.state === "running") {
    triggerTone(ctx);
    return;
  }

  ctx.resume().then(() => triggerTone(ctx)).catch(() => {});
}

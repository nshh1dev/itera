import { useEffect, useRef, useSyncExternalStore, type MouseEvent } from "react";

// Cada capa: retardo (s), frecuencias inicial y final (Hz), duración (s).
// Se generan solo al actuar, sin descargar audio ni escuchar el micrófono.
const effects = {
  cover: [[0, 490, 245, .085], [.009, 260, 186, .12]],
  page: [[.078, 330, 164, .06]],
  day: [[0, 590, 910, .22], [.045, 1400, 1820, .14]],
  night: [[0, 510, 340, .22], [.045, 680, 510, .19]],
  check: [[0, 520, 695, .13]],
} as const;
type Effect = keyof typeof effects;

// El roce de una hoja: ruido filtrado, con una caída rápida antes del toque final.
function turnPage(audio: AudioContext, now: number) {
  const paper = audio.createBuffer(1, Math.ceil(audio.sampleRate * .11), audio.sampleRate);
  const samples = paper.getChannelData(0);
  for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
  const source = audio.createBufferSource();
  source.buffer = paper;
  const band = audio.createBiquadFilter();
  band.type = "bandpass";
  band.frequency.setValueAtTime(2200, now);
  band.frequency.exponentialRampToValueAtTime(680, now + .1);
  const volume = audio.createGain();
  volume.gain.setValueAtTime(0, now);
  volume.gain.linearRampToValueAtTime(.065, now + .032);
  volume.gain.linearRampToValueAtTime(0, now + .1);
  source.connect(band).connect(volume).connect(audio.destination);
  source.start(now);
}

function useSoundEffects() {
  const context = useRef<AudioContext | null>(null);
  function stop() {
    const audio = context.current;
    context.current = null;
    if (audio) void audio.close().catch(() => {});
  }
  useEffect(() => stop, []);

  function play(effect: Effect) {
    if (typeof AudioContext === "undefined") return;
    try {
      const audio = context.current ??= new AudioContext();
      if (audio.state === "suspended") void audio.resume().catch(() => {});
      const now = audio.currentTime;
      if (effect === "page") turnPage(audio, now);
      for (const [delay, from, to, duration] of effects[effect]) {
        const start = now + delay;
        const tone = audio.createOscillator();
        const volume = audio.createGain();
        tone.frequency.setValueAtTime(from, start);
        tone.frequency.exponentialRampToValueAtTime(to, start + duration * .45);
        volume.gain.setValueAtTime(0, start);
        volume.gain.linearRampToValueAtTime(.055, start + .007);
        volume.gain.exponentialRampToValueAtTime(.0001, start + duration);
        tone.connect(volume).connect(audio.destination);
        tone.start(start);
        tone.stop(start + duration);
      }
    } catch {
      // Un dispositivo sin salida de audio no debe impedir guardar ni avanzar.
      stop();
    }
  }
  return { play, stop };
}

const key = "itera:sonido";
const change = "itera:sonido-cambiado";
let temporaryMute: boolean | undefined;

function subscribe(update: () => void) {
  window.addEventListener("storage", update);
  window.addEventListener(change, update);
  return () => {
    window.removeEventListener("storage", update);
    window.removeEventListener(change, update);
  };
}

function isMuted() {
  if (temporaryMute !== undefined) return temporaryMute;
  try { return localStorage.getItem(key) === "silencio"; }
  catch { return false; }
}

export function useNavigationSounds() {
  const muted = useSyncExternalStore(subscribe, isMuted, () => false);
  const { play, stop } = useSoundEffects();

  function toggle() {
    const mute = !isMuted();
    try {
      localStorage.setItem(key, mute ? "silencio" : "activo");
      temporaryMute = undefined;
    } catch { temporaryMute = mute; }
    window.dispatchEvent(new Event(change));
    if (mute) stop();
    else play("check");
  }

  // Next intercepta los enlaces después de la captura. No emitir al montar,
  // restaurar la página, escribir o abrir otra pestaña.
  function navigate(event: MouseEvent) {
    if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey ||
        !(event.target instanceof Element) || muted) return;
    if (event.target.closest('[data-sound="cover"]')) return play("cover");
    const link = event.target.closest<HTMLAnchorElement>('a[href^="/"]');
    if (link && !link.target && link.href !== location.href) play("page");
  }

  return { muted, toggle, navigate, theme: (dark: boolean) => { if (!muted) play(dark ? "night" : "day"); } };
}

import { createContext, useEffect, useRef } from "react";

// Cada capa: retardo (s), frecuencias inicial y final (Hz), duración (s).
// Se generan solo al actuar, sin descargar audio ni escuchar el micrófono.
const effects = {
  cover: [[0, 490, 245, .085], [.009, 260, 186, .12]],
  page: [[.078, 330, 164, .06]],
  step: [[0, 370, 495, .11], [.052, 695, 740, .18]],
  hint: [[0, 640, 880, .17], [.018, 1280, 1760, .09]],
  unfold: [[0, 410, 590, .08]],
  fold: [[0, 440, 270, .075]],
  day: [[0, 590, 910, .22], [.045, 1400, 1820, .14]],
  night: [[0, 510, 340, .22], [.045, 680, 510, .19]],
  save: [[0, 810, 1150, .16], [.05, 1720, 1720, .13]],
  release: [[0, 650, 390, .09]],
  shuffle: [[0, 380, 180, .06], [.065, 490, 260, .08]],
  retry: [[0, 280, 172, .12]],
  check: [[0, 520, 695, .13]],
  win: [[0, 530, 545, .27], [.07, 810, 817, .32], [.13, 1090, 1090, .4]],
} as const;
type Effect = keyof typeof effects;
export const Sound = createContext<(effect: Effect) => void>(() => {});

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

export function useSoundEffects() {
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

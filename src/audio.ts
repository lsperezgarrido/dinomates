let ctx: AudioContext | undefined;
export const voice = { name: '', pitch: 1.6, clips: [] as string[], volume: 1, muted: false };
const level = () => (voice.muted ? 0 : Math.max(0, Math.min(1, voice.volume)));
// Lo que dice la voz también queda escrito en una región en vivo: sirve para
// lectores de pantalla y para un adulto que quiera leer la pregunta.
const announce = (text: string) => {
  const live = document.getElementById('live');
  if (live) live.textContent = text;
};
export const hush = () => { if ('speechSynthesis' in window) speechSynthesis.cancel(); };

export const spanishVoices = () =>
  'speechSynthesis' in window ? speechSynthesis.getVoices().filter(v => v.lang.toLowerCase().startsWith('es')) : [];

export function say(text: string) {
  announce(text);
  if (!('speechSynthesis' in window) || level() === 0) { hush(); return; }
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  const list = spanishVoices();
  u.lang = 'es-ES';
  u.voice = list.find(v => v.name === voice.name)
    ?? list.find(v => v.lang.replace('_', '-') === 'es-ES') ?? null;
  u.rate = 1; u.pitch = voice.pitch; u.volume = level();
  speechSynthesis.speak(u);
}

// Felicitación: si hay grabaciones de casa, suenan en lugar de la voz del móvil
export function cheer(text: string) {
  announce(text);
  const clips = voice.clips.filter(Boolean);
  if (!clips.length || level() === 0) return say(text);
  hush();
  const clip = new Audio(clips[Math.floor(Math.random() * clips.length)]);
  clip.volume = level();
  clip.play().catch(() => say(text));
}

const audio = () => { ctx ??= new AudioContext(); void ctx.resume(); return ctx; };

function sound(type: OscillatorType, from: number, to: number, at: number, length: number, volume: number) {
  if (level() === 0) return;
  try {
    const c = audio();
    const o = c.createOscillator(), g = c.createGain(), t = c.currentTime + at;
    o.type = type;
    o.frequency.setValueAtTime(from, t); o.frequency.exponentialRampToValueAtTime(to, t + length);
    g.gain.setValueAtTime(volume * level(), t); g.gain.exponentialRampToValueAtTime(0.001, t + length);
    o.connect(g).connect(c.destination); o.start(t); o.stop(t + length + 0.01);
  } catch { /* sin sonido */ }
}
export const tune = (notes: number[]) => notes.forEach((f, i) => sound('triangle', f, f, i * 0.11, 0.2, 0.18));
export const chomp = () => { sound('square', 300, 80, 0, 0.12, 0.12); sound('square', 220, 60, 0.14, 0.14, 0.12); };

// Un sonido propio para cada animal (inventado: nadie sabe cómo rugían de verdad)
interface Roar { f0: number; f1: number; dur: number; type: OscillatorType; wob: number; noise?: number; rep?: number }
const ROARS: Roar[] = [
  { f0: 95, f1: 55, dur: 1.0, type: 'sawtooth', wob: 14, noise: .05 },            // Mosasaurus
  { f0: 120, f1: 50, dur: 1.0, type: 'sawtooth', wob: 30, noise: .12 },           // Tiranosaurio
  { f0: 190, f1: 150, dur: .8, type: 'triangle', wob: 6 },                        // Triceratops
  { f0: 150, f1: 90, dur: .5, type: 'square', wob: 20, rep: 2 },                  // Estegosaurio
  { f0: 70, f1: 85, dur: 1.3, type: 'sine', wob: 3 },                             // Braquiosaurio
  { f0: 1500, f1: 700, dur: .35, type: 'sawtooth', wob: 40 },                     // Pteranodon
  { f0: 650, f1: 330, dur: .2, type: 'square', wob: 10, rep: 3 },                 // Velociraptor
  { f0: 130, f1: 80, dur: .6, type: 'sawtooth', wob: 10, noise: .08 },            // Anquilosaurio
  { f0: 105, f1: 60, dur: .9, type: 'sawtooth', wob: 45, noise: .1 },             // Espinosaurio
  { f0: 330, f1: 300, dur: .9, type: 'sawtooth', wob: 5 },                        // Parasaurolofus
  { f0: 260, f1: 520, dur: .9, type: 'sine', wob: 8 },                            // Plesiosaurio
  { f0: 60, f1: 50, dur: 1.4, type: 'sine', wob: 2 },                             // Diplodocus
  { f0: 420, f1: 180, dur: .25, type: 'square', wob: 0, rep: 2 },                 // Paquicefalosaurio
  { f0: 85, f1: 45, dur: 1.2, type: 'sawtooth', wob: 25, noise: .12 },            // Giganotosaurio
  { f0: 135, f1: 70, dur: .8, type: 'sawtooth', wob: 55, noise: .1 },             // Carnotauro
  { f0: 80, f1: 40, dur: .7, type: 'sine', wob: 0, noise: .2 },                   // Megalodón
  { f0: 220, f1: 120, dur: .12, type: 'square', wob: 0, noise: .2, rep: 4 },      // Dunkleosteus
  { f0: 450, f1: 330, dur: 1.0, type: 'sawtooth', wob: 12 },                      // Mamut
  { f0: 110, f1: 60, dur: 1.0, type: 'sawtooth', wob: 28, noise: .1 },
  { f0: 500, f1: 250, dur: .4, type: 'sawtooth', wob: 30, rep: 2 },
  { f0: 1100, f1: 700, dur: .15, type: 'square', wob: 10, rep: 3 },
  { f0: 700, f1: 500, dur: .3, type: 'triangle', wob: 20, rep: 2 },
  { f0: 600, f1: 350, dur: .3, type: 'square', wob: 25, rep: 2 },
  { f0: 550, f1: 280, dur: .25, type: 'sawtooth', wob: 15, rep: 3 },
  { f0: 160, f1: 100, dur: .8, type: 'sine', wob: 5 },
  { f0: 200, f1: 140, dur: .7, type: 'triangle', wob: 8 },
  { f0: 450, f1: 300, dur: .3, type: 'square', wob: 5, rep: 2 },
  { f0: 170, f1: 130, dur: .7, type: 'triangle', wob: 6 },
  { f0: 140, f1: 90, dur: .5, type: 'square', wob: 15, rep: 2 },
  { f0: 65, f1: 55, dur: 1.3, type: 'sine', wob: 2 },
  { f0: 55, f1: 45, dur: 1.5, type: 'sine', wob: 2 },
  { f0: 100, f1: 55, dur: .9, type: 'sawtooth', wob: 35, noise: .1 },
  { f0: 900, f1: 1500, dur: .3, type: 'sine', wob: 30, rep: 3 },
  { f0: 90, f1: 50, dur: .9, type: 'sawtooth', wob: 20, noise: .1 },
  { f0: 250, f1: 480, dur: .9, type: 'sine', wob: 6 },
  { f0: 200, f1: 150, dur: .4, type: 'triangle', wob: 3 },
  { f0: 1000, f1: 500, dur: .5, type: 'sawtooth', wob: 30 },
  { f0: 1300, f1: 900, dur: .2, type: 'square', wob: 20, rep: 3 },
  { f0: 120, f1: 70, dur: .6, type: 'sawtooth', wob: 12, noise: .08 },
  { f0: 260, f1: 110, dur: .9, type: 'sawtooth', wob: 40, noise: .1 },
  { f0: 100, f1: 80, dur: .8, type: 'sine', wob: 10 },
  { f0: 250, f1: 200, dur: .3, type: 'triangle', wob: 5, rep: 2 },
  { f0: 75, f1: 45, dur: .9, type: 'sawtooth', wob: 18, noise: .15 },
];

// Relleno para los animales añadidos después: roar(i) usa el índice, así que ROARS
// debe cubrir todos los SPECIES sin dar la vuelta. Los 43 primeros no cambian.
for (let i = ROARS.length; i < 120; i++) {
  const k = i % 12;
  ROARS.push({
    f0: 80 + k * 55, f1: 45 + k * 40, dur: .4 + (k % 5) * .18,
    type: (['sawtooth', 'triangle', 'square', 'sine'] as OscillatorType[])[k % 4],
    wob: 4 + k * 3, noise: k % 3 === 0 ? .08 : undefined, rep: k % 5 === 0 ? 2 : undefined,
  });
}

export function roar(i = 1) {
  if (level() === 0) return;
  try {
    const c = audio(), p = ROARS[i % ROARS.length];
    for (let k = 0; k < (p.rep ?? 1); k++) {
      const t = c.currentTime + k * (p.dur + 0.06);
      const o = c.createOscillator(), g = c.createGain(), lfo = c.createOscillator(), lg = c.createGain();
      o.type = p.type;
      o.frequency.setValueAtTime(p.f0, t); o.frequency.exponentialRampToValueAtTime(p.f1, t + p.dur);
      lfo.frequency.value = 17; lg.gain.value = p.wob;
      lfo.connect(lg).connect(o.frequency);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.16 * level(), t + 0.06);
      g.gain.exponentialRampToValueAtTime(0.001, t + p.dur);
      o.connect(g).connect(c.destination);
      o.start(t); lfo.start(t); o.stop(t + p.dur + 0.02); lfo.stop(t + p.dur + 0.02);
      if (p.noise) {
        const n = Math.floor(c.sampleRate * p.dur), buf = c.createBuffer(1, n, c.sampleRate), d = buf.getChannelData(0);
        for (let j = 0; j < n; j++) d[j] = Math.random() * 2 - 1;
        const src = c.createBufferSource(), f = c.createBiquadFilter(), ng = c.createGain();
        src.buffer = buf; f.type = 'lowpass'; f.frequency.value = 900;
        ng.gain.setValueAtTime(p.noise * level(), t); ng.gain.exponentialRampToValueAtTime(0.001, t + p.dur);
        src.connect(f).connect(ng).connect(c.destination); src.start(t);
      }
    }
  } catch { /* sin sonido */ }
}

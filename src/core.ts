import { LEVELS } from './questions';
import { SPECIES, wear, wearCustom, ACCESSORIES, BASE_ACC } from './dino';
import { voice, say, cheer } from './audio';
import { load } from './store';

export const ROUND = 5;
export const app = document.querySelector<HTMLElement>('#app')!;
export const state = { p: load(LEVELS.length), timers: [] as number[], stop: () => {} };
// Pantallas que se llaman entre sí; main.ts las rellena
export const nav = { home: () => {}, map: () => {}, menu: () => {} };

export const syncVoice = () =>
  Object.assign(voice, { name: state.p.voiceName, pitch: state.p.pitch, clips: state.p.clips });
syncVoice();

// El primero (Mosasaurus) viene de regalo; cada premio trae otro
export const owned = () => Math.min(state.p.stickers + 1, SPECIES.length);
// Después de los animales se desbloquean los complementos extra (segunda colección)
export const extraAcc = () => Math.max(0, ACCESSORIES.length - BASE_ACC);
export const accOwned = () => Math.max(0, Math.min(state.p.gear, extraAcc()));
export const accList = () => ACCESSORIES.slice(BASE_ACC, BASE_ACC + accOwned()).map(a => a[0]);
export const collectionFull = () => owned() >= SPECIES.length;
export const later = (fn: () => void, ms: number) => { const t = window.setTimeout(fn, ms); state.timers.push(t); return t; };
export const notePlay = (id: string) => { state.p.playCount[id] = (state.p.playCount[id] ?? 0) + 1; };
export const noteMiss = (id: string) => { state.p.missCount[id] = (state.p.missCount[id] ?? 0) + 1; };
let sleepTimer = 0;
const sleep = () => {
  screen('sleep', '<h1>💤</h1><p class="fact">Tu dino se ha dormido. Es hora de descansar.</p><button class="big wake" aria-label="Despertar">🌅</button>');
  tap('.wake', () => nav.home());
};
export const armSleep = () => {
  clearTimeout(sleepTimer);
  if (!state.p.timeLimit) return;
  sleepTimer = window.setTimeout(() => { if (app.className !== 'sleep') sleep(); }, state.p.timeLimit * 60000);
};

// Botón atrás del móvil: mientras no se esté en el inicio hay una entrada extra en el historial,
// y al pulsarlo se hace lo mismo que el botón de volver de la pantalla.
let guarded = false, silent = false;
function guard(name: string) {
  try {
    if (name === 'home' && guarded) { silent = true; guarded = false; history.back(); }
    else if (name !== 'home' && !guarded) { history.pushState({ dm: 1 }, ''); guarded = true; }
  } catch { /* sin historial */ }
}
window.addEventListener('popstate', () => {
  if (silent) { silent = false; return; }
  if (!guarded) return;
  guarded = false;
  const b = app.querySelector<HTMLElement>('.back') ?? app.querySelector<HTMLElement>('.next');
  if (b) b.click(); else nav.home();
});

export function screen(name: string, html: string) {
  guard(name);
  state.timers.forEach(clearTimeout); state.timers = [];
  state.stop(); state.stop = () => {};
  app.className = name;
  app.innerHTML = html;
  app.scrollTop = 0;
  if (name !== 'sleep') armSleep();
}
export const el = <T extends HTMLElement = HTMLElement>(s: string) => app.querySelector<T>(s)!;
export const tap = (s: string, fn: (b: HTMLElement) => void) =>
  app.querySelectorAll<HTMLElement>(s).forEach(b => (b.onclick = () => fn(b)));

export const world = () => customHero() ? 'land' : SPECIES[state.p.hero].habitat;
const customHero = () => state.p.heroCustom ? state.p.custom.find(c => c.id === state.p.heroCustom) ?? null : null;
export const heroIndex = () => customHero() ? -1 : state.p.hero;
export const heroName = () => customHero()?.name ?? SPECIES[state.p.hero].name;
export const heroMeat = () => customHero() ? false : SPECIES[state.p.hero].meat;
export const heroSvg = (i?: number) => {
  const ch = i === undefined ? customHero() : null;
  if (ch) return wearCustom(ch, state.p.acc[-1] ?? []);
  const k = i ?? state.p.hero;
  return wear(k, state.p.acc[k]);
};
export const heroWith = (list: string[]) => { const ch = customHero(); return ch ? wearCustom(ch, list) : wear(state.p.hero, list); };
export const bubbles = '<span class="deco">' + '<u></u>'.repeat(6) + '</span>';
export const heroHtml = () => `<div class="hero-move"><div>${heroSvg()}</div></div>`;

armSleep();

export function celebrate(praise: string, thanks = '') {
  if (!voice.clips.some(Boolean)) return say(`${praise} ${thanks}`.trim());
  cheer(praise);
  if (thanks) later(() => say(thanks), 1800);
}

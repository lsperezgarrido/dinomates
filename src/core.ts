import { LEVELS } from './questions';
import { SPECIES, wear, wearCustom, ACCESSORIES, BASE_ACC } from './dino';
import { voice, say, cheer } from './audio';
import { load, save } from './store';

export const ROUND = 5;
export const app = document.querySelector<HTMLElement>('#app')!;
export const state = { p: load(LEVELS.length, SPECIES.length), timers: [] as number[], stop: () => {} };
// Pantallas que se llaman entre sí; main.ts las rellena
export const nav = { home: () => {}, map: () => {}, menu: () => {} };

export const syncVoice = () =>
  Object.assign(voice, { name: state.p.voiceName, pitch: state.p.pitch, clips: state.p.clips, volume: state.p.volume, muted: state.p.muted });
syncVoice();

// El primero (Mosasaurus) viene de regalo; cada premio trae otro
export const owned = () => Math.min(state.p.stickers + 1, SPECIES.length);
// Después de los animales se desbloquean los complementos extra (segunda colección)
export const extraAcc = () => Math.max(0, ACCESSORIES.length - BASE_ACC);
export const accOwned = () => Math.max(0, Math.min(state.p.gear, extraAcc()));
export const accList = () => ACCESSORIES.slice(BASE_ACC, BASE_ACC + accOwned()).map(a => a[0]);
export const collectionFull = () => owned() >= SPECIES.length;
export const later = (fn: () => void, ms: number) => { const t = window.setTimeout(fn, ms); state.timers.push(t); return t; };
export const notePlay = (id: string) => {
  state.p.playCount[id] = (state.p.playCount[id] ?? 0) + 1;
  state.p.lastPlayed[id] = Date.now();
  save(state.p);
};
export const noteMiss = (id: string) => { state.p.missCount[id] = (state.p.missCount[id] ?? 0) + 1; };
// Límite de tiempo suave: cuenta el tiempo de juego acumulado de la sesión,
// no el que se pasa en una sola pantalla (antes cada cambio de pantalla o de
// ronda reiniciaba la cuenta y el dino no se dormía nunca si el niño seguía
// jugando). No cuenta mientras la app está en segundo plano ni en la zona de
// padres o el informe. Al despertarlo empieza una sesión nueva: es un límite
// suave, no un bloqueo.
let sleepTimer = 0, warnTimer = 0;
let playedMs = 0;            // tiempo de juego ya acumulado en esta sesión
let playingSince: number | null = null; // desde cuándo corre el tramo actual
let warned = false;
let armedLimit = state.p.timeLimit;
const paused = () => document.hidden || ['sleep', 'panel', 'report'].includes(app.className);
const playedNow = () => playedMs + (playingSince ? Date.now() - playingSince : 0);
const stopSegment = () => {
  if (playingSince) { playedMs += Date.now() - playingSince; playingSince = null; }
  clearTimeout(sleepTimer); clearTimeout(warnTimer);
};
const sleep = () => {
  stopSegment();
  playedMs = 0; warned = false;
  screen('sleep', '<h1>💤</h1><p class="fact">Tu dino se ha dormido. Es hora de descansar.</p><button class="big wake" aria-label="Despertar">🌅</button>');
  tap('.wake', () => nav.home());
  say('Tu dino se ha dormido. Es hora de descansar.');
};
export const armSleep = () => {
  // Si los padres cambian el límite, la cuenta empieza de nuevo con el nuevo
  if (state.p.timeLimit !== armedLimit) {
    armedLimit = state.p.timeLimit;
    stopSegment();
    playedMs = 0; warned = false;
  }
  clearTimeout(sleepTimer); clearTimeout(warnTimer);
  if (!state.p.timeLimit || paused()) { stopSegment(); return; }
  if (!playingSince) playingSince = Date.now();
  const remaining = state.p.timeLimit * 60000 - playedNow();
  // En diferido: armSleep se llama desde screen() y dormir repinta la pantalla
  if (remaining <= 0) { sleepTimer = window.setTimeout(sleep, 0); return; }
  sleepTimer = window.setTimeout(sleep, remaining);
  if (!warned && remaining > 60000) {
    warnTimer = window.setTimeout(() => {
      warned = true;
      say('Queda un poquito de juego. Cuando el dino se duerma, descansamos.');
    }, remaining - 60000);
  }
};
document.addEventListener('visibilitychange', armSleep);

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

// Título del documento por pantalla: orienta a lectores de pantalla
const TITLES: Record<string, string> = {
  home: 'Inicio', map: 'Cuentas', 'map menu': 'Juegos', today: 'Hoy', game: 'Juego',
  album: 'Álbum', card: 'Ficha del animal', panel: 'Zona de padres', report: 'Informe',
  sleep: 'A descansar', win: 'Premio', feast: 'Merienda',
};
export function screen(name: string, html: string) {
  document.title = TITLES[name] ? `DinoMates · ${TITLES[name]}` : 'DinoMates';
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
export const bubbles = '<span class="deco" aria-hidden="true">' + '<u></u>'.repeat(6) + '</span>';
export const heroHtml = () => `<div class="hero-move"><div>${heroSvg()}</div></div>`;

armSleep();

export function celebrate(praise: string, thanks = '') {
  if (!voice.clips.some(Boolean)) return say(`${praise} ${thanks}`.trim());
  cheer(praise);
  if (thanks) later(() => say(thanks), 1800);
}

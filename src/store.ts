export interface Progress {
  unlocked: number; stars: number[]; stickers: number; ok: number[]; fail: number[];
  hero: number; voiceName: string; pitch: number; clips: string[];
  gl: Record<string, number>; acc: Record<number, string[]>; gear: number; custom: CustomDino[]; childName: string;
  adventure: number; mission: Mission; missionStars: number; coins: number;
  playCount: Record<string, number>; missCount: Record<string, number>; timeLimit: number; heroCustom: string | null;
  volume: number; muted: boolean;
  struggle: Record<string, number>; lastPlayed: Record<string, number>; today: { day: string; ids: string[] };
}
export interface CustomDino { id: string; name: string; head: number; body: number; tail: number; color: string; pattern: number; extra: number; eyes: number }
export const newDinoId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
export interface Mission { day: string; start: number; goal: number; done: boolean }
const KEY = 'dinomates-v1';
export const reset = (): Progress => ({
  unlocked: 1, stars: [], stickers: 0, ok: [], fail: [], hero: 0, voiceName: '', pitch: 1.6, clips: [], gl: {}, acc: {}, gear: 0, custom: [], childName: '',
  adventure: 0, mission: { day: '', start: 0, goal: 2, done: false }, missionStars: 0, coins: 0,
  playCount: {}, missCount: {}, timeLimit: 0, heroCustom: null,
  volume: 1, muted: false,
  struggle: {}, lastPlayed: {}, today: { day: '', ids: [] },
});

/* ---------- Saneado de datos guardados o importados ----------
   Lo que hay en localStorage o en una copia de seguridad puede venir de una
   versión antigua, estar corrupto o haberse editado a mano. Nada de eso debe
   romper el juego ni colar HTML: cada campo se comprueba por tipo y rango y,
   si no vale, se sustituye por su valor por defecto. Los campos desconocidos
   se descartan; los que falten se rellenan, como hasta ahora. */

const isObj = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);

// Entero dentro de [min, max]; si no es un número finito, el valor por defecto
const int = (v: unknown, min: number, max: number, fallback = min): number =>
  typeof v === 'number' && Number.isFinite(v)
    ? Math.max(min, Math.min(max, Math.trunc(v)))
    : fallback;

const text = (v: unknown, max: number): string =>
  typeof v === 'string' ? v.trim().slice(0, max) : '';

// Array de enteros acotados (estrellas, aciertos, fallos…)
const intList = (v: unknown, maxLen: number, maxVal: number): number[] =>
  Array.isArray(v) ? v.slice(0, maxLen).map(x => int(x, 0, maxVal)) : [];

// Registro id → contador (niveles de juego, veces jugado, fallos…)
const counts = (v: unknown, maxVal: number): Record<string, number> => {
  const out: Record<string, number> = {};
  if (!isObj(v)) return out;
  for (const [k, x] of Object.entries(v)) {
    if (/^[a-z0-9_-]{1,40}$/i.test(k)) out[k] = int(x, 0, maxVal);
  }
  return out;
};

// Complementos puestos a cada animal: índice (o -1, el creado) → emojis
const accessories = (v: unknown, species: number): Record<number, string[]> => {
  const out: Record<number, string[]> = {};
  if (!isObj(v)) return out;
  for (const [k, x] of Object.entries(v)) {
    const i = Number(k);
    if (!Number.isInteger(i) || i < -1 || i >= species || !Array.isArray(x)) continue;
    const list = [...new Set(x.filter((e): e is string =>
      typeof e === 'string' && e.length > 0 && e.length <= 16))].slice(0, 20);
    if (list.length) out[i] = list;
  }
  return out;
};

// Grabaciones de casa: hasta 3, solo audio en data URL y con tamaño razonable
const clips = (v: unknown): string[] => {
  if (!Array.isArray(v)) return [];
  return v.slice(0, 3).map(c =>
    typeof c === 'string' && c.length <= 2_000_000 && /^data:audio\/[\w.+-]+;base64,/.test(c) ? c : '');
};

const CUSTOM_COLOR = /^#[0-9a-f]{6}$/i;
const fixDino = (raw: unknown, used: Set<string>): CustomDino => {
  const c = isObj(raw) ? raw : {};
  let id = typeof c.id === 'string' && /^[a-z0-9_-]{1,64}$/i.test(c.id) ? c.id : newDinoId();
  while (used.has(id)) id = newDinoId();
  used.add(id);
  return {
    id,
    name: text(c.name, 12) || 'Mi dino',
    head: int(c.head, 0, 5), body: int(c.body, 0, 5), tail: int(c.tail, 0, 5),
    color: typeof c.color === 'string' && CUSTOM_COLOR.test(c.color) ? c.color : '#5a9e48',
    pattern: int(c.pattern, 0, 3), extra: int(c.extra, 0, 4), eyes: int(c.eyes, 0, 2),
  };
};

const mission = (v: unknown): Mission => {
  const m = isObj(v) ? v : {};
  return {
    day: typeof m.day === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(m.day) ? m.day : '',
    start: int(m.start, 0, 1_000_000),
    goal: int(m.goal, 1, 20, 2),
    done: m.done === true,
  };
};

/**
 * Convierte cualquier dato (guardado o copia importada) en un Progress válido.
 * `levels` y `species` acotan lo que depende del contenido actual del juego.
 */
export function sanitizeProgress(data: unknown, levels: number, species: number): Progress {
  const d = isObj(data) ? data : {};
  const p = reset();

  p.stars = intList(d.stars, Math.max(levels, 200), 3);
  p.ok = intList(d.ok, Math.max(levels, 200), 1_000_000);
  p.fail = intList(d.fail, Math.max(levels, 200), 1_000_000);
  p.unlocked = int(d.unlocked, 1, Math.max(1, levels), 1);
  // Quien terminó la versión anterior encuentra abierto el siguiente nivel
  while (p.unlocked < levels && p.stars[p.unlocked - 1]) p.unlocked++;

  p.stickers = int(d.stickers, 0, 1_000_000);
  p.hero = int(d.hero, 0, Math.max(0, species - 1));
  p.voiceName = text(d.voiceName, 200);
  p.pitch = typeof d.pitch === 'number' && Number.isFinite(d.pitch)
    ? Math.max(1, Math.min(2, d.pitch)) : p.pitch;
  p.clips = clips(d.clips);
  p.gl = counts(d.gl, 20);
  p.acc = accessories(d.acc, species);
  p.gear = int(d.gear, 0, 1_000_000);
  p.childName = text(d.childName, 12);
  p.adventure = int(d.adventure, 0, 100);
  p.mission = mission(d.mission);
  p.missionStars = int(d.missionStars, 0, 1_000_000);
  p.coins = int(d.coins, 0, 1_000_000);
  p.playCount = counts(d.playCount, 1_000_000);
  p.missCount = counts(d.missCount, 1_000_000);
  p.timeLimit = int(d.timeLimit, 0, 120);
  p.volume = typeof d.volume === 'number' && Number.isFinite(d.volume)
    ? Math.max(0, Math.min(1, d.volume)) : 1;
  p.muted = d.muted === true;
  p.struggle = counts(d.struggle, 10);
  p.lastPlayed = counts(d.lastPlayed, 4_102_444_800_000); // marcas de tiempo en ms
  const rawToday = isObj(d.today) ? d.today : {};
  p.today = {
    day: typeof rawToday.day === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(rawToday.day) ? rawToday.day : '',
    ids: Array.isArray(rawToday.ids)
      ? [...new Set(rawToday.ids.filter((x): x is string =>
          typeof x === 'string' && /^[a-z0-9_-]{1,40}$/i.test(x)))].slice(0, 3)
      : [],
  };

  // El dino creado único de versiones anteriores se convierte en colección
  const rawCustom = Array.isArray(d.custom) ? d.custom : isObj(d.custom) ? [d.custom] : [];
  const used = new Set<string>();
  p.custom = rawCustom.slice(0, 12).map(c => fixDino(c, used));
  p.heroCustom = typeof d.heroCustom === 'string' && p.custom.some(c => c.id === d.heroCustom)
    ? d.heroCustom : null;

  return p;
}

export function load(levels: number, species: number): Progress {
  try {
    return sanitizeProgress(JSON.parse(localStorage.getItem(KEY) ?? '{}'), levels, species);
  } catch { /* datos ilegibles: se empieza de cero */ }
  return reset();
}
export function save(p: Progress): boolean {
  try { localStorage.setItem(KEY, JSON.stringify(p)); return true; } catch { return false; }
}

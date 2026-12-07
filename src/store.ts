export interface Progress {
  unlocked: number; stars: number[]; stickers: number; ok: number[]; fail: number[];
  hero: number; voiceName: string; pitch: number; clips: string[];
  gl: Record<string, number>; acc: Record<number, string[]>; gear: number; custom: CustomDino[]; childName: string;
  adventure: number; mission: Mission; missionStars: number; coins: number;
  playCount: Record<string, number>; missCount: Record<string, number>; timeLimit: number; heroCustom: string | null;
}
export interface CustomDino { id: string; name: string; head: number; body: number; tail: number; color: string; pattern: number; extra: number; eyes: number }
export const newDinoId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
export interface Mission { day: string; start: number; goal: number; done: boolean }
const KEY = 'dinomates-v1';
export const reset = (): Progress => ({
  unlocked: 1, stars: [], stickers: 0, ok: [], fail: [], hero: 0, voiceName: '', pitch: 1.6, clips: [], gl: {}, acc: {}, gear: 0, custom: [], childName: '',
  adventure: 0, mission: { day: '', start: 0, goal: 2, done: false }, missionStars: 0, coins: 0,
  playCount: {}, missCount: {}, timeLimit: 0, heroCustom: null,
});

const fixDino = (c: Partial<CustomDino> | undefined): CustomDino => ({
  id: c?.id || newDinoId(), name: c?.name || 'Mi dino',
  head: c?.head ?? 0, body: c?.body ?? 0, tail: c?.tail ?? 0, color: c?.color || '#5a9e48',
  pattern: c?.pattern ?? 0, extra: c?.extra ?? 0, eyes: c?.eyes ?? 0,
});

// Convierte el dino único de versiones anteriores en una colección
export function migrate(p: Progress): Progress {
  const raw = (p as unknown as { custom?: unknown }).custom;
  const list = Array.isArray(raw) ? raw : raw ? [raw] : [];
  p.custom = list.map(c => fixDino(c as Partial<CustomDino>));
  return p;
}

export function load(levels: number): Progress {
  let p = reset();
  try { p = migrate({ ...p, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') }); } catch { /* datos ilegibles */ }
  // Quien terminó la versión anterior encuentra abierto el siguiente nivel
  while (p.unlocked < levels && p.stars[p.unlocked - 1]) p.unlocked++;
  p.unlocked = Math.max(1, Math.min(p.unlocked, levels));
  return p;
}
export function save(p: Progress): boolean {
  try { localStorage.setItem(KEY, JSON.stringify(p)); return true; } catch { return false; }
}

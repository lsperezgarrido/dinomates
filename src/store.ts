export interface Progress {
  unlocked: number; stars: number[]; stickers: number; ok: number[]; fail: number[];
  hero: number; voiceName: string; pitch: number; clips: string[];
  gl: Record<string, number>; acc: Record<number, string[]>; gear: number; custom: CustomDino | null; childName: string;
  adventure: number; mission: Mission; missionStars: number; coins: number;
  playCount: Record<string, number>; missCount: Record<string, number>; timeLimit: number;
}
export interface CustomDino { name: string; head: number; body: number; tail: number; color: string }
export interface Mission { day: string; start: number; goal: number; done: boolean }
const KEY = 'dinomates-v1';
export const reset = (): Progress => ({
  unlocked: 1, stars: [], stickers: 0, ok: [], fail: [], hero: 0, voiceName: '', pitch: 1.6, clips: [], gl: {}, acc: {}, gear: 0, custom: null, childName: '',
  adventure: 0, mission: { day: '', start: 0, goal: 2, done: false }, missionStars: 0, coins: 0,
  playCount: {}, missCount: {}, timeLimit: 0,
});

export function load(levels: number): Progress {
  let p = reset();
  try { p = { ...p, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') }; } catch { /* datos ilegibles */ }
  // Quien terminó la versión anterior encuentra abierto el siguiente nivel
  while (p.unlocked < levels && p.stars[p.unlocked - 1]) p.unlocked++;
  p.unlocked = Math.max(1, Math.min(p.unlocked, levels));
  return p;
}
export function save(p: Progress): boolean {
  try { localStorage.setItem(KEY, JSON.stringify(p)); return true; } catch { return false; }
}

export type Kind = 'add' | 'sub' | 'mul' | 'div' | 'missing' | 'three' | 'seq';
export interface Question {
  kind: Kind; n: number[]; answer: number; options: number[]; say: string;
  parts: string[]; // piezas del enunciado; '?' es el hueco
}
export interface Level { name: string; icon: string; color: string; make: () => Question }

export const rnd = (min: number, max: number) => min + Math.floor(Math.random() * (max - min + 1));
export const shuffle = <T>(a: T[]) => {
  for (let i = a.length - 1; i > 0; i--) { const j = rnd(0, i); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};

export function options(answer: number, near: number[]): number[] {
  const MAX = 9999;
  const set = new Set<number>([answer]);
  const add = (v: number) => { if (v >= 0 && v <= MAX) set.add(v); };
  for (const d of shuffle(near)) if (set.size < 3) add(answer + d);
  for (let d = 1; set.size < 3; d++) { add(answer + d); add(answer - d); }
  return shuffle([...set]);
}

function make(kind: Kind, n: number[], answer: number, parts: string[], say: string): Question {
  const near = kind === 'mul' ? [-n[1], n[1], -1, 1, 10]
    : answer > 120 ? [-100, 100, -10, 10, 1]
    : answer > 20 ? [-10, 10, -1, 1, 2] : [-2, -1, 1, 2];
  return { kind, n, answer, parts, say, options: options(answer, near) };
}
const ask = '¿Cuánto es';
const add = (a: number, b: number) => make('add', [a, b], a + b, [`${a}`, '+', `${b}`], `${ask} ${a} más ${b}?`);
const sub = (a: number, b: number) => make('sub', [a, b], a - b, [`${a}`, '−', `${b}`], `${ask} ${a} menos ${b}?`);
const mul = (a: number, b: number) => make('mul', [a, b], a * b, [`${a}`, '×', `${b}`],
  `${a} ${a === 1 ? 'nido' : 'nidos'} con ${b === 1 ? '1 huevo' : `${b} huevos`}. ¿Cuántos huevos hay?`);

// Sumas de dos cifras, con o sin llevadas
function twoDigits(carry: boolean): Question {
  for (;;) {
    const a = rnd(11, 89), b = rnd(11, 88);
    if (((a % 10) + (b % 10) >= 10) === carry && (carry || a + b < 100)) return add(a, b);
  }
}

function sequence(steps: number[], max: number): Question {
  const step = steps[rnd(0, steps.length - 1)] * (rnd(0, 1) ? 1 : -1);
  const start = rnd(Math.abs(step) * 4, max - Math.abs(step) * 4);
  const nums = [0, 1, 2].map(i => start + i * step);
  const answer = start + 3 * step;
  return {
    kind: 'seq', n: [start, step], answer, parts: [...nums.map(String), '?'],
    options: options(answer, [-10, 10, -1, 1, step, -step]),
    say: `${step > 0 ? 'Contamos' : 'Cuenta atrás'}: ${nums.join(', ')}. ¿Qué número viene ahora?`,
  };
}

// El orden importa: el progreso guardado usa la posición de cada nivel
export const LEVELS: Level[] = [
  { name: 'Sumas pequeñas', icon: '🥚', color: '#ffd45c', make: () => add(rnd(1, 9), rnd(1, 9)) },
  { name: 'Sumas grandes', icon: '🌿', color: '#8fd66b', make: () => twoDigits(false) },
  { name: 'Sumas gigantes', icon: '🌋', color: '#ff9a62', make: () => twoDigits(true) },
  { name: 'Contar adelante y atrás', icon: '🐾', color: '#c7a6ff', make: () => sequence([1], 9999) },
  { name: 'Restas pequeñas', icon: '🍃', color: '#7fdcc4', make: () => { const a = rnd(2, 10); return sub(a, rnd(1, a)); } },
  { name: 'Restas medianas', icon: '🦴', color: '#ffb3c7', make: () => sub(rnd(11, 20), rnd(1, 10)) },
  { name: 'Restas grandes', icon: '☄️', color: '#8cc4ff', make: () => { const a = rnd(25, 99); return sub(a, rnd(11, a - 5)); } },
  { name: 'Multiplicar nidos', icon: '🪺', color: '#e8c07d', make: () => mul(rnd(2, 3), rnd(1, 5)) },
  { name: 'Súper multiplicar', icon: '👑', color: '#ffc93c', make: () => mul(rnd(2, 5), rnd(2, 10)) },
  // Niveles difíciles
  { name: 'Saltos de 10 y 100', icon: '🦘', color: '#b5e655', make: () => sequence([10, 100], 9999) },
  { name: 'Tres números', icon: '🌴', color: '#6fd3e8', make: () => {
    const [a, b, c] = [rnd(5, 30), rnd(5, 30), rnd(5, 30)];
    return make('three', [a, b, c], a + b + c, [`${a}`, '+', `${b}`, '+', `${c}`], `${ask} ${a} más ${b} más ${c}?`);
  } },
  { name: 'Número escondido', icon: '🔍', color: '#ffcf70', make: () => {
    const a = rnd(5, 50), x = rnd(3, 40);
    return make('missing', [a, x], x, [`${a}`, '+', '?', '=', `${a + x}`], `${a} más, ¿cuánto?, son ${a + x}.`);
  } },
  { name: 'Sumas de cientos', icon: '🦖', color: '#ff8f8f', make: () => add(rnd(101, 699), rnd(101, 299)) },
  { name: 'Restas de cientos', icon: '🌊', color: '#79b8ff', make: () => { const a = rnd(300, 999); return sub(a, rnd(101, a - 100)); } },
  { name: 'Tablas', icon: '⚡', color: '#ffe45c', make: () => mul(rnd(2, 10), rnd(2, 10)) },
  { name: 'Repartir comida', icon: '🍖', color: '#d9a6f0', make: () => {
    const d = rnd(2, 5), r = rnd(2, 6);
    return make('div', [d * r, d], r, [`${d * r}`, '÷', `${d}`],
      `Repartimos ${d * r} huevos en ${d} nidos. ¿Cuántos van en cada nido?`);
  } },
  { name: 'Sumas de miles', icon: '🏆', color: '#ffb13c', make: () => add(rnd(1001, 6999), rnd(101, 2999)) },
];

import type { Question } from './questions';
import { say, tune } from './audio';

const egg = '<button class="egg" aria-label="huevo"></button>';
const blocks = (v: number) =>
  '<button class="ten" data-step="10">10</button>'.repeat(Math.floor(v / 10)) + egg.repeat(v % 10);
const group = (v: number, cls = '') => `<div class="group ${cls}">${v > 12 ? blocks(v) : egg.repeat(v)}</div>`;
const num = (v: number | string) => `<b class="chip">${v}</b>`;

// Centenas, decenas y unidades: 342 -> 300 + 40 + 2
const places = (v: number) =>
  [...String(v)].map((d, i, a) => Number(d) * 10 ** (a.length - 1 - i)).filter(x => x > 0);

// Restar a saltos, de la pieza grande a la pequeña
function jumps(a: number, b: number) {
  const steps = places(b).flatMap(p => {
    const unit = 10 ** (String(p).length - 1);
    return Array<number>(p / unit).fill(unit);
  });
  let v = a;
  return num(v) + steps.map((d, i) => {
    v -= d;
    return `<small>−${d}</small>${num(i === steps.length - 1 ? '?' : v)}`;
  }).join('');
}

export function showHelp(q: Question, box: HTMLElement) {
  if (box.childElementCount) return;
  const [a, b, c] = q.n;
  switch (q.kind) {
    case 'seq':
      box.innerHTML = `<p class="arrow">${b > 0 ? `➡️ +${b}` : `⬅️ −${-b}`}</p>`;
      break;
    case 'mul':
      box.innerHTML = a * b <= 30
        ? Array.from({ length: a }, () => group(b, 'nest')).join('')
        : Array(a).fill(num(b)).join('<em>+</em>');
      break;
    case 'div':
      box.innerHTML = `<div class="group wide">${egg.repeat(a)}</div>` + '<div class="group nest"></div>'.repeat(b);
      break;
    case 'add':
      box.innerHTML = a < 100 && b < 100
        ? group(a) + group(b, 'second')
        : [a, b].map(v => `<div class="row-help">${places(v).map(num).join('<em>+</em>')}</div>`).join('');
      break;
    case 'three':
      box.innerHTML = `${num(a)}<em>+</em>${num(b)}<em>=</em>${num(a + b)}<div class="row-help">${num(a + b)}<em>+</em>${num(c)}<em>=</em>${num('?')}</div>`;
      break;
    case 'missing':
      box.innerHTML = `<p class="arrow">${num(a + b)}<em>−</em>${num(a)}<em>=</em>${num('?')}</p>`;
      break;
    case 'sub':
      box.innerHTML = a <= 20
        ? `<div class="group wide">${egg.repeat(a - b)}${egg.replace('"egg"', '"egg gone"').repeat(b)}</div>`
        : jumps(a, b);
  }
  // Al tocar cada pieza, se cuenta en voz alta
  let total = 0;
  box.querySelectorAll<HTMLButtonElement>('.egg:not(.gone), .ten').forEach(p => (p.onclick = () => {
    if (p.classList.contains('counted')) return;
    p.classList.add('counted');
    total += Number(p.dataset.step ?? 1);
    tune([400 + (total % 20) * 25]);
    say(String(total));
  }));
}

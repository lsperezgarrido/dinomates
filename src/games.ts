import { SPECIES, dino, wear, ACCESSORIES, BASE_ACC, customSvg } from './dino';
import { say, tune, chomp, roar } from './audio';
import { LEVELS, options, rnd, shuffle } from './questions';
import { save, newDinoId, type CustomDino } from './store';
import { arena, type Item } from './arena';
import { reward } from './rewards';
import { ROUND, app, state, nav, screen, el, tap, world, bubbles, heroHtml, later, celebrate, accOwned, extraAcc, owned, notePlay, noteMiss, heroIndex, heroMeat, heroSvg } from './core';

/* ---------- Tipos y utilidades ---------- */
interface Opt { html: string; ok: boolean; say?: string }
interface Round {
  key: string; say: string; board: string; opts: Opt[];
  thanks?: string;
  help?: (box: HTMLElement) => void;
  after?: (board: HTMLElement) => void;
  setup?: (board: HTMLElement) => void;
}
export interface Game { id: string; name: string; icon: string; color: string; levels?: number; round?: (lvl: number) => Round; start?: () => void }

const pick = <T>(a: T[]): T => a[rnd(0, a.length - 1)];
const sample = <T>(a: T[], n: number): T[] => shuffle([...a]).slice(0, n);
const ALL = SPECIES.map((_, i) => i);
const lvlOf = (id: string, max: number) => Math.min(state.p.gl[id] ?? 0, max - 1);
const bump = (id: string, max: number) => { state.p.gl[id] = Math.min((state.p.gl[id] ?? 0) + 1, max - 1); save(state.p); };
// Adaptatividad: con 4 o 5 aciertos a la primera el nivel sube (como siempre);
// con 0 o 1 en dos rondas seguidas baja un nivel, para que no se atasque en
// algo que aún le cuesta. Una ronda intermedia (2 o 3) rompe la racha, y bajar
// exige dos rondas flojas seguidas para que el nivel no rebote arriba y abajo.
// Los padres pueden seguir ajustándolo a mano en su zona.
const adapt = (id: string, max: number, first: number) => {
  if (max <= 1) return;
  if (first >= 4) { state.p.struggle[id] = 0; bump(id, max); return; }
  if (first <= 1) {
    state.p.struggle[id] = (state.p.struggle[id] ?? 0) + 1;
    if (state.p.struggle[id] >= 2) {
      state.p.gl[id] = Math.max(0, lvlOf(id, max) - 1);
      state.p.struggle[id] = 0;
    }
  } else state.p.struggle[id] = 0;
  save(state.p);
};
// A dónde vuelve el botón 🎮 de cada juego: al menú, o a Hoy si se entró desde Hoy
let exitTo: () => void = () => menu();
const PRAISE = ['¡Yupi!', '¡Bieeen!', '¡Eres un crack!', '¡Toma ya!', '¡Genial!', '¡Muy bien!'];
const numOpts = (ans: number, near: number[]): Opt[] => options(ans, near).map(v => ({ html: String(v), ok: v === ans }));
const stars = (first: number) => (first >= ROUND ? 3 : first >= 3 ? 2 : 1);
const chip = (v: number | string) => `<b class="chip">${v}</b>`;
const pic = (i: number) => `<div class="pic">${dino(i)}</div>`;

/* ---------- Motor de preguntas con burbujas ---------- */
function runQuiz(g: Game, n = 0, firstTry = 0, prev = '') {
  const max = g.levels ?? 1, lvl = lvlOf(g.id, max);
  let r = g.round!(lvl);
  for (let i = 0; i < 15 && r.key === prev; i++) r = g.round!(lvl);
  let mistakes = 0, solved = false;
  const slots = r.opts.length === 2 ? ['b3', 'b4'] : ['b0', 'b1', 'b2'];
  screen('game', `
    <header><button class="round back" aria-label="Juegos">🎮</button>
      <div class="dots" aria-hidden="true">${Array.from({ length: ROUND }, (_, i) => `<i class="${i < n ? 'done' : ''}">🥚</i>`).join('')}</div>
      <button class="round speak" aria-label="Repetir">🔊</button></header>
    <div class="board">${r.board}<div class="help"></div></div>
    <div class="arena ${world()}">${bubbles}
      ${r.opts.map((o, i) => `<button class="bubble ${slots[i]}" data-i="${i}" aria-label="Respuesta ${i + 1}">${o.html}</button>`).join('')}
      ${heroHtml()}</div>${r.help ? '<button class="hint hint2" aria-label="Ayuda">💡</button>' : ''}`);
  const help = () => { const box = el('.help'); if (r.help && !box.childElementCount) r.help(box); };
  r.setup?.(el('.board'));
  say(r.say);
  tap('.back', () => exitTo());
  tap('.speak', () => say(r.say));
  if (r.help) { tap('.hint', help); el('.hint').onpointerdown = e => e.stopPropagation(); }

  const answer = (b: HTMLElement) => {
    if (solved) return;
    const o = r.opts[Number(b.dataset.i)];
    if (!o.ok) {
      mistakes++; noteMiss(g.id);
      b.classList.add('off');
      tune([260, 220]);
      say(o.say ? `${o.say}. ¡Casi! Prueba otra vez.` : '¡Casi! Prueba otra vez.');
      help();
      return;
    }
    solved = true;
    chomp();
    b.classList.add('eaten');
    el('.hero-move').classList.add('happy');
    r.after?.(el('.board'));
    el('.dots').children[n].classList.add('done');
    tune([523, 659, 784, 1047]);
    celebrate(pick(PRAISE), r.thanks);
    const score = firstTry + (mistakes === 0 ? 1 : 0);
    later(() => {
      if (n + 1 < ROUND) return runQuiz(g, n + 1, score, r.key);
      adapt(g.id, max, score);
      if (g.id === 'money') { state.p.coins += stars(score); }
      save(state.p);
      reward(stars(score), () => runQuiz(g), () => exitTo());
    }, 2400);
  };
  const items: Item[] = [...app.querySelectorAll<HTMLElement>('.bubble')]
    .map(b => ({ el: b, x: 0, y: 0, eat: () => answer(b) }));
  state.stop = arena(el('.arena'), el('.hero-move'), items);
}

/* ---------- Dinosaurios ---------- */
const whois = (lvl: number): Round => {
  const mode = lvl === 0 ? 'shadow' : lvl === 1 ? 'name' : pick(['shadow', 'name']);
  const a = pick(ALL), sp = SPECIES[a];
  const similar = ALL.filter(i => i !== a && SPECIES[i].habitat === sp.habitat && SPECIES[i].meat === sp.meat);
  const pool = lvl >= 2 && similar.length >= 2 ? similar : ALL.filter(i => i !== a);
  const ids = shuffle([a, ...sample(pool, 2)]);
  const opts = ids.map(i => ({ html: dino(i), ok: i === a, say: `Ese es ${SPECIES[i].name}` }));
  const clue = (box: HTMLElement) => {
    box.innerHTML = `<p class="arrow">${{ sea: '🌊', land: '🌳', sky: '☁️' }[sp.habitat]} ${sp.meat ? '🍖' : '🌿'}</p>`;
  };
  if (mode === 'shadow') {
    return { key: `s${ids}`, say: '¿Quién es este dino?', board: `<div class="pic">${dino(a, 'shadow')}</div>`, opts,
      help: clue, thanks: `¡Es ${sp.name}!`, after: b => { b.querySelector('.pic')!.innerHTML = dino(a); } };
  }
  return { key: `n${ids}`, say: `Toca a ${sp.name}`, opts, help: clue, thanks: `¡Muy bien! Es ${sp.name}.`,
    board: `<div class="name">${sp.name}</div><button class="listen" aria-label="Escuchar">🔊</button>`,
    setup: b => { b.querySelector<HTMLElement>('.listen')!.onclick = () => say(`Toca a ${sp.name}`); } };
};

const HOMES = [['sea', '🌊', 'el mar'], ['land', '🌳', 'la tierra'], ['sky', '☁️', 'el cielo']] as const;
const where = (lvl: number): Round => {
  const kind = lvl === 0 ? 'home' : lvl === 1 ? 'diet' : pick(['home', 'diet']);
  const a = pick(kind === 'diet' ? ALL.filter(i => !SPECIES[i].omni) : ALL), sp = SPECIES[a];
  const board = `${pic(a)}<div class="name">${sp.name}</div>`;
  if (kind === 'home') {
    const home = HOMES.find(h => h[0] === sp.habitat)!;
    return { key: `h${a}`, board, say: `¿Dónde vive ${sp.name}?`, thanks: `${sp.name} vive en ${home[2]}.`,
      opts: HOMES.map(h => ({ html: `<span class="em">${h[1]}</span>`, ok: h[0] === sp.habitat, say: `Ahí vive ${h[2] === 'el mar' ? 'un pez' : h[2] === 'el cielo' ? 'un pájaro' : 'un animal de tierra'}` })) };
  }
  return { key: `d${a}`, board, say: `¿Qué come ${sp.name}?`, thanks: `${sp.name} come ${sp.meat ? 'carne' : 'plantas'}.`,
    opts: [{ html: '<span class="em">🍖</span>', ok: sp.meat, say: 'Eso es carne' }, { html: '<span class="em">🌿</span>', ok: !sp.meat, say: 'Eso son plantas' }] };
};

const bars = (ids: number[]) => {
  const max = Math.max(...ids.map(i => SPECIES[i].size));
  return '<div class="scale">' + ids.map(i =>
    `<div class="bar" style="width:${Math.max(SPECIES[i].size / max * 100, 18)}%;background:${SPECIES[i].hex}"><span class="mini">${dino(i)}</span><b>${SPECIES[i].size} m</b></div>`).join('') + '</div>';
};
const sizes = (lvl: number): Round => {
  if (lvl <= 1) {
    const count = lvl === 0 ? 2 : 3;
    let ids: number[];
    do { ids = sample(ALL, count); } while (new Set(ids.map(i => SPECIES[i].size)).size < count ||
      (lvl === 0 && Math.max(...ids.map(i => SPECIES[i].size)) < 2 * Math.min(...ids.map(i => SPECIES[i].size))));
    const big = lvl === 0 || Math.random() < .5;
    const sizesOf = ids.map(i => SPECIES[i].size);
    const target = big ? Math.max(...sizesOf) : Math.min(...sizesOf);
    return {
      key: `z${ids}${big}`, board: `<div class="prompt">${big ? '📏⬆️' : '📏⬇️'}</div>`,
      say: big ? '¿Cuál es el más grande?' : '¿Cuál es el más pequeño?',
      thanks: big ? 'Es el más grande.' : 'Es el más pequeño.',
      opts: ids.map(i => ({ html: dino(i), ok: SPECIES[i].size === target, say: `Ese es ${SPECIES[i].name}` })),
      help: box => { box.innerHTML = bars(ids); },
      after: b => { b.querySelector('.help')!.innerHTML = bars(ids); },
    };
  }
  let b = 0, s = 0;
  do { b = pick(ALL); s = pick(ALL); } while (b === s || SPECIES[b].wing || SPECIES[s].wing || SPECIES[b].size % SPECIES[s].size !== 0 ||
    SPECIES[b].size / SPECIES[s].size < 2 || SPECIES[b].size / SPECIES[s].size > 12);
  const ans = SPECIES[b].size / SPECIES[s].size;
  return {
    key: `c${b}${s}`, say: `¿Cuántos ${SPECIES[s].name} caben en ${SPECIES[b].name}?`, thanks: `Caben ${ans}.`,
    board: `<div class="prompt"><span class="mini inl">${dino(s)}</span> ➡️ <span class="mini inl">${dino(b)}</span> ❓</div>${bars([b, s])}`,
    opts: numOpts(ans, [-1, 1, 2, 3]),
    help: box => { box.innerHTML = `<div class="row-help">${Array(ans).fill(`<span class="mini inl">${dino(s)}</span>`).join('')}</div>`; },
  };
};

/* ---------- Números ---------- */
function digitsHelp(nums: number[], box: HTMLElement) {
  const L = Math.max(...nums.map(n => String(n).length));
  const strs = nums.map(n => String(n).padStart(L, ' '));
  let k = 0;
  while (k < L && strs.every(s => s[k] === strs[0][k])) k++;
  box.innerHTML = strs.map(s => `<div class="row-help">${[...s].map((c, i) => `<b class="chip ${i === k ? 'hl' : ''}">${c === ' ' ? '&nbsp;' : c}</b>`).join('')}</div>`).join('');
}

const compare = (lvl: number): Round => {
  const max = [20, 100, 1000, 9999][lvl], count = lvl === 0 ? 2 : 3;
  const nums = new Set<number>();
  const base = rnd(Math.floor(max / 10) + 1, max - 100 > 0 ? max - 100 : max);
  while (nums.size < count) nums.add(lvl === 3 ? base + rnd(0, 99) : rnd(1, max));
  const list = [...nums], big = lvl === 0 || Math.random() < .5;
  const target = big ? Math.max(...list) : Math.min(...list);
  return {
    key: `${list}${big}`, say: `¿Cuál es el número más ${big ? 'grande' : 'pequeño'}?`,
    board: `<div class="prompt">${big ? '⬆️ el más grande' : '⬇️ el más pequeño'}</div>`,
    opts: list.map(v => ({ html: String(v), ok: v === target })), thanks: `Es el ${target}.`,
    help: box => digitsHelp(list, box),
  };
};

const around = (lvl: number): Round => {
  const max = [20, 100, 1000, 9999][lvl];
  const kind = lvl === 0 ? 'after' : lvl === 1 ? pick(['after', 'before']) : lvl === 2 ? 'between' : pick(['after', 'before', 'between']);
  const n = rnd(3, max - 2);
  const gap = (c: string) => `<i class="${c}">?</i>`;
  const [parts, say, ans, arrow] = kind === 'after'
    ? [`<i>${n}</i>${gap('gap')}`, `¿Qué número viene después del ${n}?`, n + 1, '➡️ +1']
    : kind === 'before'
    ? [`${gap('gap')}<i>${n}</i>`, `¿Qué número va antes del ${n}?`, n - 1, '⬅️ −1']
    : [`<i>${n - 1}</i>${gap('gap')}<i>${n + 1}</i>`, `¿Qué número va entre el ${n - 1} y el ${n + 1}?`, n, '➡️ +1'];
  return {
    key: `${kind}${n}`, say: say as string, thanks: `Es el ${ans}.`,
    board: `<div class="seq">${parts}</div>`, opts: numOpts(ans as number, [-1, 1, 2, -2, 10, -10]),
    help: box => { box.innerHTML = `<p class="arrow">${arrow}</p>`; },
    after: b => { const g = b.querySelector('.gap')!; g.textContent = String(ans); g.className = 'res'; },
  };
};

const pairs = (v: number) => {
  const full = Math.floor(v / 2);
  return Array(full).fill('<span class="pair"><i class="egg"></i><i class="egg"></i></span>').join('') +
    (v % 2 ? '<span class="pair"><i class="egg"></i></span>' : '');
};
const parity = (lvl: number): Round => {
  const PAR = { html: '<span class="pi">👬<small>PAR</small></span>' }, ODD = { html: '<span class="pi">🧍<small>IMPAR</small></span>' };
  const tip = (box: HTMLElement) => { box.innerHTML = '<p class="arrow">👬 todos con pareja = par · 🧍 sobra uno = impar</p>'; say('Si todos tienen pareja, es par. Si sobra uno, es impar.'); };
  if (lvl === 3) {
    const wantEven = Math.random() < .5;
    const good = rnd(10, 499);
    const ans = (good % 2 === 0) === wantEven ? good : good + 1;
    const pool: number[] = [];
    for (let v = 10; v <= 500; v++) if ((v % 2 === 0) !== wantEven && v !== ans) pool.push(v);
    const bad = shuffle(pool).slice(0, 2);
    return { key: `p${ans}${bad}`, say: `¿Cuál es el número ${wantEven ? 'par' : 'impar'}?`, thanks: `El ${ans} es ${wantEven ? 'par' : 'impar'}.`,
      board: `<div class="prompt">${wantEven ? '👬 PAR' : '🧍 IMPAR'}</div>`,
      opts: shuffle([ans, ...bad]).map(v => ({ html: String(v), ok: v === ans })),
      help: box => { box.innerHTML = '<p class="arrow">Mira la última cifra: 0 2 4 6 8 son pares</p>'; } };
  }
  const n = lvl === 0 ? rnd(1, 10) : lvl === 1 ? rnd(11, 20) : rnd(11, 99), even = n % 2 === 0;
  const board = lvl < 2 ? `${lvl === 1 ? `<div class="prompt">${n}</div>` : ''}<div class="help2">${pairs(n)}</div>` : `<div class="prompt">${n}</div>`;
  return { key: `q${n}`, say: `¿El ${n} es par o impar?`, thanks: `El ${n} es ${even ? 'par' : 'impar'}.`, board,
    opts: [{ ...PAR, ok: even }, { ...ODD, ok: !even }], help: lvl < 2 ? tip : box => { box.innerHTML = `<p class="arrow">Última cifra: ${n % 10}</p>`; } };
};

const double = (lvl: number): Round => {
  const dbl = lvl === 0 || Math.random() < .5;
  const lim = [5, 10, 50, 250][lvl];
  const x = dbl ? rnd(1, lim) : rnd(1, lim) * 2;
  const ans = dbl ? x * 2 : x / 2;
  return {
    key: `${dbl}${x}`, say: dbl ? `¿Cuál es el doble de ${x}?` : `¿Cuál es la mitad de ${x}?`, thanks: `Es ${ans}.`,
    board: `<div class="prompt">${dbl ? 'El doble de' : 'La mitad de'} ${chip(x)}</div>`,
    opts: numOpts(ans, dbl ? [-x, x, -1, 1, 2] : [-1, 1, 2, -2, ans]),
    help: box => {
      const eggs = (v: number) => `<div class="group">${'<i class="egg"></i>'.repeat(v)}</div>`;
      box.innerHTML = x <= 20 ? (dbl ? eggs(x) + eggs(x) : `<div class="group">${'<i class="egg"></i>'.repeat(x)}</div><p class="arrow">➗ en 2 nidos</p>`)
        : dbl ? `<div class="row-help">${chip(x)}<em>+</em>${chip(x)}</div>` : `<p class="arrow">${chip(x)} → 2 partes iguales</p>`;
    },
  };
};

const SYM = [['🔴', '🟦', '🟡', '🟢', '🟣', '🟠'], ['🦕', '🦖', '🥚', '🌋', '🌴', '🦴']];
const pattern = (lvl: number): Round => {
  if (lvl === 3) {
    const kind = pick(['add', 'add', 'dbl']);
    const step = pick([2, 3, 5, 10]);
    const seq = kind === 'dbl' ? [1, 2, 4, 8, 16] : Array.from({ length: 5 }, (_, i) => step * (i + 1));
    const ans = seq[4];
    return { key: `${kind}${step}`, say: '¿Qué número sigue?', thanks: `Sigue el ${ans}.`,
      board: `<div class="seq pat">${seq.slice(0, 4).map(v => `<i>${v}</i>`).join('')}<i class="gap">?</i></div>`,
      opts: numOpts(ans, [-1, 1, step, -step, ans]), help: box => { box.innerHTML = `<p class="arrow">${kind === 'dbl' ? '✌️ el doble' : `➡️ +${step}`}</p>`; },
      after: b => { const g = b.querySelector('.gap')!; g.textContent = String(ans); g.className = 'res'; } };
  }
  const set = pick(SYM), unit = lvl === 0 ? 'AB' : lvl === 1 ? pick(['AAB', 'ABB', 'AB']) : pick(['ABC', 'AABB', 'ABC']);
  const letters = [...new Set(unit)], syms = sample(set, letters.length + 1);
  const map = Object.fromEntries(letters.map((l, i) => [l, syms[i]]));
  const show = lvl === 0 ? 5 : 7;
  const seq = Array.from({ length: show + 1 }, (_, i) => map[unit[i % unit.length]]);
  const ans = seq[show];
  const wrong = sample(set.filter(s => s !== ans), 2);
  return { key: `${seq}`, say: '¿Qué sigue?', thanks: '¡Sigue ese!',
    board: `<div class="seq pat">${seq.slice(0, show).map(s => `<i>${s}</i>`).join('')}<i class="gap">❓</i></div>`,
    opts: shuffle([ans, ...wrong]).map(s => ({ html: `<span class="em">${s}</span>`, ok: s === ans })),
    help: box => { box.innerHTML = `<p class="arrow">🔁 se repite: ${unit.split('').map(l => map[l]).join('')}</p>`; },
    after: b => { const g = b.querySelector('.gap')!; g.textContent = ans; g.className = 'res'; } };
};

/* ---------- Reloj ---------- */
function clockSvg(h: number, m: number, numbers = true): string {
  const hd = ((h % 12) + m / 60) * 30, md = m * 6;
  const ticks = !numbers ? '' : Array.from({ length: 12 }, (_, i) =>
    `<line x1="100" y1="8" x2="100" y2="${i % 3 === 0 ? 22 : 17}" stroke="#2f4858" stroke-width="${i % 3 === 0 ? 5 : 3}" stroke-linecap="round" transform="rotate(${i * 30} 100 100)"/>`).join('');
  const nums = numbers ? Array.from({ length: 12 }, (_, i) => {
    const n = i + 1, a = n * 30 * Math.PI / 180;
    return `<text x="${100 + 68 * Math.sin(a)}" y="${100 - 68 * Math.cos(a) + 8}" font-size="22" font-weight="800" text-anchor="middle" fill="#2f4858">${n}</text>`;
  }).join('') : '';
  const hand = (cls: string, len: number, w: number, color: string, deg: number) =>
    `<line class="${cls}" x1="100" y1="100" x2="100" y2="${100 - len}" stroke="${color}" stroke-width="${w}" stroke-linecap="round" style="transform-origin:100px 100px;transform:rotate(${deg}deg);transition:transform .5s"/>`;
  return `<svg viewBox="0 0 200 200" class="clock" aria-hidden="true"><circle cx="100" cy="100" r="94" fill="#fff" stroke="#ff8a4c" stroke-width="8"/>${ticks}${nums}${hand('mh', numbers ? 76 : 58, 5, '#e8662c', md)}${hand('hh', numbers ? 50 : 38, 8, '#2f4858', hd)}<circle cx="100" cy="100" r="7" fill="#2f4858"/></svg>`;
}
const fmt = (h: number, m: number) => `${h}:${String(m).padStart(2, '0')}`;
// Cómo se dice la hora; con menos=true, las y cuarenta y cinco se dicen "menos cuarto"
function phrase(h: number, m: number, menos = true) {
  const H = menos && m === 45 ? (h % 12) + 1 : h;
  const name = H === 1 ? 'la una' : `las ${H}`;
  const rest = m === 0 ? ' en punto' : m === 15 ? ' y cuarto' : m === 30 ? ' y media' : m === 45 && menos ? ' menos cuarto' : ` y ${m}`;
  return { text: name + rest, verb: H === 1 ? 'Es' : 'Son' };
}
const MINS = [[0], [0, 30], [0, 15, 30, 45], [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55]];
const wrapH = (h: number) => ((h - 1 + 12) % 12) + 1;

const clock = (lvl: number): Round => {
  const h = rnd(1, 12), m = pick(MINS[lvl]), ans = fmt(h, m);
  const cand = new Map<string, [number, number]>();
  for (const mm of shuffle([...MINS[Math.max(lvl, 1)]])) cand.set(fmt(h, mm), [h, mm]);
  cand.set(fmt(wrapH(h + 1), m), [0, 0]); cand.set(fmt(wrapH(h - 1), m), [0, 0]);
  cand.delete(ans);
  const wrong = sample([...cand.keys()], 2);
  const p = phrase(h, m);
  return {
    key: ans, say: '¿Qué hora es?', thanks: `${p.verb} ${p.text}.`,
    board: clockSvg(h, m), opts: shuffle([ans, ...wrong]).map(t => ({ html: t, ok: t === ans, say: `Esas son las ${t}` })),
    help: box => { box.innerHTML = '<p class="arrow">corta = hora · larga = minutos</p>'; say('La manecilla corta dice la hora y la larga dice los minutos.'); },
  };
};

function clockset() {
  const g = { id: 'clockset' };
  const lvl = lvlOf(g.id, 4);
  let n = 0, first = 0;
  const round = (prev = '') => {
    let h = rnd(1, 12), m = pick(MINS[lvl]);
    for (let i = 0; i < 12 && fmt(h, m) === prev; i++) { h = rnd(1, 12); m = pick(MINS[lvl]); }
    const p = phrase(h, m, false);
    let stage = 0, mistakes = 0;
    const nums = Array.from({ length: 12 }, (_, i) => {
      const k = i + 1, a = k * 30 * Math.PI / 180;
      return `<button class="cnum" data-n="${k}" style="left:${50 + 40 * Math.sin(a)}%;top:${50 - 40 * Math.cos(a)}%">${k}</button>`;
    }).join('');
    screen('clockset', `
      <header><button class="round back" aria-label="Juegos">🎮</button>
        <div class="dots" aria-hidden="true">${Array.from({ length: ROUND }, (_, i) => `<i class="${i < n ? 'done' : ''}">🥚</i>`).join('')}</div>
        <button class="round speak" aria-label="Repetir">🔊</button></header>
      <div class="board"><div class="digital">${fmt(h, m)}</div></div>
      <div class="cbox">${clockSvg(12, 0, false)}${nums}</div>`);
    const instruction = `Pon ${p.text}.${m ? ' Primero la hora y luego los minutos.' : ''}`;
    say(instruction);
    tap('.back', () => exitTo()); tap('.speak', () => say(instruction));
    const hh = () => app.querySelector<SVGElement>('.hh')!.style, mh = () => app.querySelector<SVGElement>('.mh')!.style;
    tap('.cnum', b => {
      const k = Number(b.dataset.n);
      const want = stage === 0 ? h : m / 5;
      if (k !== want) {
        mistakes++; b.classList.add('off'); tune([260, 220]);
        say(stage === 0 ? `Ese es el ${k}. La manecilla corta marca la hora.` : `Ese es el ${k}. La larga marca los minutos.`);
        return;
      }
      tune([523, 659]);
      if (stage === 0) { hh().transform = `rotate(${h * 30}deg)`; stage = m === 0 ? 2 : 1; if (stage === 1) { say('¡Bien! Ahora los minutos.'); app.querySelectorAll('.cnum').forEach(x => x.classList.remove('off')); return; } }
      else { mh().transform = `rotate(${m * 6}deg)`; hh().transform = `rotate(${(h + m / 60) * 30}deg)`; stage = 2; }
      app.querySelectorAll('.cnum').forEach(x => ((x as HTMLButtonElement).disabled = true));
      tune([523, 659, 784, 1047]);
      el('.dots').children[n].classList.add('done');
      celebrate(pick(PRAISE), `${p.verb} ${p.text}.`);
      if (mistakes === 0) first++;
      later(() => {
        if (++n < ROUND) return round(fmt(h, m));
        adapt(g.id, 4, first);
        reward(stars(first), () => { n = 0; first = 0; round(); }, () => exitTo());
      }, 2600);
    });
  };
  round();
}

/* ---------- Monedas ---------- */
const coin = (v: number) => `<span class="coin c${v}">${v}</span>`;
const money = (lvl: number): Round => {
  if (lvl === 3 && Math.random() < .6) {
    const pay = pick([10, 20]), price = rnd(1, pay - 1), ans = pay - price, item = pick(['🍦', '🍎', '🍪', '🎈', '🧃']);
    return { key: `m${price}${pay}`, say: `Esto cuesta ${price}. Pagas con ${pay}. ¿Cuánto te devuelven?`, thanks: `Te devuelven ${ans}.`,
      board: `<div class="row-help"><span class="item">${item}</span>${chip(price)}<em>→</em>${coin(pay)}</div>`,
      opts: numOpts(ans, [-1, 1, 2, -2, 5, -5]), help: box => { box.innerHTML = `<p class="arrow">${chip(price)} ➡️ ${chip(pay)} ¿cuánto falta?</p>`; } };
  }
  const den = [[1], [1, 2, 5], [1, 2, 5, 10], [1, 2, 5, 10]][lvl], cap = [8, 20, 50, 50][lvl];
  let coins: number[];
  do { coins = Array.from({ length: lvl === 0 ? rnd(2, 8) : rnd(3, 6) }, () => pick(den)); } while (coins.reduce((a, b) => a + b, 0) > cap);
  coins.sort((a, b) => b - a);
  const ans = coins.reduce((a, b) => a + b, 0);
  return { key: `${coins}`, say: '¿Cuánto dinero hay?', thanks: `Hay ${ans}.`,
    board: `<div class="row-help coins">${coins.map(coin).join('')}</div>`, opts: numOpts(ans, [-1, 1, 2, -2, 5, -5, 10, -10]),
    setup: board => {
      let total = 0;
      board.querySelectorAll<HTMLElement>('.coin').forEach((c, i) => (c.onclick = () => {
        if (c.classList.contains('counted')) return;
        c.classList.add('counted'); total += coins[i]; tune([400 + total * 8]); say(String(total));
      }));
    },
    help: box => {
      box.innerHTML = '<p class="arrow">👆 Toca cada moneda para contar</p>';
      say('Toca cada moneda para contar cuánto hay.');
    } };
};

/* ---------- Letras, colores y emociones ---------- */
const WORDS = [
  { e: '🦕', w: 'dinosaurio', l: 'D' }, { e: '🥚', w: 'huevo', l: 'H' }, { e: '🌋', w: 'volcán', l: 'V' },
  { e: '🐟', w: 'pez', l: 'P' }, { e: '🦣', w: 'mamut', l: 'M' }, { e: '🌙', w: 'luna', l: 'L' },
  { e: '☀️', w: 'sol', l: 'S' }, { e: '🌳', w: 'árbol', l: 'A' }, { e: '🪺', w: 'nido', l: 'N' },
  { e: '🪨', w: 'roca', l: 'R' }, { e: '🔥', w: 'fuego', l: 'F' },
];
const LN: Record<string, string> = { D: 'de', H: 'hache', V: 'uve', P: 'pe', M: 'eme', L: 'ele', S: 'ese', A: 'a', N: 'ene', R: 'erre', F: 'efe' };
const letters = (lvl: number): Round => {
  const pool = lvl === 0 ? WORDS.slice(0, 6) : WORDS, a = pick(pool);
  const mode = lvl <= 1 ? 'letter' : lvl === 2 ? 'word' : pick(['letter', 'word']);
  if (mode === 'letter') {
    const ids = shuffle([a, ...sample(pool.filter(x => x !== a), 2)]);
    return { key: `L${a.l}${ids.map(x => x.l)}`, say: `¿Cuál empieza con la letra ${LN[a.l]}?`, thanks: `${a.w} empieza con ${LN[a.l]}.`,
      board: `<div class="letter">${a.l}${a.l.toLowerCase()}</div>`,
      opts: ids.map(x => ({ html: `<span class="em">${x.e}</span>`, ok: x === a, say: `Eso es ${x.w}` })) };
  }
  const ls = shuffle([a.l, ...sample(pool.filter(x => x.l !== a.l).map(x => x.l), 2)]);
  return { key: `W${a.w}${ls}`, say: `¿Con qué letra empieza ${a.w}?`, thanks: `${a.w} empieza con ${LN[a.l]}.`,
    board: `<div class="pic em">${a.e}</div><div class="name">${a.w}</div>`,
    opts: ls.map(l => ({ html: l, ok: l === a.l, say: `Esa es la ${LN[l]}` })) };
};

const COLORS = [
  ['rojo', '#e53935'], ['azul', '#1e88e5'], ['amarillo', '#fdd835'], ['verde', '#43a047'], ['naranja', '#fb8c00'],
  ['morado', '#8e24aa'], ['rosa', '#f48fb1'], ['marrón', '#795548'], ['gris', '#9e9e9e'], ['negro', '#212121'],
];
const FACES = [['😀', 'contento'], ['😢', 'triste'], ['😠', 'enfadado'], ['😨', 'asustado'], ['😮', 'sorprendido'], ['😴', 'con sueño']];
const colors = (lvl: number): Round => {
  const mode = lvl <= 1 ? 'color' : lvl === 2 ? 'dino' : 'face';
  if (mode === 'color') {
    const pool = COLORS.slice(0, lvl === 0 ? 6 : 10), ids = sample(pool, 3), a = pick(ids);
    return { key: `C${ids.map(x => x[0])}${a[0]}`, say: `Toca el color ${a[0]}`, thanks: `Es el ${a[0]}.`, board: '<div class="prompt">🎨</div>',
      opts: ids.map(c => ({ html: `<span class="dot" style="background:${c[1]}"></span>`, ok: c === a, say: `Ese es el ${c[0]}` })) };
  }
  if (mode === 'dino') {
    const named = ALL.filter(i => SPECIES[i].color);
    const a = pick(named), col = SPECIES[a].color;
    const others = sample(named.filter(i => SPECIES[i].color !== col), 2);
    const ids = shuffle([a, ...others]);
    return { key: `D${ids}`, say: `¿Cuál es el dino ${col}?`, thanks: `Es ${col}.`, board: '<div class="prompt">🎨🦕</div>',
      opts: ids.map(i => ({ html: dino(i), ok: i === a, say: `Ese es ${SPECIES[i].color}` })) };
  }
  const ids = sample(FACES, 3), a = pick(ids);
  return { key: `F${ids.map(x => x[1])}${a[1]}`, say: `¿Quién está ${a[1]}?`, thanks: `Está ${a[1]}.`, board: '<div class="prompt">🙂</div>',
    opts: ids.map(f => ({ html: `<span class="em">${f[0]}</span>`, ok: f === a, say: `Ese está ${f[1]}` })) };
};

/* ---------- Formas y sonidos ---------- */
const SHAPES: [string, string][] = [
  ['círculo', '<circle cx="100" cy="100" r="74"/>'],
  ['cuadrado', '<rect x="30" y="30" width="140" height="140" rx="10"/>'],
  ['triángulo', '<polygon points="100,20 178,170 22,170"/>'],
  ['rombo', '<polygon points="100,16 184,100 100,184 16,100"/>'],
  ['estrella', '<polygon points="100,18 122,76 184,76 134,112 152,172 100,138 48,172 66,112 16,76 78,76"/>'],
  ['corazón', '<path d="M100 174C42 132 18 98 18 70 18 42 40 22 66 22 82 22 94 32 100 44 106 32 118 22 134 22 160 22 182 42 182 70 182 98 158 132 100 174z"/>'],
];
// Todas las formas van del mismo color: así se elige por la forma, no por el color
const shapeSvg = (i: number) =>
  `<svg viewBox="0 0 200 200" aria-hidden="true"><g fill="#ffb13c">${SHAPES[i][1]}</g></svg>`;
const shapes = (lvl: number): Round => {
  const max = [3, 5, SHAPES.length][lvl];
  const ids = sample(Array.from({ length: max }, (_, i) => i), 3);
  const a = pick(ids);
  return {
    key: `F${ids}${a}`, say: `Toca el ${SHAPES[a][0]}`, thanks: `¡Es el ${SHAPES[a][0]}!`,
    board: `<div class="prompt">🔺</div><div class="pic shap">${shapeSvg(a)}</div>`,
    opts: ids.map(i => ({ html: shapeSvg(i), ok: i === a, say: `Ese es el ${SHAPES[i][0]}` })),
  };
};

// Palabras con el mismo sonido inicial, agrupadas por letra
const SOUNDS: Record<string, [string, string][]> = {
  m: [['🐒', 'mono'], ['🍎', 'manzana'], ['🦋', 'mariposa']],
  l: [['🌙', 'luna'], ['🦁', 'león'], ['🍋', 'limón']],
  s: [['☀️', 'sol'], ['🐍', 'serpiente'], ['🪑', 'silla']],
  p: [['🐟', 'pez'], ['🍞', 'pan'], ['⚽', 'pelota']],
  t: [['🐢', 'tortuga'], ['🚂', 'tren'], ['☕', 'taza']],
  g: [['🐱', 'gato'], ['🎈', 'globo'], ['🌻', 'girasol']],
  c: [['🏠', 'casa'], ['🐎', 'caballo'], ['🥥', 'coco']],
};
const sounds = (lvl: number): Round => {
  const keys = Object.keys(SOUNDS);
  const k = pick(keys);
  const [model, same] = sample(SOUNDS[k], 2);
  const others = sample(keys.filter(x => x !== k).flatMap(x => SOUNDS[x]), lvl === 0 ? 1 : 2);
  const ids = shuffle([same, ...others]);
  return {
    key: `S${model[1]}${ids.map(x => x[1])}`, say: `¿Cuál empieza como ${model[1]}?`,
    thanks: `${same[1]} empieza igual.`,
    board: `<div class="pic em">${model[0]}</div><div class="name">${model[1]}</div>`,
    opts: ids.map(x => ({ html: `<span class="em">${x[0]}</span>`, ok: x === same, say: `Eso es ${x[1]}` })),
  };
};

/* ---------- Parejas ---------- */
function memory() {
  const lvl = lvlOf('memory', 4), npairs = [4, 6, 6, 8][lvl], shadow = lvl >= 2;
  const cards = shuffle(sample(ALL, npairs).flatMap(id => [{ id, sh: false }, { id, sh: shadow }]));
  screen('memory', `
    <header><button class="round back" aria-label="Juegos">🎮</button></header>
    <div class="cards">${cards.map((c, i) => `<button class="card" data-i="${i}" aria-label="carta"><span class="cb">❓</span><span class="cf">${dino(c.id, c.sh ? 'shadow' : false)}</span></button>`).join('')}</div>`);
  say('Busca las parejas.');
  tap('.back', () => exitTo());
  const btn = [...app.querySelectorAll<HTMLElement>('.card')];
  let open = -1, lock = false, moves = 0, found = 0;
  btn.forEach((b, i) => (b.onclick = () => {
    if (lock || b.classList.contains('up') || b.classList.contains('done')) return;
    b.classList.add('up'); tune([480 + i * 15]);
    if (open < 0) { open = i; return; }
    const a = open; open = -1; moves++;
    if (cards[a].id !== cards[i].id) {
      lock = true; tune([260]);
      later(() => { btn[a].classList.remove('up'); b.classList.remove('up'); lock = false; }, 900);
      return;
    }
    [a, i].forEach(k => { btn[k].classList.add('done'); btn[k].querySelector('.cf')!.innerHTML = dino(cards[k].id); });
    tune([523, 659, 784]); say(SPECIES[cards[i].id].name);
    if (++found === npairs) later(() => {
      const s = moves <= npairs + 2 ? 3 : moves <= npairs * 2 ? 2 : 1;
      adapt('memory', 4, s >= 2 ? 4 : 0);
      reward(s, memory, () => exitTo());
    }, 2200);
  }));
}

/* ---------- Fósiles ---------- */
function fossils() {
  let n = 0;
  const dig = () => {
    const a = pick(ALL), sp = SPECIES[a];
    screen('digging', `
      <header><button class="round back" aria-label="Juegos">🎮</button>
        <div class="dots" aria-hidden="true">${[0, 1, 2].map(i => `<i class="${i < n ? 'done' : ''}">🦴</i>`).join('')}</div><span></span></header>
      <div class="dig"><div class="under">${dino(a, 'fossil')}</div><canvas></canvas></div>`);
    say('¡Rasca la tierra con el dedo! ¿Qué habrá escondido?');
    tap('.back', () => exitTo());
    let done = false, tick = 0, nextTimer = 0;
    const goNext = () => {
      clearTimeout(nextTimer);
      if (n < 3) dig(); else reward(3, () => { n = 0; dig(); }, () => exitTo());
    };
    const reveal = () => {
      if (done) return;
      done = true;
      d.wipe();
      el('.under').innerHTML = dino(a);
      roar(a); tune([523, 659, 784, 1047]);
      say(`¡Un ${sp.name}! ${sp.fact}`);
      n++;
      el('.dig').insertAdjacentHTML('beforeend', '<button class="big next-dig" aria-label="Seguir">▶</button>');
      tap('.next-dig', goNext);
      nextTimer = later(goNext, 6000);
    };
    const d = dirt(el<HTMLCanvasElement>('canvas'), 56, () => {
      if (!done && ++tick % 6 === 0 && d.cleared() > 0.5) reveal();
    });
  };
  dig();
}

/* ---------- Mi dino: comer, bañarse y vestirse ---------- */
function care() {
  const i = heroIndex(), sp = SPECIES[state.p.hero];
  const food = world() === 'sea' ? '🐟' : heroMeat() ? '🍖' : '🌿';
  screen('care', `
    <header><button class="round back" aria-label="Juegos">🎮</button><b class="hearts">🤍🤍🤍🤍🤍</b><span></span></header>
    <div class="arena stage ${world()}">${bubbles}<div class="pet"></div></div>
    <div class="tools"><button class="big t-feed" aria-label="Dar de comer">${food}</button><button class="big t-bath" aria-label="Bañar">🛁</button><button class="big t-dress" aria-label="Vestir con complementos">👑</button></div>
    <div class="tray"></div>`);
  tap('.back', () => exitTo());
  const pet = el('.pet'), tray = el('.tray');
  const draw = () => { pet.innerHTML = i < 0 ? heroSvg() : wear(i, state.p.acc[i]); };
  draw();
  let hearts = 0, dirtCount = 0, bathTimer = 0, full = false;
  const clearBath = () => {
    if (!bathTimer) return;
    clearTimeout(bathTimer);
    state.timers = state.timers.filter(t => t !== bathTimer);
    bathTimer = 0;
  };
  const jump = () => { pet.classList.remove('jumpy'); void pet.offsetWidth; pet.classList.add('jumpy'); };
  const setHearts = () => { el('.hearts').textContent = '❤️'.repeat(hearts) + '🤍'.repeat(5 - hearts); };
  const modes: Record<string, () => void> = {
    feed() {
      tray.innerHTML = Array(5).fill(`<button class="food2" aria-label="Dar de comer">${food}</button>`).join('');
      say('¡Dale de comer!');
      tap('.food2', b => {
        if (full || b.classList.contains('eaten')) return;
        b.classList.add('eaten'); chomp(); jump();
        say(pick(['¡Ñam ñam!', '¡Qué rico!', '¡Mmm, qué bueno!']));
        later(() => { b.classList.remove('eaten'); }, 500);
        if (++hearts >= 5) {
          hearts = 5; full = true; setHearts(); roar(i); say('¡Barriga llena! ¡Gracias!');
          later(() => { hearts = 0; full = false; setHearts(); }, 2500);
        } else setHearts();
      });
    },
    bath() {
      tray.innerHTML = '<p class="arrow">🧽 ¡Frota el barro con el dedo!</p>';
      say('¡A bañarse! Frota el barro con el dedo.');
      const mud = () => {
        pet.querySelectorAll('.spot, .pop').forEach(s => s.remove());
        dirtCount = 6;
        for (let k = 0; k < 6; k++) pet.insertAdjacentHTML('beforeend', `<i class="spot" style="left:${rnd(18, 80)}%;top:${rnd(18, 80)}%"></i>`);
      };
      mud();
      const clean = (e: PointerEvent) => {
        const t = document.elementFromPoint(e.clientX, e.clientY);
        if (!(t instanceof HTMLElement) || !t.classList.contains('spot')) return;
        const pop = document.createElement('u');
        pop.className = 'pop'; pop.textContent = '🫧';
        pop.style.left = t.style.left; pop.style.top = t.style.top;
        t.replaceWith(pop);
        later(() => pop.remove(), 700);
        tune([700 + dirtCount * 60]);
        if (--dirtCount === 0) { tune([523, 659, 784, 1047]); say('¡Limpio y reluciente!'); jump(); bathTimer = later(mud, 3000); }
      };
      const stage = el('.stage'); stage.onpointermove = clean; stage.onpointerdown = clean;
    },
    dress() {
      // Solo los complementos desbloqueados: los 6 primeros y los ganados tras la colección
      const access = ACCESSORIES.slice(0, BASE_ACC + accOwned());
      const left = extraAcc() - accOwned();
      tray.innerHTML = access.map(a => `<button class="acc2 ${(state.p.acc[i] ?? []).includes(a[0]) ? 'on' : ''}" data-e="${a[0]}" aria-label="Complemento ${a[0]}" aria-pressed="${(state.p.acc[i] ?? []).includes(a[0])}">${a[0]}</button>`).join('')
        + (left > 0 ? `<p class="arrow">🔒 ${left} más al terminar la colección</p>` : '');
      say('¡Elige qué ponerle!');
      tap('.acc2', b => {
        const e = b.dataset.e!, list = state.p.acc[i] ?? [];
        state.p.acc[i] = list.includes(e) ? list.filter(x => x !== e) : [...list, e];
        b.classList.toggle('on'); b.setAttribute('aria-pressed', String(b.classList.contains('on')));
        save(state.p); draw(); tune([660, 880]); jump();
      });
    },
  };
  const go = (m: string) => { clearBath(); el('.stage').onpointermove = null; el('.stage').onpointerdown = null; pet.querySelectorAll('.spot, .pop').forEach(s => s.remove()); modes[m](); };
  tap('.t-feed', () => go('feed')); tap('.t-bath', () => go('bath')); tap('.t-dress', () => go('dress'));
  go('feed');
}

/* ---------- Juegos de rascar ---------- */
interface Dirt { cleared: () => number; wipe: () => void }
// Capa de tierra que se rasca con el dedo sobre lo que haya debajo
function dirt(cv: HTMLCanvasElement, brush: number, onScratch?: () => void): Dirt {
  const box = cv.parentElement!, w = (cv.width = box.clientWidth), h = (cv.height = box.clientHeight);
  const c = cv.getContext('2d', { willReadFrequently: true })!;
  c.fillStyle = '#a9774a'; c.fillRect(0, 0, w, h);
  for (let k = 0, n = Math.round(w * h / 1200); k < n; k++) {
    c.fillStyle = pick(['#8d6038', '#c08b58', '#7a5230']);
    c.beginPath(); c.arc(rnd(0, w), rnd(0, h), rnd(3, 11), 0, 7); c.fill();
  }
  c.globalCompositeOperation = 'destination-out'; c.lineWidth = brush; c.lineCap = 'round';
  let last: [number, number] | null = null;
  const at = (e: PointerEvent): [number, number] => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  const stroke = (a: [number, number], b: [number, number]) => { c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); };
  cv.onpointerdown = e => { cv.setPointerCapture(e.pointerId); last = at(e); stroke(last, last); onScratch?.(); };
  cv.onpointerup = cv.onpointercancel = () => { last = null; };
  cv.onpointermove = e => { if (!last) return; const p = at(e); stroke(last, p); last = p; onScratch?.(); };
  return {
    cleared() {
      const d = c.getImageData(0, 0, w, h).data;
      let clear = 0, total = 0;
      for (let i = 3; i < d.length; i += 148) { total++; if (d[i] < 100) clear++; }
      return clear / total;
    },
    wipe() { cv.classList.add('gone'); },
  };
}

interface SRound {
  key: string; say: string; html: string; thanks?: string;
  setup: (choose: (ok: boolean, msg?: string) => void) => void;
}
function runScratch(id: string, levels: number, make: (lvl: number) => SRound, n = 0, first = 0, prev = '') {
  const lvl = lvlOf(id, levels);
  let r = make(lvl);
  for (let i = 0; i < 15 && r.key === prev; i++) r = make(lvl);
  let mistakes = 0, solved = false;
  screen('scratch', `
    <header><button class="round back" aria-label="Juegos">🎮</button>
      <div class="dots" aria-hidden="true">${Array.from({ length: ROUND }, (_, i) => `<i class="${i < n ? 'done' : ''}">🥚</i>`).join('')}</div>
      <button class="round speak" aria-label="Repetir">🔊</button></header>
    <div class="sc">${r.html}</div>`);
  say(r.say);
  tap('.back', () => exitTo()); tap('.speak', () => say(r.say));
  r.setup((ok, msg) => {
    if (solved) return;
    if (!ok) { mistakes++; tune([260, 220]); say(msg ?? '¡Casi! Prueba otra vez.'); return; }
    solved = true;
    tune([523, 659, 784, 1047]);
    el('.dots').children[n].classList.add('done');
    celebrate(pick(PRAISE), r.thanks);
    const score = first + (mistakes === 0 ? 1 : 0);
    later(() => {
      if (n + 1 < ROUND) return runScratch(id, levels, make, n + 1, score, r.key);
      adapt(id, levels, score);
      reward(stars(score), () => runScratch(id, levels, make), () => exitTo());
    }, 2800);
  });
}

// Botones de respuesta con números; marca los fallos y avisa al motor
function numberButtons(opts: Opt[], choose: (ok: boolean, msg?: string) => void) {
  tap('.ansb', b => {
    const o = opts[Number(b.dataset.i)];
    if (!o.ok) { b.classList.add('off'); (b as HTMLButtonElement).disabled = true; }
    else b.classList.add('right');
    choose(o.ok, `Ese es el ${o.html}. ¡Casi! Prueba otra vez.`);
  });
}
const answersHtml = (opts: Opt[]) =>
  `<div class="ans">${opts.map((o, i) => `<button class="big ansb" data-i="${i}">${o.html}</button>`).join('')}</div>`;

// 1) Rasca y cuenta: cuántos huesos, huevos... hay enterrados
const KINDS = [['🦴', 'huesos'], ['🥚', 'huevos'], ['🦷', 'dientes'], ['🐚', 'conchas']];
const scount = (lvl: number): SRound => {
  const [emoji, word] = pick(KINDS);
  const n = [rnd(1, 5), rnd(3, 9), rnd(8, 16), rnd(5, 12)][lvl];
  const other = lvl === 3 ? pick(KINDS.filter(k => k[0] !== emoji)) : null;
  const m = other ? rnd(3, 8) : 0, cols = 5;
  const slots = sample(Array.from({ length: cols * 4 }, (_, i) => i), n + m);
  const items = slots.map((s, i) =>
    `<button class="it ${i < n ? 't' : ''}" style="left:${(s % cols) * 20 + rnd(1, 4)}%;top:${Math.floor(s / cols) * 25 + rnd(2, 6)}%">${i < n ? emoji : other![0]}</button>`).join('');
  const opts = numOpts(n, [-1, 1, 2, -2]);
  return {
    key: `${emoji}${n}${m}`, thanks: `Hay ${n} ${word}.`,
    say: `¿Cuántos ${word} hay? Rasca la tierra para encontrarlos.`,
    html: `<div class="dig"><div class="items">${items}</div><canvas></canvas></div><button class="hint hint2" aria-label="Quitar la tierra">💡</button>${answersHtml(opts)}`,
    setup: choose => {
      let wiped = false, moves = 0, total = 0;
      const d = dirt(el<HTMLCanvasElement>('canvas'), 52, () => {
        if (!wiped && ++moves % 6 === 0 && d.cleared() > 0.55) { wiped = true; d.wipe(); }
      });
      // Permite contar tocando cada objeto en cuanto queda descubierto
      app.querySelectorAll<HTMLElement>('.it.t').forEach(it => (it.onclick = () => {
        if (it.classList.contains('counted')) return;
        it.classList.add('counted'); total++; tune([400 + total * 25]); say(String(total));
      }));
      tap('.hint', () => { wiped = true; d.wipe(); });
      numberButtons(opts, choose);
    },
  };
};

// 2) Rasca y calcula: los dos números están tapados con tierra
const scratchCalc = (levels: number[]) => (lvl: number): SRound => {
  const q = LEVELS[levels[lvl]].make();
  const [a, op, b] = q.parts;
  const opts = q.options.map(v => ({ html: String(v), ok: v === q.answer }));
  const patch = (v: string) => `<div class="patch"><span>${v}</span><canvas></canvas></div>`;
  return {
    key: q.parts.join(''), thanks: `${a} ${op === '+' ? 'más' : op === '−' ? 'menos' : 'por'} ${b} son ${q.answer}.`,
    say: 'Rasca la tierra para descubrir los números.',
    html: `<div class="srow">${patch(a)}<em>${op}</em>${patch(b)}<em>=</em><div class="patch q"><span>?</span></div></div>
      <button class="hint hint2" aria-label="Quitar la tierra">💡</button>${answersHtml(opts)}`,
    setup: choose => {
      let told = false;
      const ds: Dirt[] = [];
      const check = () => {
        if (told || ds.length < 2 || ds.some(d => d.cleared() < 0.5)) return;
        told = true; ds.forEach(d => d.wipe()); say(q.say);
      };
      app.querySelectorAll<HTMLCanvasElement>('.patch canvas').forEach(cv => {
        let moves = 0;
        ds.push(dirt(cv, 34, () => { if (++moves % 5 === 0) check(); }));
      });
      tap('.hint', () => { told = true; ds.forEach(d => d.wipe()); say(q.say); });
      numberButtons(opts, choose);
    },
  };
};
const ssum = scratchCalc([0, 1, 5, 8]);
const ssub = scratchCalc([4, 5, 6, 13]);

// 3) Excava y encuentra: tres huecos con tierra y algo escondido en cada uno
const sfind = (lvl: number): SRound => {
  let items: string[], labels: string[], target: number, say: string, thanks: string, board = '';
  if (lvl === 0) {
    const ids = sample(ALL, 3);
    items = ids.map(i => dino(i)); labels = ids.map(i => SPECIES[i].name); target = rnd(0, 2);
    say = `¿Dónde está ${labels[target]}? Rasca para buscarlo.`; thanks = `¡Ahí está ${labels[target]}!`;
  } else if (lvl === 1) {
    const nums = sample(Array.from({ length: 99 }, (_, i) => i + 1), 3);
    items = nums.map(v => `<b class="num">${v}</b>`); labels = nums.map(String); target = rnd(0, 2);
    say = `¿Dónde está el ${nums[target]}? Rasca para buscarlo.`; thanks = `¡Ahí está el ${nums[target]}!`;
  } else if (lvl === 2) {
    const nums = sample(Array.from({ length: 899 }, (_, i) => i + 100), 3), big = Math.random() < .5;
    const goal = big ? Math.max(...nums) : Math.min(...nums);
    items = nums.map(v => `<b class="num">${v}</b>`); labels = nums.map(String); target = nums.indexOf(goal);
    board = `<div class="prompt">${big ? '⬆️ el más grande' : '⬇️ el más pequeño'}</div>`;
    say = `Rasca los tres y busca el número más ${big ? 'grande' : 'pequeño'}.`; thanks = `¡Es el ${goal}!`;
  } else {
    const q = LEVELS[pick([0, 5, 8])].make(), vals = shuffle(options(q.answer, [-1, 1, 2, -2]));
    items = vals.map(v => `<b class="num">${v}</b>`); labels = vals.map(String); target = vals.indexOf(q.answer);
    board = `<div class="sum">${q.parts.map(p => (/\d/.test(p) ? `<i>${p}</i>` : `<em>${p}</em>`)).join('')}<em>=</em><i>?</i></div>`;
    say = 'Rasca y busca el resultado de la cuenta.'; thanks = `¡Es ${q.answer}!`;
  }
  return {
    key: labels.join() + target, say, thanks,
    html: `${board}<div class="cards3">${items.map((it, i) =>
      `<div class="col"><div class="scard"><div class="under">${it}</div><canvas></canvas></div><button class="big pick" data-i="${i}" aria-label="Elegir">👆</button></div>`).join('')}</div>`,
    setup: choose => {
      const cvs = [...app.querySelectorAll<HTMLCanvasElement>('.scard canvas')];
      const ds = cvs.map(cv => dirt(cv, 40));
      tap('.pick', b => {
        const i = Number(b.dataset.i);
        ds[i].wipe();
        if (i === target) { ds.forEach(d => d.wipe()); b.classList.add('right'); choose(true); }
        else { b.classList.add('off'); (b as HTMLButtonElement).disabled = true; choose(false, `Ese es ${/^\d/.test(labels[i]) ? 'el ' : ''}${labels[i]}. ¡Casi! Sigue buscando.`); }
      });
    },
  };
};

/* ---------- Matemáticas nuevas (tanda 1) ---------- */
const placesOf = (v: number) => [Math.floor(v / 1000), Math.floor(v % 1000 / 100), Math.floor(v % 100 / 10), v % 10];
const block = (cls: string, n: number) => Array(n).fill(`<i class="blk ${cls}"></i>`).join('');
const blocksHtml = (v: number) => {
  const [th, hu, te, un] = placesOf(v);
  return `<div class="blocks">${block('th', th)}${block('hu', hu)}${block('te', te)}${block('un', un)}</div>`;
};
const digitChips = (v: number) => [...String(v)].map((d, i, a) => `<b class="chip p${a.length - 1 - i}">${d}</b>`).join('');

const buildNumber = (lvl: number): Round => {
  const v = rnd([11, 101, 1001, 1001][lvl], [99, 999, 9999, 9999][lvl]);
  const near = v > 1000 ? [-1000, 1000, -100, 100, -10, 10, -1, 1]
    : v > 100 ? [-100, 100, -10, 10, -1, 1] : [-10, 10, -1, 1, 2];
  return {
    key: `N${v}`, say: `Construye el número ${v} con bloques.`, thanks: `Es el ${v}.`,
    board: `<div class="prompt">🔢</div><div class="sum">${digitChips(v)}</div>`,
    opts: options(v, near).map(n => ({ html: `<div class="bblocks">${blocksHtml(n)}</div>`, ok: n === v, say: `Ese es el ${n}` })),
    help: box => { box.innerHTML = `<div class="row-help">${digitChips(v)}</div>`; },
  };
};

const volcano = (lvl: number): Round => {
  const [start, step] = [[10, 1], [20, 1], [100, 10], [100, 5]][lvl];
  const n = rnd(3, Math.floor(start / step));
  const nums = [n, n - 1, n - 2].map(k => k * step);
  const ans = (n - 3) * step;
  return {
    key: `V${n}${step}`, say: `Cuenta atrás: ${nums.join(', ')}. ¿Qué número viene ahora?`,
    thanks: `Viene el ${ans}.`,
    board: `<div class="prompt">🌋</div><div class="seq pat">${nums.map(x => `<i>${x}</i>`).join('')}<i class="gap">❓</i></div>`,
    opts: numOpts(ans, [-step, step, -2 * step, 2 * step]),
    help: box => { box.innerHTML = `<p class="arrow">⬅️ −${step}</p>`; },
    after: b => {
      const g = b.querySelector('.gap');
      if (g) { g.textContent = String(ans); g.className = 'res'; }
      if (ans === 0) b.insertAdjacentHTML('beforeend', '<div class="eruption">🌋💥</div>');
    },
  };
};

const river = (lvl: number): Round => {
  const step = [2, 5, 10, 10][lvl], max = [20, 50, 100, 200][lvl];
  const n = rnd(1, Math.floor(max / step) - 3);
  const nums = [n, n + 1, n + 2].map(k => k * step);
  const ans = (n + 3) * step;
  return {
    key: `R${n}${step}`, say: `El Mosasaurus salta de ${step} en ${step}. ¿Dónde pisa ahora?`,
    thanks: `Pisa en el ${ans}.`,
    board: `<div class="prompt">🌊 <span class="mini inl">${dino(0)}</span> ➡️</div><div class="stones">${nums.map(x => `<b>${x}</b>`).join('')}<b class="gap">?</b></div>`,
    opts: numOpts(ans, [step, -step, 2 * step, -2 * step]),
    help: box => { box.innerHTML = `<p class="arrow">➡️ +${step}</p>`; },
    after: b => { const g = b.querySelector('.gap'); if (g) { g.textContent = String(ans); g.className = 'res'; } },
  };
};

function guessNumber() {
  const g = { id: 'guess' };
  const max = [20, 50, 100][lvlOf(g.id, 3)];
  let n = 0, first = 0;
  const round = (prev = 0) => {
    let secret = rnd(1, max);
    for (let i = 0; i < 12 && secret === prev; i++) secret = rnd(1, max);
    let lo = 1, hi = max, wrong = false, mid = Math.floor((lo + hi) / 2);
    screen('guess', `
      <header><button class="round back" aria-label="Juegos">🎮</button>
        <div class="dots" aria-hidden="true">${Array.from({ length: ROUND }, (_, i) => `<i class="${i < n ? 'done' : ''}">🥚</i>`).join('')}</div>
        <button class="round speak" aria-label="Repetir">🔊</button></header>
      <div class="board"><div class="prompt">🤔</div>
        <div class="guess-range"><b class="lo">${lo}</b><span>→</span><b class="mid">${mid}</b><span>→</span><b class="hi">${hi}</b></div>
        <div class="guess-bar"><i style="left:${(lo - 1) / max * 100}%;width:${(hi - lo + 1) / max * 100}%"></i></div></div>
      <div class="guess-btns"><button class="big down" aria-label="El número es menor o igual">🔽<span class="gbar down"><i></i><i></i><i></i></span></button>
        <button class="big up" aria-label="El número es mayor">🔼<span class="gbar up"><i></i><i></i><i></i></span></button></div>`);
    const ask = () => say(`Pienso un número. ¿Es mayor que ${mid}? Si es mayor, toca arriba; si no, toca abajo.`);
    tap('.back', () => exitTo());
    tap('.speak', ask);
    const choose = (up: boolean) => {
      if (lo === hi) return;
      const ok = secret > mid;
      if (ok !== up) { wrong = true; tune([260, 220]); say(`¡Casi! Es ${ok ? 'mayor' : 'menor o igual'} que ${mid}.`); return; }
      if (up) lo = mid + 1; else hi = mid;
      tune([523, 659]);
      if (lo === hi) {
        el('.mid').textContent = String(lo);
        el('.lo').textContent = String(lo);
        el('.hi').textContent = String(lo);
        say(`¡Es el ${lo}!`);
        tune([523, 659, 784, 1047]);
        el('.dots').children[n].classList.add('done');
        if (!wrong) first++;
        later(() => {
          if (++n < ROUND) return round(lo);
          adapt(g.id, 3, first);
          reward(stars(first), () => { n = 0; first = 0; round(); }, () => exitTo());
        }, 2200);
      } else {
        mid = Math.floor((lo + hi) / 2);
        el('.mid').textContent = String(mid);
        el('.lo').textContent = String(lo);
        el('.hi').textContent = String(hi);
        const bar = app.querySelector<HTMLElement>('.guess-bar i');
        if (bar) { bar.style.left = `${(lo - 1) / max * 100}%`; bar.style.width = `${(hi - lo + 1) / max * 100}%`; }
        ask();
      }
    };
    tap('.up', () => choose(true));
    tap('.down', () => choose(false));
    ask();
  };
  round();
}

const PARTS: [string, string, string, number][] = [
  ['mitad', 'tarta', 'cake', 2], ['tercio', 'pizza', 'pizza', 3], ['cuarto', 'huevo', 'egg', 4],
];
const pieceHtml = (n: number, shape: string) => {
  const bg = n === 2 ? 'linear-gradient(90deg,#ffd23f 50%,#fff 50%)'
    : `conic-gradient(#ffd23f 0 ${360 / n}deg,#fff ${360 / n}deg 360deg)`;
  return `<div class="piece ${shape}" style="background:${bg}"></div>`;
};
const parts = (lvl: number): Round => {
  const idx = lvl === 0 ? 0 : lvl === 1 ? pick([0, 1]) : rnd(0, 2);
  const [name, food, shape, n] = PARTS[idx];
  const opts = shuffle(PARTS.map(([nm, , sh, k]) => ({ html: pieceHtml(k, sh), ok: k === n, say: `Esa es la ${nm}` })));
  return {
    key: `P${opts.map(o => o.say).join('')}`, say: `Esta ${food} está partida en ${n} partes iguales. ¿Cuál es la ${name}?`,
    thanks: `La ${name} es una de ${n} partes.`,
    board: `<div class="prompt">🍰</div><div class="big-piece">${pieceHtml(n, shape)}</div>`, opts,
  };
};

const DAYS = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo'];
const MONTHS = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const calendar = (lvl: number): Round => {
  const months = lvl >= 2, arr = months ? MONTHS : DAYS;
  const i = rnd(0, arr.length - 1), next = lvl === 0 || Math.random() < .5;
  const j = next ? (i + 1) % arr.length : (i - 1 + arr.length) % arr.length;
  const ans = arr[j];
  const opts = shuffle([ans, ...sample(arr.filter(x => x !== ans), 2)])
    .map(v => ({ html: `<b class="chip">${v}</b>`, ok: v === ans, say: v }));
  const qSay = `¿Qué ${months ? 'mes' : 'día'} viene ${next ? 'después' : 'antes'} del ${arr[i]}? ${opts.map(o => o.say).join(', ')}.`;
  return {
    key: `C${months ? 'm' : 'd'}${i}${next}`, say: qSay,
    thanks: `Es ${ans}.`,
    board: `<div class="prompt">${months ? '📅' : '🗓️'} ${next ? '➡️' : '⬅️'}</div><div class="cal-row">${arr.map((v, k) => `<b class="chip ${k === i ? 'hl' : ''}">${v}</b>`).join('')}</div>`,
    opts,
  };
};

const timeWords = (h: number, m: number) => h === 1 ? `la una${m ? ` y ${m}` : ''}` : `las ${h}${m ? ` y ${m}` : ''}`;
const elapsed = (lvl: number): Round => {
  if (lvl === 3) {
    const h = rnd(0, 23);
    const name = h < 12 ? 'mañana' : h < 20 ? 'tarde' : 'noche';
    const opts = shuffle([['🌅', 'mañana'], ['☀️', 'tarde'], ['🌙', 'noche']].map(([e, nm]) =>
      ({ html: `<span class="em">${e}</span><small>${nm}</small>`, ok: nm === name, say: `Es de ${nm}` })));
    return { key: `T${name}${h}`, say: `Son las ${h}. ¿Es de mañana, tarde o noche?`, thanks: `Es de ${name}.`,
      board: `<div class="prompt">🕒</div><div class="digital">${fmt(h, 0)}</div>`, opts };
  }
  const h = rnd(1, 12), dur = [1, 2, 3, 2][lvl], m = lvl === 0 ? 0 : pick([0, 30]);
  const end = ((h - 1 + dur) % 12) + 1, ans = fmt(end, m);
  const cand = new Set<string>([ans]);
  for (const d of [1, -1, 2, -2]) cand.add(fmt((((h - 1 + dur + d) % 12) + 12) % 12 + 1, m));
  cand.delete(ans);
  const wrong = sample([...cand], 2);
  return {
    key: `E${h}${dur}${m}`, say: `Empieza a ${timeWords(h, m)} y dura ${dur} ${dur === 1 ? 'hora' : 'horas'}. ¿A qué hora acaba?`,
    thanks: `Acaba a ${timeWords(end, m)}.`,
    board: `<div class="prompt">🕒➡️</div><div class="digital">${fmt(h, m)} + ${dur}h</div>`,
    opts: shuffle([ans, ...wrong]).map(t => ({ html: t, ok: t === ans, say: `Son las ${t}` })),
  };
};

const symmetry = (lvl: number): Round => {
  const a = pick(ALL);
  const pool = lvl >= 2 ? ALL.filter(i => i !== a && SPECIES[i].habitat === SPECIES[a].habitat) : ALL.filter(i => i !== a);
  const ids = shuffle([a, ...sample(pool, 2)]);
  const right = (i: number) => `<svg viewBox="100 0 100 150" aria-hidden="true">${SPECIES[i].art}</svg>`;
  return {
    key: `Y${ids.join()}`, say: 'A este dino le falta la mitad. ¿Qué parte le pones?', thanks: `Es un ${SPECIES[a].name}.`,
    board: `<div class="prompt">🧩</div><div class="half"><svg viewBox="0 0 100 150" aria-hidden="true">${SPECIES[a].art}</svg></div><div class="half-line"></div>`,
    opts: ids.map(i => ({ html: right(i), ok: i === a, say: `Es un ${SPECIES[i].name}` })),
    after: b => { const h = b.querySelector('.half'); if (h) h.innerHTML = dino(a); },
  };
};

const charts = (lvl: number): Round => {
  const count = lvl === 0 ? 2 : 3;
  const ids = sample(ALL, count);
  const amounts = ids.map(() => rnd(1, lvl === 0 ? 4 : 6));
  if (lvl >= 2) while (new Set(amounts).size < count) amounts[rnd(0, count - 1)] = rnd(1, 6);
  const board = `<div class="prompt">📊</div><div class="chart">${ids.map((id, i) =>
    `<div class="chart-row"><span class="mini">${dino(id)}</span><span class="bar-squares">${'■'.repeat(amounts[i])}</span></div>`).join('')}</div>`;
  if (lvl >= 2 && Math.random() < .5) {
    const target = amounts.indexOf(Math.max(...amounts));
    return {
      key: `G${ids.join()}${amounts.join()}más`, say: '¿De cuál hay más?', thanks: `Hay más ${SPECIES[ids[target]].name}.`,
      board, opts: shuffle(ids.map((id, i) => ({ html: `<span class="mini">${dino(id)}</span>`, ok: i === target, say: `Ese es el ${SPECIES[id].name}` }))),
    };
  }
  const idx = rnd(0, count - 1), ans = amounts[idx];
  return {
    key: `G${ids.join()}${amounts.join()}${idx}`, say: `¿Cuántos ${SPECIES[ids[idx]].name} hay?`, thanks: `Hay ${ans}.`,
    board, opts: numOpts(ans, [-1, 1, 2, -2]),
  };
};
/* ---------- Dinosaurios y ciencia (tanda 2) ---------- */
function puzzle() {
  const g = { id: 'puzzle' }, dims = [[2, 2], [3, 2], [3, 3]][lvlOf(g.id, 3)];
  const [cols, rows] = dims, total = cols * rows;
  let n = 0, first = 0;
  const round = (prev = 0) => {
    let a = pick(ALL);
    for (let i = 0; i < 12 && a === prev; i++) a = pick(ALL);
    const art = SPECIES[a].art;
    const probe = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    probe.setAttribute('viewBox', '0 0 200 150');
    probe.style.cssText = 'position:absolute;width:1px;height:1px;overflow:hidden;visibility:hidden';
    probe.innerHTML = art;
    document.body.appendChild(probe);
    let bb = { x: 0, y: 0, width: 200, height: 150 };
    try { const b = (probe as SVGSVGElement).getBBox(); if (b.width > 4 && b.height > 4) bb = b; } catch { /* sin medidas */ }
    probe.remove();
    const pad = Math.max(4, Math.max(bb.width, bb.height) * .06);
    const vx = bb.x - pad, vy = bb.y - pad, vw = bb.width + pad * 2, vh = bb.height + pad * 2;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vx} ${vy} ${vw} ${vh}">${art}</svg>`;
    const uri = 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
    const tiles = shuffle(Array.from({ length: total }, (_, i) => i));
    if (tiles.every((v, i) => v === i)) [tiles[0], tiles[1]] = [tiles[1], tiles[0]];
    let sel = -1, mistakes = 0;
    screen('puzzle', `
      <header><button class="round back" aria-label="Juegos">🎮</button>
        <div class="dots" aria-hidden="true">${Array.from({ length: ROUND }, (_, i) => `<i class="${i < n ? 'done' : ''}">🥚</i>`).join('')}</div>
        <button class="round speak" aria-label="Repetir">🔊</button></header>
      <div class="puzzle-ref">${dino(a)}</div>
      <div class="puzzle-grid" style="--cols:${cols};--rows:${rows};aspect-ratio:${vw}/${vh}"></div>
      <button class="hint hint2" aria-label="Ayuda">💡</button>`);
    const done = () => tiles.every((v, i) => v === i);
    const render = () => {
      el('.puzzle-grid').innerHTML = tiles.map((p, i) => {
        const x = (p % cols) / (cols - 1) * 100, y = Math.floor(p / cols) / (rows - 1) * 100;
        return `<button class="ptile ${i === sel ? 'sel' : ''}" data-i="${i}" aria-label="Pieza"
          style="background-image:url('${uri}');background-size:${cols * 100}% ${rows * 100}%;background-position:${x}% ${y}%"></button>`;
      }).join('');
      tap('.ptile', b => choose(Number(b.dataset.i)));
    };
    const finish = () => {
      tune([523, 659, 784, 1047]); say(`¡Es un ${SPECIES[a].name}!`);
      el('.dots').children[n].classList.add('done');
      if (!mistakes) first++;
      later(() => {
        if (++n < ROUND) return round(a);
        adapt(g.id, 3, first);
        reward(stars(first), () => { n = 0; first = 0; round(); }, () => exitTo());
      }, 2200);
    };
    const choose = (i: number) => {
      if (sel < 0) { sel = i; render(); return; }
      if (sel === i) { sel = -1; render(); return; }
      [tiles[sel], tiles[i]] = [tiles[i], tiles[sel]];
      sel = -1; render(); tune([523, 660]);
      if (done()) finish();
    };
    tap('.back', () => exitTo());
    tap('.speak', () => say('Toca dos piezas para cambiarlas. Forma el dino.'));
    tap('.hint', () => {
      const i = tiles.findIndex((v, k) => v !== k);
      if (i < 0) return;
      const j = tiles.indexOf(i);
      [tiles[i], tiles[j]] = [tiles[j], tiles[i]];
      mistakes++; render(); say('Mira, esta pieza va aquí.');
      if (done()) finish();
    });
    render();
    say('Toca dos piezas para cambiarlas. Forma el dino.');
  };
  round();
}

function skeleton() {
  const g = { id: 'skeleton' };
  const slots = [[50, 16], [37, 38], [63, 38], [36, 62], [64, 62]];
  const pieces = ['💀', '🩻', '🦴', '🦵', '🐾'];
  let n = 0;
  const round = () => {
    const a = pick(ALL);
    screen('skeleton', `
      <header><button class="round back" aria-label="Juegos">🎮</button>
        <div class="dots" aria-hidden="true">${Array.from({ length: ROUND }, (_, i) => `<i class="${i < n ? 'done' : ''}">🦴</i>`).join('')}</div>
        <button class="round speak" aria-label="Repetir">🔊</button></header>
      <div class="skeleton-stage">
        <div class="sk-shape">${dino(a, 'fossil')}</div>
        ${slots.map(([x, y], i) => `<i class="bone-slot" data-i="${i}" style="left:${x}%;top:${y}%"></i>`).join('')}
        ${slots.map((_, i) => `<button class="bone" data-i="${i}" aria-label="Hueso"
          style="left:${16 + (i % 3) * 32}%;top:${68 + Math.floor(i / 3) * 12}%">${pieces[i]}</button>`).join('')}
      </div>`);
    let drag: HTMLElement | null = null, offX = 0, offY = 0, placed = 0;
    tap('.back', () => exitTo());
    tap('.speak', () => say('Arrastra cada hueso a su sitio.'));
    const stage = el('.skeleton-stage');
    const findSlot = (cx: number, cy: number) => [...app.querySelectorAll<HTMLElement>('.bone-slot')].find(s => {
      if (s.classList.contains('filled')) return false;
      const r = s.getBoundingClientRect();
      return cx >= r.left - 12 && cx <= r.right + 12 && cy >= r.top - 12 && cy <= r.bottom + 12;
    });
    stage.onpointerdown = e => {
      const b = (e.target as HTMLElement).closest<HTMLElement>('.bone');
      if (!b || b.classList.contains('fixed')) return;
      const r = b.getBoundingClientRect();
      offX = e.clientX - r.left; offY = e.clientY - r.top;
      drag = b; b.classList.add('dragging'); b.style.pointerEvents = 'none'; b.setPointerCapture(e.pointerId);
    };
    stage.onpointermove = e => {
      if (!drag) return;
      const r = stage.getBoundingClientRect();
      drag.style.left = (e.clientX - r.left - offX) + 'px';
      drag.style.top = (e.clientY - r.top - offY) + 'px';
      const over = findSlot(e.clientX, e.clientY);
      app.querySelectorAll('.bone-slot').forEach(s => s.classList.toggle('hover', s === over));
    };
    const finish = () => {
      tune([523, 659, 784, 1047]); say(`¡Esqueleto listo! Es un ${SPECIES[a].name}.`);
      el('.dots').children[n].classList.add('done');
      later(() => {
        if (++n < ROUND) return round();
        bump(g.id, 1);
        reward(3, () => { n = 0; round(); }, () => exitTo());
      }, 2400);
    };
    stage.onpointerup = e => {
      if (!drag) return;
      app.querySelectorAll('.bone-slot').forEach(s => s.classList.remove('hover'));
      const slot = findSlot(e.clientX, e.clientY);
      if (slot) {
        slot.classList.add('filled');
        drag.classList.remove('dragging'); drag.classList.add('fixed');
        drag.style.left = ''; drag.style.top = ''; drag.style.pointerEvents = '';
        slot.appendChild(drag);
        drag = null; placed++; tune([523, 660]);
        if (placed === slots.length) finish();
      } else {
        drag.classList.remove('dragging'); drag.style.pointerEvents = ''; drag = null;
      }
    };
    say('Arrastra cada hueso a su sitio.');
  };
  round();
}

function incubator() {
  const g = { id: 'incubator' }, base = [3, 5, 10, 15][lvlOf(g.id, 4)];
  let n = 0, first = 0;
  const round = () => {
    const t = base + (n ? rnd(-1, 1) : 0);
    let taps = 0, hint = false;
    screen('incubator', `
      <header><button class="round back" aria-label="Juegos">🎮</button>
        <div class="dots" aria-hidden="true">${Array.from({ length: ROUND }, (_, i) => `<i class="${i < n ? 'done' : ''}">🥚</i>`).join('')}</div>
        <button class="round speak" aria-label="Repetir">🔊</button></header>
      <div class="incu"><button class="egg-big" aria-label="Tocar huevo">🥚</button>
        <p class="incu-count"><b class="count">0</b> / ${t}</p></div>
      <button class="hint hint2" aria-label="Ayuda">💡</button>`);
    const hit = () => {
      if (taps >= t) return;
      taps++; el('.count').textContent = String(taps);
      const egg = el('.egg-big');
      egg.classList.remove('wiggle'); void egg.offsetWidth; egg.classList.add('wiggle');
      tune([400 + taps * 12]); say(String(taps));
      if (taps === t) {
        egg.textContent = '🐣';
        say('¡Ha nacido!'); tune([523, 659, 784, 1047]);
        el('.dots').children[n].classList.add('done');
        if (!hint) first++;
        later(() => {
          if (++n < ROUND) return round();
          adapt(g.id, 4, first);
          reward(stars(first), () => { n = 0; first = 0; round(); }, () => exitTo());
        }, 2400);
      }
    };
    tap('.back', () => exitTo());
    tap('.speak', () => say(`Toca el huevo ${t} veces para que nazca.`));
    tap('.egg-big', hit);
    tap('.hint', () => { hint = true; taps = t - 1; hit(); });
    say(`Toca el huevo ${t} veces para que nazca.`);
  };
  round();
}

const TIMES: [string, number, string][] = [
  ['Dunkleosteus', 360, 'Devónico'], ['Dimetrodon', 280, 'Pérmico'],
  ['Estegosaurio', 150, 'Jurásico'], ['Braquiosaurio', 150, 'Jurásico'],
  ['Diplodocus', 150, 'Jurásico'], ['Apatosaurio', 150, 'Jurásico'],
  ['Espinosaurio', 100, 'Cretácico'], ['Plesiosaurio', 100, 'Cretácico'],
  ['Argentinosaurio', 100, 'Cretácico'], ['Giganotosaurio', 99, 'Cretácico'],
  ['Carnotauro', 95, 'Cretácico'], ['Pteranodon', 80, 'Cretácico'],
  ['Anquilosaurio', 76, 'Cretácico'], ['Parasaurolofus', 76, 'Cretácico'],
  ['Velociraptor', 75, 'Cretácico'], ['Mosasaurus', 70, 'Cretácico'],
  ['Tiranosaurio', 68, 'Cretácico'], ['Triceratops', 68, 'Cretácico'],
  ['Megalodón', 15, 'Mioceno'], ['Mamut', 4, 'Pleistoceno'], ['Smilodon', 2, 'Pleistoceno'],
];
const TIME_MAP = new Map<number, [number, string]>(TIMES.map(([nm, age, era]) =>
  [SPECIES.findIndex(s => s.name === nm), [age, era]] as [number, [number, string]]).filter(([i]) => i >= 0));
const TIME_IDS = [...TIME_MAP.keys()];
const timeline = (lvl: number): Round => {
  const [a, b] = sample(TIME_IDS, 2), ea = TIME_MAP.get(a)!, eb = TIME_MAP.get(b)!;
  const mode = lvl === 0 ? 'before' : lvl === 1 ? 'after' : lvl === 2 ? 'age' : pick(['before', 'after', 'age']);
  if (mode === 'age') {
    const id = Math.random() < .5 ? a : b, [age, era] = TIME_MAP.get(id)!;
    return {
      key: `TA${id}`, say: `¿Hace cuántos millones de años vivió ${SPECIES[id].name}?`,
      thanks: `Hace ${age} millones de años, en el ${era}.`,
      board: `<div class="prompt">🦕 ${era}</div><div class="pic">${dino(id)}</div>`,
      opts: numOpts(age, [-10, 10, -50, 50, -1, 1]),
      help: box => { box.innerHTML = `<p class="arrow">🕰️ ${age} millones de años</p>`; },
    };
  }
  const older = ea[0] > eb[0] ? a : b, newer = older === a ? b : a;
  const target = mode === 'before' ? older : newer;
  return {
    key: `T${mode}${a}${b}`, say: `¿Quién vivió ${mode === 'before' ? 'antes' : 'más cerca de nosotros'}, ${SPECIES[a].name} o ${SPECIES[b].name}?`,
    thanks: `Fue ${SPECIES[target].name}.`,
    board: `<div class="prompt">🦕 ⬅️ tiempo ➡️ 🦖</div><div class="row-help">${dino(a)}${dino(b)}</div>`,
    opts: shuffle([target, target === a ? b : a].map(i => ({ html: dino(i), ok: i === target, say: SPECIES[i].name }))),
    help: box => { box.innerHTML = `<p class="arrow">${SPECIES[a].name}: ${ea[0]} M · ${SPECIES[b].name}: ${eb[0]} M</p>`; },
  };
};const REFS: [string, string, number][] = [['🧒', 'niños', 1], ['🚗', 'coches', 4], ['🚌', 'autobuses', 12]];
const howFit = (lvl: number): Round => {
  const r = lvl === 0 ? REFS[0] : pick(REFS);
  const pool = ALL.filter(i => SPECIES[i].size >= r[2]);
  const a = pick(pool.length ? pool : ALL);
  const ans = Math.max(1, Math.round(SPECIES[a].size / r[2]));
  return {
    key: `F${r[1]}${a}`, say: `¿Cuántos ${r[1]} caben en ${SPECIES[a].name}?`, thanks: `Caben ${ans}.`,
    board: `<div class="prompt">${r[0]} ➡️ <span class="mini inl">${dino(a)}</span> ❓</div><div class="row-help">${chip(SPECIES[a].size)} m entre ${r[2]} m</div>`,
    opts: numOpts(ans, [-1, 1, 2, -2]),
    help: box => { box.innerHTML = `<p class="arrow">${SPECIES[a].size} m ÷ ${r[2]} m = ${ans}</p>`; },
  };
};

const CARN = ALL.filter(i => SPECIES[i].meat && !SPECIES[i].omni);
const HERB = ALL.filter(i => !SPECIES[i].meat && !SPECIES[i].omni);
const foodChain = (lvl: number): Round => {
  const c = pick(CARN);
  const same = HERB.filter(i => SPECIES[i].habitat === SPECIES[c].habitat);
  const h = pick(same.length && lvl === 0 ? same : HERB);
  const other = pick(HERB.filter(i => i !== h));
  return {
    key: `A${c}${h}`, say: `¿Quién se come a ${SPECIES[h].name}?`, thanks: `${SPECIES[c].name} se come a ${SPECIES[h].name}.`,
    board: `<div class="prompt">🍽️</div><div class="row-help">${dino(h)} ➡️ ❓</div>`,
    opts: shuffle([c, other].map(i => ({ html: dino(i), ok: i === c, say: SPECIES[i].name }))),
    help: box => { box.innerHTML = '<p class="arrow">🍖 come a 🌿</p>'; },
  };
};

const mapGame = (lvl: number): Round => {
  const a = pick(ALL), sp = SPECIES[a];
  const home = HOMES.find(h => h[0] === sp.habitat)!;
  return {
    key: `MAP${a}`, say: `¿Dónde vivía ${sp.name}?`, thanks: `${sp.name} vivía en ${home[2]}.`,
    board: `<div class="prompt">🗺️</div><div class="map-pic">${dino(a)}</div>`,
    opts: HOMES.map(h => ({ html: `<span class="em">${h[1]}</span>`, ok: h[0] === sp.habitat, say: `Ahí vive ${h[2]}` })),
  };
};

const CUSTOM_COLORS: [string, string][] = [
  ['verde', '#5a9e48'], ['azul', '#2f86bd'], ['naranja', '#e8662c'], ['rosa', '#d9709a'], ['morado', '#7b78c9'],
  ['rojo', '#d64545'], ['amarillo', '#e0b52e'], ['turquesa', '#2fa8a0'], ['marrón', '#8a6a45'], ['gris', '#7a8a99'],
];

function createDino() {
  if (!state.p.custom.length) return editDino(undefined, menu);
  const esc = (t: string) => t.replace(/[&<>"]/g, ch => `&#${ch.charCodeAt(0)};`);
  screen('creategallery', `
    <header><button class="round back" aria-label="Juegos">🎮</button><b>Mis dinos</b><span></span></header>
    <div class="custom-grid">${state.p.custom.map(c => `<button class="custom-card" data-id="${esc(c.id)}" aria-label="${esc(c.name)}">
      ${customSvg(c)}<small>${esc(c.name)}</small></button>`).join('')}
      ${state.p.custom.length < 12 ? '<button class="custom-card custom-new" data-new="1" aria-label="Nuevo dino"><b>＋</b><small>Nuevo</small></button>' : ''}</div>`);
  tap('.back', () => exitTo());
  tap('.custom-card', b => {
    if (b.hasAttribute('data-new')) return editDino(undefined, createDino);
    editDino(b.dataset.id, createDino);
  });
  say('Elige un dino para cambiarlo o crea uno nuevo.');
}

function editDino(id?: string, back: () => void = createDino) {
  const existing = id ? state.p.custom.find(c => c.id === id) : undefined;
  if (!existing && state.p.custom.length >= 12) { say('Ya tienes muchos dinos. Edita uno o borra otro.'); return back(); }
  const c: CustomDino = existing ? { ...existing } : {
    id: newDinoId(), name: '', head: 0, body: 0, tail: 0, color: '#5a9e48', pattern: 0, extra: 0, eyes: 0,
  };
  const esc = (t: string) => t.replace(/[&<>"]/g, ch => `&#${ch.charCodeAt(0)};`);
  const row = (label: string, cls: string, n: number, symbols?: string[]) =>
    `<div class="create-row"><b>${label}</b>${Array.from({ length: n }, (_, i) =>
      `<button class="${cls}" data-i="${i}" aria-label="${label} ${i + 1}">${symbols?.[i] ?? i + 1}</button>`).join('')}</div>`;
  screen('create', `
    <header><button class="round back" aria-label="Volver">⬅️</button><b>${existing ? 'Editar dino' : 'Nuevo dino'}</b>
      <button class="round del" aria-label="Borrar" ${existing ? '' : 'disabled'}>🗑️</button></header>
    <div class="cpreview" id="cpreview">${customSvg(c)}</div>
    <div class="create-scroll">
      ${row('Cabeza', 'head', 6)}${row('Cuerpo', 'body', 6)}${row('Cola', 'tail', 6)}
      <div class="create-row"><b>Color</b>${CUSTOM_COLORS.map(([nm, hex]) =>
        `<button class="color" data-c="${hex}" aria-label="${nm}" style="background:${hex}"></button>`).join('')}</div>
      ${row('Patrón', 'pattern', 4, ['—', '⚫', '▥', '◻️'])}${row('Adorno', 'extra', 5, ['—', '🦄', '🪽', '🌵', '👑'])}${row('Ojos', 'eyes', 3, ['🙂', '😊', '😮'])}
    </div>
    <div class="create-save"><input class="cname" value="${esc(c.name)}" maxlength="12" placeholder="Mi dino"><button class="big csave" aria-label="Guardar">💾</button></div>`);
  const mark = (sel: string, val: number) => app.querySelectorAll<HTMLElement>(sel).forEach(b => b.classList.toggle('on', Number(b.dataset.i) === val));
  const draw = () => {
    el('#cpreview').innerHTML = customSvg(c);
    mark('button.head', c.head); mark('button.body', c.body); mark('button.tail', c.tail);
    mark('button.pattern', c.pattern); mark('button.extra', c.extra); mark('button.eyes', c.eyes);
    app.querySelectorAll<HTMLElement>('.color').forEach(b => b.classList.toggle('on', b.dataset.c === c.color));
  };
  const pick = (sel: string, key: 'head' | 'body' | 'tail' | 'pattern' | 'extra' | 'eyes') =>
    tap(sel, b => { c[key] = Number(b.dataset.i); draw(); tune([523, 659]); });
  tap('.back', back);
  tap('.del', () => {
    if (!existing || !confirm('¿Borrar este dino?')) return;
    state.p.custom = state.p.custom.filter(x => x.id !== existing.id);
    save(state.p); tune([260, 220]); say('Dino borrado.');
    state.p.custom.length ? createDino() : menu();
  });
  pick('button.head', 'head'); pick('button.body', 'body'); pick('button.tail', 'tail');
  pick('button.pattern', 'pattern'); pick('button.extra', 'extra'); pick('button.eyes', 'eyes');
  tap('.color', b => { c.color = b.dataset.c!; draw(); tune([523, 659]); });
  draw();
  tap('.csave', () => {
    c.name = el<HTMLInputElement>('.cname').value.trim() || 'Mi dino';
    if (existing) {
      const i = state.p.custom.findIndex(x => x.id === existing.id);
      if (i >= 0) state.p.custom[i] = c;
    } else state.p.custom.push(c);
    save(state.p);
    tune([523, 659, 784, 1047]); say(`¡Guardado! ${c.name} está en tu álbum.`);
    if (back === menu) createDino(); else back();
  });
  say(existing ? 'Cambia las piezas y guarda.' : 'Crea tu dino: elige piezas, color y nombre.');
}

export function openDinoEditor(id: string, back: () => void) { editDino(id, back); }

/* ---------- Primeras letras y escritura (tanda 3) ---------- */
const GLYPHS: Record<string, number[][][]> = {
  '0': [[[50, 10], [80, 25], [85, 60], [60, 85], [25, 75], [15, 45], [30, 15], [50, 10]]],
  '1': [[[35, 20], [50, 10], [50, 90]], [[25, 90], [75, 90]]],
  '2': [[[20, 30], [30, 15], [70, 15], [85, 30], [80, 50], [20, 90], [85, 90]]],
  '3': [[[20, 20], [75, 15], [80, 45], [45, 50], [80, 55], [75, 85], [20, 90]]],
  '4': [[[70, 90], [70, 10], [15, 70], [90, 70]]],
  '5': [[[80, 15], [25, 15], [20, 50], [65, 45], [85, 60], [80, 85], [20, 90]]],
  '6': [[[75, 15], [35, 20], [20, 60], [25, 85], [60, 90], [85, 70], [75, 45], [30, 50]]],
  '7': [[[15, 15], [85, 15], [40, 90]]],
  '8': [[[50, 50], [25, 25], [50, 10], [75, 25], [50, 50], [20, 75], [50, 90], [80, 70], [50, 50]]],
  '9': [[[70, 60], [30, 50], [25, 25], [60, 10], [80, 35], [70, 85], [30, 90]]],
  A: [[[10, 90], [50, 10], [90, 90]], [[25, 60], [75, 60]]],
  B: [[[20, 90], [20, 10], [65, 10], [85, 30], [65, 50], [20, 50]], [[65, 50], [88, 72], [65, 90], [20, 90]]],
  C: [[[85, 20], [55, 10], [20, 30], [15, 70], [45, 90], [85, 80]]],
  D: [[[15, 90], [15, 10], [55, 10], [85, 35], [85, 65], [55, 90], [15, 90]]],
  E: [[[85, 10], [20, 10], [20, 90], [85, 90]], [[20, 50], [70, 50]]],
  F: [[[20, 90], [20, 10], [85, 10]], [[20, 50], [70, 50]]],
  G: [[[85, 20], [55, 10], [20, 30], [15, 70], [45, 90], [85, 80], [85, 50], [55, 50]]],
  H: [[[20, 10], [20, 90]], [[80, 10], [80, 90]], [[20, 50], [80, 50]]],
  I: [[[30, 10], [70, 10]], [[50, 10], [50, 90]], [[30, 90], [70, 90]]],
  L: [[[20, 10], [20, 90], [85, 90]]],
  M: [[[10, 90], [10, 10], [50, 55], [90, 10], [90, 90]]],
  N: [[[15, 90], [15, 10], [85, 90], [85, 10]]],
  O: [[[50, 10], [80, 30], [80, 70], [50, 90], [20, 70], [20, 30], [50, 10]]],
  P: [[[15, 90], [15, 10], [60, 10], [85, 30], [60, 55], [15, 55]]],
  R: [[[15, 90], [15, 10], [60, 10], [85, 30], [60, 55], [15, 55]], [[50, 55], [88, 90]]],
  S: [[[85, 20], [55, 10], [20, 30], [50, 50], [85, 70], [55, 90], [15, 80]]],
  T: [[[15, 10], [85, 10]], [[50, 10], [50, 90]]],
  U: [[[20, 10], [20, 70], [50, 90], [80, 70], [80, 10]]],
};
function traceRound(glyph: string, label: string, dots: string, back: () => void, onDone: (hint: boolean) => void) {
  const strokes = GLYPHS[glyph] ?? GLYPHS.D;
  const pts: { x: number; y: number; seen: boolean }[] = [];
  for (const line of strokes) for (let i = 0; i < line.length - 1; i++) {
    const [x1, y1] = line[i], [x2, y2] = line[i + 1];
    const steps = Math.max(1, Math.ceil(Math.hypot(x2 - x1, y2 - y1) / 2));
    for (let s = 0; s <= steps; s++) pts.push({ x: x1 + (x2 - x1) * s / steps, y: y1 + (y2 - y1) * s / steps, seen: false });
  }
  screen('trace', `
    <header><button class="round back" aria-label="Juegos">🎮</button>
      <div class="dots" aria-hidden="true">${dots}</div><button class="round speak" aria-label="Repetir">🔊</button></header>
    <div class="glyph">${glyph}</div>
    <canvas class="trace-canvas"></canvas>
    <button class="hint hint2" aria-label="Ayuda">💡</button>`);
  const cv = el<HTMLCanvasElement>('.trace-canvas');
  const w = cv.width = cv.clientWidth, h = cv.height = cv.clientHeight;
  const c = cv.getContext('2d')!;
  const trails: [number, number][][] = [];
  let cur: [number, number][] = [];
  let hint = false, done = false, reveal = false, drawing = false;
  const draw = () => {
    c.clearRect(0, 0, w, h);
    c.lineCap = 'round'; c.lineJoin = 'round';
    c.strokeStyle = reveal ? '#ffd45c' : '#d8e6ed';
    c.lineWidth = reveal ? 26 : 22;
    for (const line of strokes) {
      c.beginPath(); line.forEach(([x, y], i) => i ? c.lineTo(x * w / 100, y * h / 100) : c.moveTo(x * w / 100, y * h / 100)); c.stroke();
    }
    c.strokeStyle = '#9fb3bf'; c.lineWidth = 3; c.setLineDash([6, 8]);
    for (const line of strokes) {
      c.beginPath(); line.forEach(([x, y], i) => i ? c.lineTo(x * w / 100, y * h / 100) : c.moveTo(x * w / 100, y * h / 100)); c.stroke();
    }
    c.setLineDash([]);
    // Punto de inicio verde en el primer trazo pendiente
    const nextLine = strokes.find(line => line.some(([lx, ly]) => pts.some(p => !p.seen && Math.hypot(p.x - lx, p.y - ly) < 4))) ?? strokes[0];
    if (nextLine.length) {
      c.fillStyle = '#43a047';
      c.beginPath(); c.arc(nextLine[0][0] * w / 100, nextLine[0][1] * h / 100, 9, 0, 7); c.fill();
    }
    for (const p of pts) if (p.seen) { c.fillStyle = '#7ee08a'; c.beginPath(); c.arc(p.x * w / 100, p.y * h / 100, 6, 0, 7); c.fill(); }
    c.strokeStyle = '#ff8a4c'; c.lineWidth = 10;
    for (const tr of trails) if (tr.length > 1) {
      c.beginPath();
      tr.forEach(([x, y], i) => i ? c.lineTo(x * w / 100, y * h / 100) : c.moveTo(x * w / 100, y * h / 100));
      c.stroke();
    }
  };
  const norm = (e: PointerEvent): [number, number] => {
    const r = cv.getBoundingClientRect();
    return [(e.clientX - r.left) / r.width * 100, (e.clientY - r.top) / r.height * 100];
  };
  const mark = () => {
    const [x, y] = cur[cur.length - 1];
    for (const p of pts) if (Math.hypot(p.x - x, p.y - y) < 11) p.seen = true;
    draw();
    if (!done && pts.filter(p => p.seen).length / pts.length > .72) { done = true; onDone(hint); }
  };
  cv.onpointerdown = e => { if (done) return; drawing = true; cv.setPointerCapture(e.pointerId); cur = [norm(e)]; trails.push(cur); mark(); };
  cv.onpointermove = e => { if (!drawing || done) return; cur.push(norm(e)); mark(); };
  cv.onpointerup = cv.onpointercancel = () => { drawing = false; };
  tap('.back', back);
  tap('.speak', () => say(`Traza ${label} con el dedo.`));
  tap('.hint', () => { hint = true; reveal = true; draw(); later(() => { reveal = false; draw(); }, 1500); say(`Sigue los puntos de ${label}.`); });
  draw(); say(`Traza ${label} con el dedo.`);
}
function tracing() {
  const g = { id: 'tracing' };
  let n = 0, first = 0;
  const round = (prev = '') => {
    const lvl = lvlOf(g.id, 4);
    const pool = [...(lvl === 0 ? '012345' : lvl === 1 ? '0123456789' : lvl === 2 ? 'AMDPSELR' : '0123456789AMDPSELR')];
    let glyph = pick(pool);
    for (let i = 0; i < 12 && glyph === prev; i++) glyph = pick(pool);
    const label = /[0-9]/.test(glyph) ? `el número ${glyph}` : `la letra ${glyph}`;
    const dots = Array.from({ length: ROUND }, (_, i) => `<i class="${i < n ? 'done' : ''}">✏️</i>`).join('');
    traceRound(glyph, label, dots, () => exitTo(), usedHint => {
      say(`¡Muy bien! Has trazado ${label}.`); tune([523, 659, 784, 1047]);
      el('.dots').children[n].classList.add('done');
      if (!usedHint) first++;
      later(() => {
        if (++n < ROUND) return round(glyph);
        adapt(g.id, 4, first);
        reward(stars(first), () => { n = 0; first = 0; round(); }, () => exitTo());
      }, 2200);
    });
  };
  round();
}
function myName() {
  const g = { id: 'myname' };
  let n = 0, first = 0;
  const round = () => {
    const name = state.p.childName.trim();
    const esc = (t: string) => t.replace(/[&<>"]/g, ch => `&#${ch.charCodeAt(0)};`);
    const opts = shuffle([name, ...sample(['Luna', 'Marcos', 'Sara', 'Teo', 'Nora'], 2)]);
    const dots = Array.from({ length: ROUND }, (_, i) => `<i class="${i < n ? 'done' : ''}">✏️</i>`).join('');
    screen('myname', `
      <header><button class="round back" aria-label="Juegos">🎮</button>
        <div class="dots" aria-hidden="true">${dots}</div><button class="round speak" aria-label="Repetir">🔊</button></header>
      <div class="prompt">👶</div>
      <div class="name-opts">${opts.map(v => `<button class="big name-opt" data-n="${esc(v)}">${esc(v)}</button>`).join('')}</div>`);
    const finish = (usedHint: boolean) => {
      say(`¡Muy bien! ${name}.`); el('.dots').children[n].classList.add('done');
      if (!usedHint) first++;
      later(() => {
        if (++n < ROUND) return round();
        if (first >= 4) bump(g.id, 1);
        reward(stars(first), () => { n = 0; first = 0; round(); }, () => exitTo());
      }, 2200);
    };
    tap('.back', () => exitTo());
    tap('.speak', () => say(`Toca tu nombre. Se dice ${name}.`));
    tap('.name-opt', b => {
      if (b.dataset.n !== name) { tune([260, 220]); say(`Ese no es. Prueba otro.`); return; }
      tune([523, 659]); say(`¡Sí! Te llamas ${name}.`);
      later(() => {
        const letter = (name[0] || 'D').toUpperCase(), glyph = GLYPHS[letter] ? letter : 'D';
        traceRound(glyph, `la letra ${letter}`, dots, () => exitTo(), finish);
      }, 1600);
    });
    say(`Toca tu nombre. Se dice ${name}.`);
  };
  if (!(state.p.childName || '').trim()) {
    screen('myname', `
      <header><button class="round back" aria-label="Juegos">🎮</button><b>Mi nombre</b><span></span></header>
      <div class="prompt">👶</div>
      <p class="fact">Escribe tu nombre con ayuda de un adulto.</p>
      <input class="cname myname-input" maxlength="12" placeholder="Tu nombre">
      <button class="big save-name" aria-label="Guardar">💾</button>`);
    tap('.back', () => exitTo());
    tap('.save-name', () => {
      const v = el<HTMLInputElement>('.myname-input').value.trim();
      if (!v) return say('Escribe tu nombre.');
      state.p.childName = v; save(state.p); tune([523, 659, 784]); round();
    });
    say('Escribe tu nombre con ayuda de un adulto.');
    return;
  }
  round();
}const CLAPS: [string, string, number][] = [
  ['🥚', 'hue-vo', 2], ['🌋', 'vol-cán', 2], ['🦣', 'ma-mut', 2],
  ['🦖', 'Ti-ra-no-sau-rio', 5], ['🦕', 'Tri-ce-ra-tops', 4], ['🌊', 'Mo-sa-sau-rus', 4],
  ['🦴', 'Es-te-go-sau-rio', 5], ['🪺', 'Pte-ra-no-don', 4], ['🌿', 'Ve-lo-ci-rap-tor', 5],
  ['☄️', 'An-qui-lo-sau-rio', 5], ['⭐', 'Es-pi-no-sau-rio', 5], ['🏆', 'Pa-ra-sau-ro-lo-fus', 6],
  ['🐋', 'Ple-sio-sau-rio', 4], ['🎈', 'Di-plo-do-cus', 4], ['🦷', 'Me-ga-lo-dón', 4],
];
const claps = (lvl: number): Round => {
  const pool = CLAPS.filter(([, , n]) => lvl === 0 ? n <= 3 : lvl === 1 ? n === 4 : lvl === 2 ? n >= 5 : true);
  const [emoji, parts, count] = pick(pool);
  return {
    key: `C${parts}`, say: `¿Cuántas palmas tiene ${parts.replace(/-/g, ' ')}?`,
    thanks: `Tiene ${count} palmas.`,
    board: `<div class="prompt">👏 ${emoji}</div><div class="name">${parts}</div>`,
    opts: numOpts(count, [-1, 1, 2, -2]),
    help: box => { box.innerHTML = `<p class="arrow">👏 ${parts.split('-').map(() => '👏').join(' ')}</p>`; },
  };
};

const RHYMES: [string, string, string, string][] = [
  ['🐱', 'gato', '🦆', 'pato'], ['🌙', 'luna', '🛏️', 'cuna'], ['☀️', 'sol', '🐌', 'caracol'],
  ['🌸', 'flor', '🥁', 'tambor'], ['🏠', 'casa', '☕', 'taza'], ['🐟', 'pez', '🌰', 'nuez'],
  ['🍽️', 'mesa', '🍓', 'fresa'], ['🐻', 'oso', '🌹', 'rosa'], ['🐸', 'rana', '🔔', 'campana'],
  ['🦕', 'dino', '🛤️', 'camino'], ['🦴', 'hueso', '🧀', 'queso'], ['🐝', 'abeja', '🌾', 'oreja'],
];
const rhymes = (lvl: number): Round => {
  const pool = lvl === 0 ? RHYMES.slice(0, 6) : RHYMES;
  const [emoji, word, rimE, rimW] = pick(pool);
  const others = sample(RHYMES.filter(r => r[3] !== rimW).map(r => [r[2], r[3]] as [string, string]), 2);
  const choices = shuffle([[rimE, rimW], ...others]);
  return {
    key: `R${word}${rimW}`, say: `¿Cuál rima con ${word}? ${choices.map(([, w]) => w).join(', ')}.`,
    thanks: `${rimW} rima con ${word}.`,
    board: `<div class="prompt">🎵</div><div class="pic em">${emoji}</div><div class="name">${word}</div>`,
    opts: choices.map(([e, w]) => ({ html: `<span class="em">${e}</span>`, ok: w === rimW, say: w })),
    help: box => { box.innerHTML = `<p class="arrow">🎵 ${word} → ${rimW}</p>`; },
  };
};/* ---------- Motivación y juego libre (tanda 4) ---------- */
const launch = (id: string) => {
  const g = GAMES.find(x => x.id === id);
  if (!g) return;
  notePlay(id);
  tune([523, 659]);
  if (g.start) g.start(); else runQuiz(g);
};

const ISLANDS: { id: string; name: string; icon: string; story: string }[] = [
  { id: 'whois', name: 'Isla de las sombras', icon: '🌴', story: 'Un dino se escondió en la isla. Mira su sombra y descubre quién es.' },
  { id: 'around', name: 'Isla de los números', icon: '🔢', story: 'Las olas dejan números. ¿Cuál viene después?' },
  { id: 'shapes', name: 'Isla de las formas', icon: '🔺', story: 'Hay formas escondidas entre las palmeras. Toca la que te diga la voz.' },
  { id: 'clock', name: 'Isla del reloj', icon: '⏰', story: 'El sol marca la hora en esta isla. ¿Qué hora es?' },
  { id: 'chain', name: 'Isla de los rugidos', icon: '🌋', story: 'Aquí vive el rey de los mares. ¿Quién se come a quién?' },
];
function adventure() {
  const p = state.p;
  screen('adventure', `
    <header><button class="round back" aria-label="Juegos">🎮</button><b>La aventura</b><span></span></header>
    <div class="islands">${ISLANDS.map((it, i) => `<button class="island ${i <= p.adventure ? '' : 'locked'}" data-i="${i}">
      <b>${i <= p.adventure ? it.icon : '🔒'}</b><small>${i <= p.adventure ? it.name : 'Isla bloqueada'}</small></button>`).join('')}</div>
    <p class="fact">${p.adventure >= ISLANDS.length ? '¡Todas las islas completadas!' : 'Toca una isla y escucha su historia.'}</p>`);
  tap('.back', () => exitTo());
  say(p.adventure >= ISLANDS.length ? '¡Has recorrido todas las islas!' : 'Toca una isla y escucha su historia.');
  tap('.island', b => {
    const i = Number(b.dataset.i);
    if (i > p.adventure) return say('Termina primero la isla anterior.');
    p.adventure = Math.max(p.adventure, i + 1); save(p);
    say(ISLANDS[i].story);
    later(() => launch(ISLANDS[i].id), 1600);
  });
}

const MISSIONS: { text: string; goal: number; id: string }[] = [
  { text: 'Termina 2 rondas', goal: 2, id: 'whois' },
  { text: 'Termina 3 rondas', goal: 3, id: 'build' },
  { text: 'Termina 1 ronda', goal: 1, id: 'puzzle' },
];
function mission() {
  const day = new Date().toISOString().slice(0, 10);
  let m = state.p.mission;
  if (!m || m.day !== day) { m = { day, start: state.p.stickers, goal: 2, done: false }; state.p.mission = m; save(state.p); }
  const def = MISSIONS[new Date().getDate() % MISSIONS.length];
  m.goal = def.goal;
  const progress = Math.min(Math.max(0, state.p.stickers - m.start), m.goal);
  if (progress >= m.goal && !m.done) { m.done = true; state.p.missionStars++; save(state.p); }
  screen('mission', `
    <header><button class="round back" aria-label="Juegos">🎮</button><b>Misión del día</b><span></span></header>
    <div class="mission-card"><b>🎯 ${def.text}</b>
      <div class="mission-bar"><i style="width:${progress / m.goal * 100}%"></i></div>
      <p>${progress} / ${m.goal}</p>
      <p class="fact">${m.done ? '¡Misión cumplida! 🏅' : 'Completa la misión para ganar una pegatina.'}</p></div>
    <button class="big mission-play" aria-label="Jugar">▶</button>`);
  tap('.back', () => exitTo());
  tap('.mission-play', () => launch(def.id));
  say(m.done ? `¡Misión cumplida! Ya tienes ${state.p.missionStars} pegatinas.` : `Misión de hoy: ${def.text}.`);
}

function museum() {
  const g = { id: 'museum' };
  let n = 0;
  const round = () => {
    const pool = ALL.slice(0, Math.max(5, owned()));
    const ids = sample(pool, 5);
    screen('museumhall', `
      <header><button class="round back" aria-label="Juegos">🎮</button>
        <div class="dots" aria-hidden="true">${Array.from({ length: ROUND }, (_, i) => `<i class="${i < n ? 'done' : ''}">🦴</i>`).join('')}</div>
        <button class="round speak" aria-label="Repetir">🔊</button></header>
      <div class="museum">
        <div class="museum-rooms">${HOMES.map(h => `<div class="room" data-h="${h[0]}"><b>${h[1]}</b><small>${h[2]}</small></div>`).join('')}</div>
        <div class="museum-tray">${ids.map((i, k) => `<button class="museum-item" data-i="${k}" data-hab="${SPECIES[i].habitat}"
          style="left:${8 + (k % 3) * 32}%;top:${22 + Math.floor(k / 3) * 36}%" aria-label="Dinosaurio">${dino(i)}</button>`).join('')}</div>
      </div>`);
    let drag: HTMLElement | null = null, offX = 0, offY = 0, placed = 0;
    const box = el('.museum-tray');
    tap('.back', () => exitTo());
    tap('.speak', () => say('Arrastra cada dino a su sala: mar, tierra o cielo.'));
    box.onpointerdown = e => {
      const it = (e.target as HTMLElement).closest<HTMLElement>('.museum-item');
      if (!it) return;
      const r = it.getBoundingClientRect(), b = box.getBoundingClientRect();
      offX = e.clientX - r.left; offY = e.clientY - r.top;
      drag = it; it.classList.add('dragging'); it.style.pointerEvents = 'none'; it.setPointerCapture(e.pointerId);
      void b;
    };
    box.onpointermove = e => {
      if (!drag) return;
      const b = box.getBoundingClientRect();
      drag.style.left = (e.clientX - b.left - offX) + 'px';
      drag.style.top = (e.clientY - b.top - offY) + 'px';
      const over = [...app.querySelectorAll<HTMLElement>('.room')].find(r => {
        const rb = r.getBoundingClientRect();
        return e.clientX >= rb.left && e.clientX <= rb.right && e.clientY >= rb.top && e.clientY <= rb.bottom;
      });
      app.querySelectorAll('.room').forEach(r => r.classList.toggle('hover', r === over));
    };
    const finish = () => {
      tune([523, 659, 784, 1047]); say('¡Museo listo!');
      el('.dots').children[n].classList.add('done');
      later(() => {
        if (++n < ROUND) return round();
        reward(3, () => { n = 0; round(); }, () => exitTo());
      }, 2200);
    };
    box.onpointerup = e => {
      if (!drag) return;
      app.querySelectorAll('.room').forEach(r => r.classList.remove('hover'));
      const room = [...app.querySelectorAll<HTMLElement>('.room')].find(r => {
        const b = r.getBoundingClientRect();
        return e.clientX >= b.left && e.clientX <= b.right && e.clientY >= b.top && e.clientY <= b.bottom;
      });
      if (room && room.dataset.h === drag.dataset.hab) {
        const i = Number(drag.dataset.i);
        drag.classList.remove('dragging');
        drag.style.left = ''; drag.style.top = ''; drag.style.pointerEvents = '';
        room.appendChild(drag); drag = null; placed++;
        tune([523, 660]); say(`${SPECIES[ids[i]].name} vive en ${room.querySelector('small')!.textContent}.`);
        if (placed === ids.length) finish();
      } else {
        drag.classList.remove('dragging');
        drag.style.left = ''; drag.style.top = ''; drag.style.pointerEvents = ''; drag = null;
        if (room) { tune([260, 220]); say('Esa sala no es. Prueba otra.'); }
      }
    };
    say('Arrastra cada dino a su sala: mar, tierra o cielo.');
  };
  round();
}

function shop() {
  const extra = ACCESSORIES.slice(BASE_ACC);
  const render = () => {
    el('.shop-list').innerHTML = extra.map((a, i) => {
      const has = state.p.gear > i;
      return `<div class="shop-item"><b>${a[0]}</b><button class="buy" data-i="${i}" ${has ? 'disabled' : ''}>${has ? '✔' : '🪙 3'}</button></div>`;
    }).join('');
    tap('.buy', b => {
      const i = Number(b.dataset.i);
      if (state.p.gear > i) return;
      if (state.p.coins < 3) return say('Te faltan monedas. Juega a Monedas para ganar.');
      state.p.coins -= 3; state.p.gear++; save(state.p);
      tune([523, 659, 784, 1047]); say(`¡Comprado! ${extra[i][0]} es tuyo.`);
      render();
    });
  };
  screen('shop', `
    <header><button class="round back" aria-label="Juegos">🎮</button><b>Tienda</b><b class="shop-coins">🪙 ${state.p.coins}</b></header>
    <p class="fact">Gana monedas en el juego de Monedas y cómprale complementos a tu dino.</p>
    <div class="shop-list"></div>`);
  tap('.back', () => exitTo());
  render();
  say(`Tienes ${state.p.coins} monedas. Cada complemento cuesta tres.`);
}

function growing() {
  const stage = state.p.stickers < 2 ? 0 : state.p.stickers < 8 ? 1 : 2;
  const art = stage === 0 ? '<div class="grow-egg">🥚</div>' : `<div class="grow-dino s${stage}">${heroSvg()}</div>`;
  screen('grow', `
    <header><button class="round back" aria-label="Juegos">🎮</button><b>Tu dino crece</b><span></span></header>
    <div class="grow-art">${art}</div>
    <p class="grow-name">${stage === 0 ? 'Huevo' : stage === 1 ? 'Bebé' : 'Adulto'}</p>
    <div class="mission-bar"><i style="width:${Math.min(100, state.p.stickers / 8 * 100)}%"></i></div>
    <p class="fact">Cada ronda lo hace crecer. Llevas ${state.p.stickers} rondas.</p>
    <button class="big mission-play" aria-label="Jugar">▶</button>`);
  tap('.back', () => exitTo());
  tap('.mission-play', () => launch('care'));
  say(stage === 0 ? 'Tu dino es un huevo. Termina rondas para que nazca.' : stage === 1 ? 'Tu dino ya es un bebé. Sigue jugando para que crezca.' : '¡Tu dino ya es adulto!');
}function coloring() {
  const colors = [['rojo', '#e53935'], ['azul', '#1e88e5'], ['amarillo', '#fdd835'], ['verde', '#43a047'], ['naranja', '#fb8c00'], ['rosa', '#f48fb1']];
  let selected = colors[0][1];
  screen('color', `
    <header><button class="round back" aria-label="Juegos">🎮</button><b>Colorea</b><button class="round reset" aria-label="Borrar">🧽</button></header>
    <div class="swatches">${colors.map(([nm, hex], i) => `<button class="swatch ${i === 0 ? 'on' : ''}" data-c="${hex}" aria-label="${nm}" style="background:${hex}"></button>`).join('')}</div>
    <svg class="color-art" viewBox="0 0 200 150" aria-hidden="true">
      <path class="region" d="M52 86Q20 84 6 108Q38 112 62 104z" fill="#fff" stroke="#2f4858" stroke-width="4"/>
      <ellipse class="region" cx="90" cy="88" rx="50" ry="32" fill="#fff" stroke="#2f4858" stroke-width="4"/>
      <rect class="region" x="68" y="104" width="16" height="38" rx="8" fill="#fff" stroke="#2f4858" stroke-width="4"/>
      <rect class="region" x="104" y="104" width="16" height="38" rx="8" fill="#fff" stroke="#2f4858" stroke-width="4"/>
      <circle class="region" cx="152" cy="58" r="26" fill="#fff" stroke="#2f4858" stroke-width="4"/>
      <circle cx="158" cy="54" r="5" fill="#fff"/><circle cx="159" cy="54" r="2.5" fill="#213744"/>
    </svg>`);
  tap('.back', () => exitTo());
  tap('.swatch', b => { selected = b.dataset.c!; app.querySelectorAll('.swatch').forEach(s => s.classList.remove('on')); b.classList.add('on'); tune([523, 659]); });
  const art = app.querySelector<SVGSVGElement>('.color-art')!;
  let painting = false;
  const paint = (e: PointerEvent) => {
    const t = document.elementFromPoint(e.clientX, e.clientY);
    const region = t?.closest<SVGElement>('.region');
    if (region) { region.setAttribute('fill', selected); tune([400 + Math.floor(Math.random() * 300)]); }
  };
  art.onpointerdown = e => { painting = true; art.setPointerCapture(e.pointerId); paint(e); };
  art.onpointermove = e => { if (painting) paint(e); };
  art.onpointerup = art.onpointercancel = () => { painting = false; };
  tap('.reset', () => { app.querySelectorAll('.region').forEach(r => r.setAttribute('fill', '#fff')); say('Empezamos otra vez.'); });
  say('Elige un color y toca una parte del dino para pintarla.');
}

const MAZE_WALLS = [[6, 7, 8, 16, 17, 18], [7, 8, 12, 13, 17, 18], [6, 7, 8, 11, 12, 13, 16, 17, 18]];
function maze() {
  const g = { id: 'maze' };
  let n = 0, first = 0;
  const round = () => {
    const walls = MAZE_WALLS[lvlOf(g.id, 3)];
    let cur = 0, mistakes = 0;
    screen('labyrinth', `
      <header><button class="round back" aria-label="Juegos">🎮</button>
        <div class="dots" aria-hidden="true">${Array.from({ length: ROUND }, (_, i) => `<i class="${i < n ? 'done' : ''}">🥚</i>`).join('')}</div>
        <button class="round speak" aria-label="Repetir">🔊</button></header>
      <div class="maze">${Array.from({ length: 25 }, (_, i) =>
        `<i class="cell ${walls.includes(i) ? 'wall' : ''} ${i === 24 ? 'goal' : ''}">${i === 0 ? '🐊' : i === 24 ? '🥚' : ''}</i>`).join('')}</div>`);
    const box = el('.maze');
    const render = () => app.querySelectorAll('.cell').forEach((c, i) => {
      c.textContent = i === cur ? '🐊' : i === 24 ? '🥚' : '';
    });
    const finish = () => {
      tune([523, 659, 784, 1047]); say('¡Has llegado al huevo!');
      el('.dots').children[n].classList.add('done');
      if (!mistakes) first++;
      later(() => {
        if (++n < ROUND) return round();
        adapt(g.id, 3, first);
        reward(stars(first), () => { n = 0; first = 0; round(); }, () => exitTo());
      }, 2200);
    };
    const move = (e: PointerEvent) => {
      const r = box.getBoundingClientRect();
      const c = Math.floor((e.clientX - r.left) / r.width * 5), f = Math.floor((e.clientY - r.top) / r.height * 5);
      if (c < 0 || c > 4 || f < 0 || f > 4) return;
      const idx = f * 5 + c, cr = Math.floor(cur / 5), cc = cur % 5;
      if (Math.abs(f - cr) + Math.abs(c - cc) !== 1 || walls.includes(idx)) return;
      cur = idx; render(); tune([440 + cur * 8]);
      if (cur === 24) finish();
    };
    let drawing = false;
    box.onpointerdown = e => { drawing = true; box.setPointerCapture(e.pointerId); move(e); };
    box.onpointermove = e => { if (drawing) move(e); };
    box.onpointerup = () => { drawing = false; };
    tap('.back', () => exitTo());
    tap('.speak', () => say('Arrastra el Mosasaurus por el laberinto hasta el huevo.'));
    say('Arrastra el Mosasaurus por el laberinto hasta el huevo.');
  };
  round();
}

function simon() {
  const g = { id: 'simon' };
  const F = [392, 523, 659, 784], NAMES = ['rojo', 'azul', 'verde', 'amarillo'];
  let n = 0, seq: number[] = [], input = 0;
  const round = () => {
    seq = n ? [...seq, rnd(0, 3)] : [rnd(0, 3)];
    input = 0;
    screen('simon', `
      <header><button class="round back" aria-label="Juegos">🎮</button>
        <div class="dots" aria-hidden="true">${Array.from({ length: ROUND }, (_, i) => `<i class="${i < n ? 'done' : ''}">🎵</i>`).join('')}</div>
        <button class="round speak" aria-label="Repetir">🔊</button></header>
      <p class="prompt">👂 Escucha y repite</p>
      <div class="simon-pads">${F.map((_, k) => `<button class="pad p${k}" data-k="${k}" aria-label="Color ${k + 1}"></button>`).join('')}</div>`);
    let playing = true, i = 0;
    const flash = (k: number) => {
      const pad = app.querySelector<HTMLElement>(`.pad[data-k="${k}"]`)!;
      pad.classList.add('on'); tune([F[k]]); say(NAMES[k]);
      later(() => pad.classList.remove('on'), 400);
    };
    const playNext = () => {
      if (i >= seq.length) {
        playing = false;
        const pr = app.querySelector('.prompt');
        if (pr) pr.textContent = '👆 ¡Tu turno!';
        say('Tu turno.');
        return;
      }
      flash(seq[i++]); later(playNext, 650);
    };
    later(playNext, 800);
    tap('.back', () => exitTo());
    tap('.speak', () => { i = 0; playing = true; el('.prompt').textContent = '👂 Escucha y repite'; later(playNext, 500); });
    tap('.pad', b => {
      if (playing) return;
      const k = Number(b.dataset.k); flash(k);
      if (k !== seq[input]) {
        tune([260, 220]); say('Casi, escucha otra vez.');
        input = 0; playing = true; i = 0; el('.prompt').textContent = '👂 Escucha y repite'; later(playNext, 800); return;
      }
      input++;
      if (input === seq.length) {
        say('¡Muy bien!'); el('.dots').children[n].classList.add('done');
        later(() => {
          if (++n < ROUND) return round();
          bump(g.id, 1); reward(3, () => { n = 0; seq = []; round(); }, () => exitTo());
        }, 1400);
      }
    });
    say('Escucha los colores y repite el orden.');
  };
  round();
}

function twoPlayers() {
  let turn = 0, score = [0, 0], total = 0;
  const P = [['🦖', '#d7efff', '#1e88e5'], ['🦕', '#ffe9d6', '#fb8c00']];
  const round = () => {
    const q = LEVELS[rnd(0, 2)].make();
    const [av, bg, bd] = P[turn];
    screen('duo', `
      <header><button class="round back" aria-label="Juegos">🎮</button><b>Dos jugadores</b><span></span></header>
      <div class="duo-turn" style="background:${bg};border-color:${bd}">
        <span>${av}</span><b>${P[0][0]} ${score[0]} — ${score[1]} ${P[1][0]}</b></div>
      <div class="sum">${q.parts.map(p => /\d|\?/.test(p) ? `<i>${p}</i>` : `<em>${p}</em>`).join('')}</div>
      <div class="duo-opts" style="--pc:${bd}">${q.options.map(o => `<button class="big duo-opt" data-v="${o}">${o}</button>`).join('')}</div>`);
    say(`Jugador ${turn + 1}. ${q.say}`);
    tap('.back', () => exitTo());
    tap('.duo-opt', b => {
      if (Number(b.dataset.v) === q.answer) { score[turn]++; tune([523, 659, 784]); say('¡Bien!'); }
      else { tune([260, 220]); say('Casi. Le toca al otro.'); }
      turn = 1 - turn; total++;
      if (total >= 10) {
        const win = score[0] === score[1] ? '¡Empate!' : `¡Gana el jugador ${score[0] > score[1] ? 1 : 2}!`;
        screen('duo', `<header><button class="round back" aria-label="Juegos">🎮</button><b>Dos jugadores</b><span></span></header>
          <p class="turn">${win}</p><p class="fact">P1 ${score[0]} — P2 ${score[1]}</p>
          <button class="big again" aria-label="Repetir">🔁</button>`);
        tap('.back', () => exitTo());
        tap('.again', () => { turn = 0; score = [0, 0]; total = 0; round(); });
        say(win);
      } else later(round, 1300);
    });
  };
  round();
}/* ---------- Menú ---------- */
export const GAMES: Game[] = [
  { id: 'whois', name: '¿Quién es?', icon: '🔦', color: '#ffd45c', levels: 3, round: whois },
  { id: 'where', name: 'Casa y comida', icon: '🏡', color: '#8fd66b', levels: 3, round: where },
  { id: 'memory', name: 'Parejas', icon: '🃏', color: '#c7a6ff', start: memory },
  { id: 'sizes', name: 'Tamaños', icon: '📏', color: '#7fdcc4', levels: 3, round: sizes },
  { id: 'compare', name: 'Mayor o menor', icon: '🐘', color: '#ffb3c7', levels: 4, round: compare },
  { id: 'around', name: 'Antes y después', icon: '↔️', color: '#8cc4ff', levels: 4, round: around },
  { id: 'parity', name: 'Pares e impares', icon: '👬', color: '#e8c07d', levels: 4, round: parity },
  { id: 'double', name: 'Dobles y mitades', icon: '✌️', color: '#ffc93c', levels: 4, round: double },
  { id: 'pattern', name: 'Patrones', icon: '🔷', color: '#b5e655', levels: 4, round: pattern },
  { id: 'clock', name: 'Reloj', icon: '⏰', color: '#6fd3e8', levels: 4, round: clock },
  { id: 'clockset', name: 'Pon la hora', icon: '🕰️', color: '#ffcf70', start: clockset },
  { id: 'money', name: 'Monedas', icon: '🪙', color: '#ff8f8f', levels: 4, round: money },
  { id: 'letters', name: 'Letras', icon: '🔤', color: '#79b8ff', levels: 4, round: letters },
  { id: 'colors', name: 'Colores y emociones', icon: '🎨', color: '#d9a6f0', levels: 4, round: colors },
  { id: 'shapes', name: 'Formas', icon: '🔺', color: '#6fd3e8', levels: 3, round: shapes },
  { id: 'sounds', name: 'Empieza igual', icon: '👂', color: '#ffcf70', levels: 3, round: sounds },
  { id: 'dig', name: 'Fósiles', icon: '🦴', color: '#e0b27a', start: fossils },
  { id: 'sfind', name: 'Excava y encuentra', icon: '⛏️', color: '#f0b46a', start: () => runScratch('sfind', 4, sfind) },
  { id: 'scount', name: 'Rasca y cuenta', icon: '🔍', color: '#a8dc7a', start: () => runScratch('scount', 4, scount) },
  { id: 'ssum', name: 'Rasca y suma', icon: '➕', color: '#ffb199', start: () => runScratch('ssum', 4, ssum) },
  { id: 'ssub', name: 'Rasca y resta', icon: '➖', color: '#ffc9b1', start: () => runScratch('ssub', 4, ssub) },
  { id: 'care', name: 'Mi dino', icon: '🛁', color: '#7ee0a0', start: care },
  { id: 'build', name: 'Construye el número', icon: '🧱', color: '#a8dc7a', levels: 4, round: buildNumber },
  { id: 'volcano', name: 'Cuenta atrás del volcán', icon: '🌋', color: '#ff9a62', levels: 4, round: volcano },
  { id: 'river', name: 'Saltos por las piedras', icon: '🌊', color: '#8cc4ff', levels: 4, round: river },
  { id: 'guess', name: 'Adivina mi número', icon: '🤔', color: '#c7a6ff', levels: 3, start: guessNumber },
  { id: 'parts', name: 'Partes iguales', icon: '🍰', color: '#ffd45c', levels: 3, round: parts },
  { id: 'calendar', name: 'Calendario', icon: '🗓️', color: '#8fd66b', levels: 4, round: calendar },
  { id: 'elapsed', name: 'Horas que pasan', icon: '⏰', color: '#ffb3c7', levels: 4, round: elapsed },
  { id: 'symmetry', name: 'Simetría de dino', icon: '🧩', color: '#79b8ff', levels: 3, round: symmetry },
  { id: 'charts', name: 'Gráficos de dinos', icon: '📊', color: '#e8c07d', levels: 4, round: charts },
  { id: 'puzzle', name: 'Rompecabezas', icon: '🧩', color: '#b5e655', start: puzzle },
  { id: 'skeleton', name: 'Arma el esqueleto', icon: '🦴', color: '#e0b27a', start: skeleton },
  { id: 'incubator', name: 'Incubadora', icon: '🥚', color: '#ffd45c', start: incubator },
  { id: 'timeline', name: 'Línea del tiempo', icon: '🕰️', color: '#c7a6ff', levels: 4, round: timeline },
  { id: 'fit', name: '¿Cuántos caben?', icon: '🧒', color: '#7fdcc4', levels: 4, round: howFit },
  { id: 'chain', name: 'Cadena alimentaria', icon: '🍽️', color: '#ffb3c7', levels: 3, round: foodChain },
  { id: 'map', name: 'Mapa de dinosaurios', icon: '🗺️', color: '#8fd66b', levels: 3, round: mapGame },
  { id: 'create', name: 'Crea tu dino', icon: '🎨', color: '#ff8f8f', start: createDino },
  { id: 'tracing', name: 'Trazar con el dedo', icon: '✏️', color: '#ffd45c', start: tracing },
  { id: 'myname', name: 'Mi nombre', icon: '👶', color: '#8fd66b', start: myName },
  { id: 'claps', name: 'Palmas y sílabas', icon: '👏', color: '#c7a6ff', levels: 4, round: claps },
  { id: 'rhymes', name: 'Rimas con dibujo', icon: '🎵', color: '#ffb3c7', levels: 4, round: rhymes },
  { id: 'adventure', name: 'Aventura de Mosasaurus', icon: '🏝️', color: '#7b78c9', start: adventure },
  { id: 'mission', name: 'Misión del día', icon: '🎯', color: '#ffd45c', start: mission },
  { id: 'museum', name: 'Mi museo', icon: '🏛️', color: '#e0b27a', start: museum },
  { id: 'shop', name: 'Tienda de complementos', icon: '🛒', color: '#ff8f8f', start: shop },
  { id: 'growing', name: 'Mi dino crece', icon: '🥚', color: '#8fd66b', start: growing },
  { id: 'color', name: 'Colorear', icon: '🖍️', color: '#d9a6f0', start: coloring },
  { id: 'maze', name: 'Laberintos', icon: '🌀', color: '#79b8ff', levels: 3, start: maze },
  { id: 'simon', name: 'Memoria de colores', icon: '🎵', color: '#6fd3e8', start: simon },
  { id: 'duo', name: 'Dos jugadores', icon: '🙋', color: '#c7a6ff', start: twoPlayers },
];

const CATS: [string, string, Set<string> | null, string][] = [
  ['all', '🌟', null, 'Todos'],
  ['dino', '🦕', new Set(['whois', 'where', 'memory', 'sizes', 'puzzle', 'skeleton', 'timeline', 'fit', 'chain', 'map', 'care', 'growing', 'museum']), 'Dinos'],
  ['num', '🔢', new Set(['compare', 'around', 'parity', 'double', 'pattern', 'clock', 'clockset', 'money', 'build', 'volcano', 'river', 'guess', 'parts', 'calendar', 'elapsed', 'symmetry', 'charts', 'incubator', 'duo']), 'Números'],
  ['abc', '🔤', new Set(['letters', 'colors', 'shapes', 'sounds', 'tracing', 'myname', 'claps', 'rhymes']), 'Letras'],
  ['dig', '⛏️', new Set(['dig', 'sfind', 'scount', 'ssum', 'ssub']), 'Rascar'],
  ['free', '🎨', new Set(['create', 'adventure', 'mission', 'shop', 'color', 'maze', 'simon']), 'Libre'],
];
let activeCat = 'all';

export function menu() {
  exitTo = menu;
  const cat = CATS.find(c => c[0] === activeCat) ?? CATS[0];
  const list = GAMES.map((g, i) => ({ g, i })).filter(({ g }) => !cat[2] || cat[2].has(g.id));
  screen('map menu', `
    <header><button class="round back" aria-label="Inicio">🏠</button></header>
    <div class="cats">${CATS.map(([id, icon, , label]) =>
      `<button class="cat ${id === activeCat ? 'on' : ''}" data-c="${id}" aria-label="${label}"><span>${icon}</span><small>${label}</small></button>`).join('')}</div>
    <ol>${list.map(({ g, i }) => `<li><button class="level tile" data-i="${i}" style="--c:${g.color}" aria-label="${g.name}"><b>${g.icon}</b><small>${g.name}</small></button></li>`).join('')}</ol>`);
  tap('.back', nav.home);
  tap('.cat', b => { activeCat = b.dataset.c!; tune([523]); menu(); });
  tap('.tile', b => {
    const g = GAMES[Number(b.dataset.i)];
    notePlay(g.id);
    tune([523, 659]);
    if (g.start) g.start(); else runQuiz(g);
  });
}

/* ---------- Hoy: tres juegos recomendados ----------
   Para no tener que elegir entre 52: uno para practicar lo que le cuesta,
   uno de sus favoritos y uno nuevo (o el que hace más que no toca). La
   elección se guarda en el progreso y no cambia durante el día; al volver
   de un juego se marca con ✔. Los tres son de categorías distintas si se
   puede. La misión, la tienda y dos jugadores quedan fuera: no son un
   juego para empezar sin más. */
const dayKey = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const catOf = (id: string) => CATS.find(c => c[2]?.has(id))?.[0] ?? 'all';
// Desempate estable durante el día y distinto mañana
const dayHash = (day: string, id: string) => {
  let h = 0;
  for (const ch of day + id) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return h / 0xffffffff;
};

function todayPicks(day: string): Game[] {
  const p = state.p;
  const pool = GAMES.filter(g =>
    !['mission', 'shop', 'duo'].includes(g.id) && (g.id !== 'myname' || p.childName.trim()));
  const plays = (g: Game) => p.playCount[g.id] ?? 0;
  const misses = (g: Game) => p.missCount[g.id] ?? 0;
  const playedToday = (g: Game) => !!p.lastPlayed[g.id] && dayKey(new Date(p.lastPlayed[g.id])) === day;
  const chosen: Game[] = [];
  const choose = (candidates: Game[], score: (g: Game) => number) => {
    const free = candidates.filter(g => !chosen.includes(g));
    if (!free.length) return;
    const usedCats = new Set(chosen.map(g => catOf(g.id)));
    const varied = free.filter(g => !usedCats.has(catOf(g.id)));
    const best = (varied.length ? varied : free)
      .sort((a, b) => score(b) - score(a) || dayHash(day, b.id) - dayHash(day, a.id))[0];
    chosen.push(best);
  };

  // 1) Para practicar: racha floja o muchos fallos para las veces que ha jugado
  choose(
    pool.filter(g => (p.struggle[g.id] ?? 0) > 0 || (plays(g) >= 2 && misses(g) >= 2)),
    g => (p.struggle[g.id] ?? 0) * 10 + (plays(g) ? misses(g) / plays(g) : 0) * 5
      + Math.min(misses(g), 10) / 10 - (playedToday(g) ? 2 : 0),
  );
  if (!chosen.length) choose(pool.filter(g => g.levels), g => -plays(g));
  // 2) Su favorito: el que más ha jugado (si puede ser, que no sea de hoy)
  choose(pool.filter(g => plays(g) > 0), g => plays(g) - (playedToday(g) ? 100 : 0));
  if (chosen.length < 2) choose(pool.filter(g => ['care', 'color', 'create'].includes(g.id)), () => 0);
  // 3) Nuevo para él; si ya los ha probado todos, el que hace más que no toca
  choose(pool.filter(g => plays(g) === 0), () => 0);
  if (chosen.length < 3) choose(pool, g => -(p.lastPlayed[g.id] ?? 0));
  return chosen.slice(0, 3);
}

export function today() {
  exitTo = today;
  const day = dayKey();
  let picks = state.p.today.day === day
    ? state.p.today.ids.map(id => GAMES.find(g => g.id === id)).filter((g): g is Game => !!g)
    : [];
  if (picks.length !== 3) {
    picks = todayPicks(day);
    state.p.today = { day, ids: picks.map(g => g.id) };
    save(state.p);
  }
  const reasons = ['🎯 Para practicar', '⭐ Tu favorito', '✨ Nuevo para ti'];
  const done = (g: Game) =>
    !!state.p.lastPlayed[g.id] && dayKey(new Date(state.p.lastPlayed[g.id])) === day;
  const hello = `Hoy te propongo tres juegos: ${picks.map(g => g.name).join(', ')}. Toca el que quieras.`;
  screen('today', `
    <header><button class="round back" aria-label="Inicio">🏠</button><b>🌅 Hoy</b>
      <button class="round speak" aria-label="Repetir">🔊</button></header>
    <ol class="today-list">${picks.map((g, i) => `<li><button class="today-tile" data-id="${g.id}"
      style="--c:${g.color}" aria-label="${g.name}">
      <b>${g.icon}</b><span>${g.name}<small>${reasons[i]}</small></span>
      ${done(g) ? '<i class="done-mark">✔</i>' : ''}</button></li>`).join('')}</ol>
    <button class="big all-games" aria-label="Todos los juegos"><span class="btn-icon">🎮</span><small>Todos los juegos</small></button>`);
  tap('.back', nav.home);
  tap('.speak', () => say(hello));
  tap('.today-tile', b => launch(b.dataset.id!));
  tap('.all-games', menu);
  say(hello);
}

// Pruebas de los generadores de preguntas y del saneado del progreso.
// Se ejecutan con `npm test` (Node 22.6 o superior, sin dependencias nuevas).
//
// La idea: generar miles de preguntas de cada nivel y de cada juego y
// comprobar lo que nunca debe pasar — que no haya respuesta correcta, que
// haya dos, que dos burbujas se vean iguales y solo una valga, que la
// respuesta no sea la de la cuenta, o que se cuele un `undefined`/`NaN`.
import { test } from 'node:test';
import assert from 'node:assert/strict';

// Azar con semilla: si una prueba falla, falla siempre igual y se puede repetir
let seed = 20261230;
Math.random = () => {
  seed = (seed * 1103515245 + 12345) % 2147483648;
  return seed / 2147483648;
};

// games.ts arrastra core.ts, que al cargarse mira el DOM y localStorage.
// Con estos mínimos basta: las pruebas solo generan preguntas, no pintan.
globalThis.localStorage = { getItem: () => null, setItem: () => {} };
const fakeApp = {
  className: '', innerHTML: '', scrollTop: 0,
  querySelector: () => null, querySelectorAll: () => [],
};
globalThis.document = {
  querySelector: () => fakeApp, addEventListener: () => {},
  hidden: false, title: '', getElementById: () => null,
};
globalThis.window = { setTimeout, addEventListener: () => {} };

const { LEVELS, options } = await import('../src/questions.ts');
const { GAMES } = await import('../src/games.ts');
const { SPECIES, dino } = await import('../src/dino.ts');
const { sanitizeProgress, reset } = await import('../src/store.ts');

const limpio = (texto, donde) =>
  assert.ok(!/undefined|NaN|\[object/.test(texto), `${donde}: texto raro en «${texto.slice(0, 120)}»`);

/* ---------- Cuentas: los 17 niveles ---------- */

// La respuesta que debería salir, recalculada desde los operandos
function respuestaEsperada(q) {
  const [a, b, c] = q.n;
  switch (q.kind) {
    case 'add': return a + b;
    case 'sub': return a - b;
    case 'mul': return a * b;
    case 'div': return a / b;
    case 'three': return a + b + c;
    case 'missing': return b; // n = [sumando conocido, escondido]
    case 'seq': return a + 3 * b; // n = [inicio, paso]
    default: throw new Error(`kind desconocido: ${q.kind}`);
  }
}

test('cuentas: cada nivel genera preguntas con una única respuesta correcta', () => {
  for (const [i, nivel] of LEVELS.entries()) {
    for (let k = 0; k < 1000; k++) {
      const q = nivel.make();
      const donde = `nivel ${i + 1} (${nivel.name})`;
      assert.equal(q.answer, respuestaEsperada(q), `${donde}: la respuesta no es la de la cuenta`);
      assert.ok(Number.isInteger(q.answer), `${donde}: respuesta no entera ${q.answer}`);
      assert.ok(q.answer >= 0 && q.answer <= 9999, `${donde}: respuesta fuera de rango ${q.answer}`);
      assert.equal(q.options.length, 3, `${donde}: no hay 3 opciones`);
      assert.equal(new Set(q.options).size, 3, `${donde}: opciones repetidas ${q.options}`);
      assert.equal(q.options.filter(v => v === q.answer).length, 1,
        `${donde}: la respuesta debe estar una sola vez en ${q.options}`);
      for (const v of q.options) {
        assert.ok(Number.isInteger(v) && v >= 0 && v <= 9999, `${donde}: opción inválida ${v}`);
      }
      assert.ok(q.say.trim(), `${donde}: pregunta sin voz`);
      assert.ok(q.parts.length && q.parts.every(p => typeof p === 'string' && p),
        `${donde}: enunciado vacío`);
      limpio(q.say + q.parts.join(' '), donde);
      if (q.kind === 'div') assert.equal(q.n[0] % q.n[1], 0, `${donde}: reparto con resto`);
      if (q.kind === 'sub') assert.ok(q.answer >= 0, `${donde}: resta negativa`);
      if (q.kind === 'missing') {
        assert.ok(q.parts.includes('?'), `${donde}: falta el hueco`);
        assert.equal(Number(q.parts.at(-1)), q.n[0] + q.answer, `${donde}: el total no cuadra`);
      }
      if (q.kind === 'seq') {
        const nums = q.parts.slice(0, 3).map(Number);
        assert.equal(nums[1] - nums[0], q.n[1], `${donde}: paso irregular`);
        assert.equal(nums[2] - nums[1], q.n[1], `${donde}: paso irregular`);
        assert.equal(q.parts.at(-1), '?', `${donde}: falta el hueco`);
      }
    }
  }
});

test('cuentas: Sumas grandes sin llevada y Sumas gigantes con llevada', () => {
  // El orden de LEVELS es fijo (el progreso usa la posición): 1 y 2 son estas
  for (let k = 0; k < 1000; k++) {
    const sin = LEVELS[1].make();
    assert.ok((sin.n[0] % 10) + (sin.n[1] % 10) < 10, 'Sumas grandes no debe llevar');
    assert.ok(sin.answer < 100, 'Sumas grandes debe quedar por debajo de 100');
    const con = LEVELS[2].make();
    assert.ok((con.n[0] % 10) + (con.n[1] % 10) >= 10, 'Sumas gigantes debe llevar');
  }
});

test('options(): tres opciones distintas incluso en los bordes', () => {
  for (const answer of [0, 1, 2, 9998, 9999]) {
    for (let k = 0; k < 200; k++) {
      const opts = options(answer, [-2, -1, 1, 2, 10, -10]);
      assert.equal(opts.length, 3);
      assert.equal(new Set(opts).size, 3, `opciones repetidas para ${answer}: ${opts}`);
      assert.ok(opts.includes(answer));
      assert.ok(opts.every(v => v >= 0 && v <= 9999));
    }
  }
});

/* ---------- Juegos con motor de burbujas ---------- */

test('juegos: ids únicos y cada juego tiene round o start', () => {
  const ids = GAMES.map(g => g.id);
  assert.equal(new Set(ids).size, ids.length, 'hay ids de juego repetidos');
  for (const g of GAMES) {
    assert.ok(g.name && g.icon && g.color, `${g.id}: falta nombre, icono o color`);
    assert.ok(Boolean(g.round) !== Boolean(g.start), `${g.id}: debe tener round o start, no ambos`);
    if (g.levels !== undefined) {
      assert.ok(g.levels >= 1 && g.levels <= 4, `${g.id}: niveles fuera de rango ${g.levels}`);
    }
  }
});

test('juegos: cada ronda tiene una única burbuja correcta y ninguna repetida', () => {
  for (const g of GAMES) {
    if (!g.round) continue;
    for (let lvl = 0; lvl < (g.levels ?? 1); lvl++) {
      for (let k = 0; k < 300; k++) {
        const r = g.round(lvl);
        const donde = `${g.id} nivel ${lvl + 1}`;
        assert.ok(r.opts.length === 2 || r.opts.length === 3,
          `${donde}: ${r.opts.length} burbujas`);
        assert.equal(r.opts.filter(o => o.ok).length, 1,
          `${donde}: debe haber exactamente una correcta`);
        const htmls = r.opts.map(o => o.html);
        assert.equal(new Set(htmls).size, htmls.length,
          `${donde}: dos burbujas se ven iguales y solo una vale`);
        assert.ok(htmls.every(h => typeof h === 'string' && h.trim()),
          `${donde}: burbuja vacía`);
        assert.ok(r.say.trim(), `${donde}: ronda sin voz`);
        assert.ok(r.key, `${donde}: ronda sin clave`);
        limpio(r.say + r.board + htmls.join('') + (r.thanks ?? ''), donde);
      }
    }
  }
});

/* ---------- Animales ---------- */

test('animales: datos completos y dibujo para todos', () => {
  assert.ok(SPECIES.length >= 100, `solo hay ${SPECIES.length} animales`);
  assert.equal(SPECIES[0].name, 'Mosasaurus', 'el primero es el de regalo');
  const names = SPECIES.map(s => s.name);
  assert.equal(new Set(names).size, names.length, 'hay animales con el nombre repetido');
  for (const [i, s] of SPECIES.entries()) {
    assert.ok(['sea', 'land', 'sky'].includes(s.habitat), `${s.name}: hábitat raro ${s.habitat}`);
    assert.ok(s.size > 0, `${s.name}: tamaño inválido ${s.size}`);
    assert.ok(s.fact.trim(), `${s.name}: sin dato curioso`);
    assert.match(s.hex, /^#[0-9a-f]{6}$/i, `${s.name}: color inválido ${s.hex}`);
    const svg = dino(i);
    assert.ok(svg.includes('<svg'), `${s.name}: no se dibuja`);
    limpio(svg, s.name);
    limpio(dino(i, 'shadow'), `${s.name} (sombra)`);
  }
});

/* ---------- Progreso: saneado al cargar e importar ---------- */

test('progreso: una copia válida se conserva tal cual', () => {
  const buena = {
    ...reset(), unlocked: 3, stars: [3, 2], stickers: 40, hero: 5, childName: 'Teo',
    timeLimit: 20, volume: 0.4, muted: true, struggle: { letters: 1 },
    lastPlayed: { whois: 1767000000000 }, today: { day: '2026-12-30', ids: ['letters', 'whois'] },
    custom: [{ id: 'abc', name: 'Rex', head: 1, body: 2, tail: 3, color: '#2f86bd', pattern: 1, extra: 2, eyes: 1 }],
    heroCustom: 'abc', clips: ['data:audio/webm;base64,AAAA'],
    gl: { memory: 2 }, acc: { '-1': ['👑'] },
    mission: { day: '2026-12-30', start: 38, goal: 2, done: false },
  };
  const p = sanitizeProgress(buena, LEVELS.length, SPECIES.length);
  assert.equal(p.hero, 5);
  assert.equal(p.childName, 'Teo');
  assert.equal(p.volume, 0.4);
  assert.equal(p.muted, true);
  assert.equal(p.struggle.letters, 1);
  assert.deepEqual(p.today.ids, ['letters', 'whois']);
  assert.equal(p.custom[0].name, 'Rex');
  assert.equal(p.heroCustom, 'abc');
  assert.equal(p.clips[0], buena.clips[0]);
});

test('progreso: una copia corrupta o manipulada no rompe nada', () => {
  const mala = {
    unlocked: 999, stars: 'x', hero: 9999, childName: '<img src=x onerror=alert(1)>',
    pitch: 99, volume: 7, muted: 'sí', timeLimit: -5, stickers: 'muchos',
    clips: ['javascript:alert(1)', 42, 'data:text/html;base64,PHNjcmlwdD4='],
    gl: { memory: 99, '<script>': 1 }, struggle: { letters: 99 },
    acc: { 999: ['👑'], 0: ['<b>x</b>'.repeat(10), '👑', '👑'] },
    custom: { id: '"><script>alert(1)</script>', name: 42, head: -1, body: 99, tail: 'x', color: 'rojo', pattern: -2, extra: 99, eyes: null },
    heroCustom: 'no-existe', mission: { day: 'ayer', start: -1, goal: 0, done: 'sí' },
    today: { day: 'hoy', ids: ['letters', 'letters', '<b>', 42] },
    playCount: null, campoInventado: [1, 2],
  };
  const p = sanitizeProgress(mala, LEVELS.length, SPECIES.length);
  assert.equal(p.unlocked, LEVELS.length);
  assert.deepEqual(p.stars, []);
  assert.equal(p.hero, SPECIES.length - 1);
  assert.ok(p.childName.length <= 12);
  assert.equal(p.pitch, 2);
  assert.equal(p.volume, 1);
  assert.equal(p.muted, false);
  assert.equal(p.timeLimit, 0);
  assert.equal(p.stickers, 0);
  assert.deepEqual(p.clips, ['', '', '']);
  assert.equal(p.gl.memory, 20);
  assert.ok(!('<script>' in p.gl));
  assert.equal(p.struggle.letters, 10);
  assert.ok(!('999' in p.acc));
  assert.deepEqual(p.acc[0], ['👑']);
  assert.equal(p.custom.length, 1, 'el dino único antiguo se convierte en colección');
  assert.match(p.custom[0].id, /^[a-z0-9_-]+$/i);
  assert.equal(p.custom[0].name, 'Mi dino');
  assert.equal(p.custom[0].head, 0);
  assert.equal(p.custom[0].body, 5);
  assert.equal(p.custom[0].color, '#5a9e48');
  assert.equal(p.heroCustom, null);
  assert.deepEqual(p.mission, { day: '', start: 0, goal: 1, done: false });
  assert.deepEqual(p.today, { day: '', ids: ['letters'] });
  assert.ok(!('campoInventado' in p));
});

test('progreso: basura total y desbloqueo heredado de versiones anteriores', () => {
  assert.deepEqual(sanitizeProgress(null, LEVELS.length, SPECIES.length), reset());
  assert.deepEqual(sanitizeProgress('hola', LEVELS.length, SPECIES.length), reset());
  assert.deepEqual(sanitizeProgress([1, 2], LEVELS.length, SPECIES.length), reset());
  // Quien terminó los dos primeros niveles encuentra abierto el tercero
  assert.equal(sanitizeProgress({ unlocked: 1, stars: [3, 3] }, LEVELS.length, SPECIES.length).unlocked, 3);
  // Máximo 12 dinos creados y sin ids repetidos
  const muchos = sanitizeProgress(
    { custom: Array.from({ length: 20 }, () => ({ id: 'mismo', name: 'Dino' })) },
    LEVELS.length, SPECIES.length);
  assert.equal(muchos.custom.length, 12);
  assert.equal(new Set(muchos.custom.map(c => c.id)).size, 12);
});

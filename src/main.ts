import './style.css';
import { LEVELS, rnd, type Question } from './questions';
import { SPECIES, dino, customSvg } from './dino';
import { say, tune, chomp, roar, spanishVoices, hush } from './audio';
import { reset, save, sanitizeProgress } from './store';
import { showHelp } from './help';
import { arena, type Item } from './arena';
import { menu, today, GAMES, openDinoEditor } from './games';
import { reward } from './rewards';
import { ROUND, app, state, nav, screen, el, tap, owned, later, world, bubbles, heroSvg, heroHtml, syncVoice, celebrate, accOwned, extraAcc, accList, collectionFull, notePlay, noteMiss, armSleep, heroIndex, heroName } from './core';

// Niveles máximos de los juegos que no los declaran en GAMES
const GL_MAX: Record<string, number> = { memory: 4, clockset: 4, sfind: 4, scount: 4, ssum: 4, ssub: 4, tracing: 4, incubator: 4, puzzle: 3 };

function home() {
  screen('home', `
    <h1>Dino<span>Mates</span></h1>
    <button class="hero" aria-label="Tu dino: tocar para oír su rugido">${heroSvg()}</button>
    <div class="row"><button class="big play" aria-label="Cuentas"><span class="btn-icon">🧮</span><small>Cuentas</small></button>
      <button class="big games" aria-label="Juegos"><span class="btn-icon">🎮</span><small>Juegos</small></button></div>
    <button class="big today-btn" aria-label="Hoy: tres juegos para ti"><span class="btn-icon">🌅</span><span class="today-copy"><small>Hoy</small><em>3 juegos para ti</em></span></button>
    <div class="gear-row">
      <button class="mute" aria-label="${state.p.muted ? 'Activar sonido' : 'Silenciar'}" aria-pressed="${state.p.muted}">${state.p.muted ? '🔇' : '🔊'}</button>
      <button class="parents" aria-label="Zona de padres: mantener pulsado">⚙️</button></div>`);
  tap('.hero', () => { roar(heroIndex() >= 0 ? state.p.hero : 0); say(`¡Soy ${heroName()}!`); });
  tap('.play', () => { notePlay('cuentas'); tune([523, 659, 784]); say('¡Hola! ¡Vamos a hacer cuentas!'); map(); });
  tap('.games', () => { tune([659, 784, 1047]); say('¡A jugar!'); menu(); });
  tap('.today-btn', () => { tune([523, 659, 784]); today(); });
  tap('.mute', b => {
    state.p.muted = !state.p.muted;
    save(state.p); syncVoice();
    b.textContent = state.p.muted ? '🔇' : '🔊';
    b.setAttribute('aria-pressed', String(state.p.muted));
    b.setAttribute('aria-label', state.p.muted ? 'Activar sonido' : 'Silenciar');
    if (state.p.muted) hush(); else { tune([523, 659]); say('¡Sonido activado!'); }
  });
  // Zona de padres: mantener pulsado el engranaje 2 s (o 5 toques rápidos).
  // Se usan eventos touch, no pointer: en Android el long-press sobre un botón dispara
  // pointercancel (es el propio navegador iniciando la selección) y mataba el temporizador.
  const gear = el('.parents');
  let hold = 0, from = { x: 0, y: 0 }, taps = 0, tapTimer = 0;
  const stop = () => {
    clearTimeout(hold); hold = 0;
    gear.classList.remove('pressing');
  };
  const begin = (x: number, y: number) => {
    stop();
    from = { x, y };
    gear.classList.add('pressing');
    hold = window.setTimeout(() => { stop(); parents(); }, 2000);
  };
  const moved = (x: number, y: number) => {
    if (hold && Math.hypot(x - from.x, y - from.y) > 60) stop();
  };
  // Salida alternativa si el long-press no va bien en algún móvil
  const quick = () => {
    clearTimeout(tapTimer);
    tapTimer = window.setTimeout(() => (taps = 0), 3000);
    if (++taps >= 5) { taps = 0; clearTimeout(tapTimer); parents(); }
  };
  gear.ontouchstart = e => {
    e.preventDefault();
    const t = e.touches[0];
    if (t) begin(t.clientX, t.clientY);
  };
  gear.ontouchmove = e => {
    const t = e.touches[0];
    if (t) moved(t.clientX, t.clientY);
  };
  gear.ontouchend = e => { e.preventDefault(); stop(); quick(); };
  gear.ontouchcancel = stop;
  gear.onpointerdown = e => { if (e.pointerType !== 'touch') begin(e.clientX, e.clientY); };
  gear.onpointerup = e => { if (e.pointerType !== 'touch') { stop(); quick(); } };
  gear.oncontextmenu = e => e.preventDefault();
}

function map() {
  const p = state.p;
  screen('map', `
    <header><button class="round back" aria-label="Inicio">🏠</button>
    <button class="round album" aria-label="Mis dinosaurios"><span class="mini">${dino(p.hero)}</span> ${owned()}</button></header>
    <ol>${LEVELS.map((l, i) => {
      const open = i < p.unlocked, s = p.stars[i] ?? 0;
      return `<li><button class="level ${open ? '' : 'locked'}" data-i="${i}" style="--c:${l.color}" aria-label="${l.name}">
        <b>${open ? l.icon : '🔒'}</b><span>${i + 1}</span><small>${'⭐'.repeat(s)}</small></button></li>`;
    }).join('')}</ol>`);
  tap('.back', home);
  tap('.album', album);
  tap('.level', b => {
    const i = Number(b.dataset.i);
    if (i >= p.unlocked) return say('Primero termina el nivel anterior.');
    play(i);
  });
  // El mapa se abre por donde va
  el(`.level[data-i="${p.unlocked - 1}"]`).scrollIntoView({ block: 'center' });
}

function play(level: number, n = 0, firstTry = 0, previous = '') {
  let q: Question = LEVELS[level].make();
  for (let i = 0; i < 20 && q.parts.join() === previous; i++) q = LEVELS[level].make();
  let mistakes = 0, solved = false;
  const long = q.parts.join('').length;
  const task = q.kind === 'seq'
    ? `<div class="seq">${q.parts.map(p => `<i class="${p === '?' ? 'gap' : ''}">${p}</i>`).join('')}</div>`
    : `<div class="sum ${long > 8 ? 'long' : ''}">${q.parts.map(p =>
        /\d|\?/.test(p) ? `<i class="${p === '?' ? 'gap' : ''}">${p}</i>` : `<em>${p}</em>`).join('')}</div>`;
  screen('game', `
    <header><button class="round back" aria-label="Mapa">🗺️</button>
      <div class="dots" aria-hidden="true">${Array.from({ length: ROUND }, (_, i) => `<i class="${i < n ? 'done' : ''}">🥚</i>`).join('')}</div>
      <button class="round speak" aria-label="Repetir">🔊</button></header>
    <div class="board">${task}<div class="help"></div></div>
    <div class="arena ${world()}">${bubbles}
      ${q.options.map((o, i) => `<button class="bubble b${i}" data-v="${o}">${o}</button>`).join('')}
      ${heroHtml()}</div>
    <button class="hint hint2" aria-label="Ayuda">💡</button>`);
  const help = () => showHelp(q, el('.help'));
  if (q.kind === 'mul' && q.answer <= 30) help(); // los nidos forman parte del enunciado
  say(q.say);
  tap('.back', map);
  tap('.speak', () => say(q.say));
  tap('.hint', help);
  el('.hint').onpointerdown = e => e.stopPropagation();

  const answer = (b: HTMLElement) => {
    if (solved) return;
    const value = Number(b.dataset.v);
    if (value !== q.answer) {
      mistakes++;
      state.p.fail[level] = (state.p.fail[level] ?? 0) + 1; noteMiss('cuentas'); save(state.p);
      b.classList.add('off');
      tune([260, 220]);
      say(`Ese es el ${value}. ¡Casi! Vamos a mirarlo juntos.`);
      help();
      return;
    }
    solved = true;
    chomp();
    b.classList.add('eaten');
    el('.hero-move').classList.add('happy');
    const gap = app.querySelector('.gap');
    if (gap) { gap.textContent = String(q.answer); gap.className = 'res'; }
    else el('.sum').insertAdjacentHTML('beforeend', `<em>=</em><i class="res">${q.answer}</i>`);
    el('.dots').children[n].classList.add('done');
    state.p.ok[level] = (state.p.ok[level] ?? 0) + 1; save(state.p);
    tune([523, 659, 784, 1047]);
    celebrate(['¡Yupi!', '¡Ñam ñam, qué rico!', '¡Eres un crack!', '¡Bieeen!', '¡Toma ya!'][rnd(0, 4)], `¡${q.answer}!`);
    const score = firstTry + (mistakes === 0 ? 1 : 0);
    later(() => (n + 1 < ROUND ? play(level, n + 1, score, q.parts.join()) : win(level, score)), 2300);
  };
  const items: Item[] = [...app.querySelectorAll<HTMLElement>('.bubble')]
    .map(b => ({ el: b, x: 0, y: 0, eat: () => answer(b) }));
  state.stop = arena(el('.arena'), el('.hero-move'), items);
}

function win(level: number, firstTry: number) {
  const s = firstTry >= ROUND ? 3 : firstTry >= 3 ? 2 : 1;
  const p = state.p;
  p.stars[level] = Math.max(s, p.stars[level] ?? 0);
  p.unlocked = Math.max(p.unlocked, Math.min(level + 2, LEVELS.length));
  reward(s, () => play(level), map);
}

function album() {
  const esc = (t: string) => t.replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
  screen('album', `
    <header><button class="round back" aria-label="Volver">⬅️</button></header>
    <ul>${SPECIES.map((s, i) => {
      const has = i < owned();
      return `<li><button data-i="${i}" class="habitat-${s.habitat} ${i === state.p.hero ? 'chosen' : ''}" aria-label="${has ? s.name : 'Por descubrir'}">
        ${dino(i, !has)}<small>${has ? s.name : '?'}</small></button></li>`;
    }).join('')}${state.p.custom.map(c => `<li><button data-custom="${esc(c.id)}" class="habitat-land" aria-label="${esc(c.name)}">${customSvg(c)}<small>${esc(c.name)}</small></button></li>`).join('')}</ul>
    <p class="fact">🏅 ${state.p.missionStars} misiones · 🪙 ${state.p.coins} monedas</p>
    <h3 class="accs-title">Complementos <small>${accOwned()} / ${extraAcc()}</small></h3>
    <ul class="accs">${accList().map(e => `<li><span class="acc-big">${e}</span></li>`).join('')}
      ${Array.from({ length: extraAcc() - accOwned() }, () => '<li class="locked"><span class="acc-big">🔒</span></li>').join('')}</ul>`);
  tap('.back', map);
  tap('.album li button', b => {
    if (b.hasAttribute('data-custom')) return fichaCustom(b.dataset.custom!);
    const i = Number(b.dataset.i);
    if (i >= owned()) return say('Supera más rondas para descubrirlo.');
    ficha(i);
  });
  say(collectionFull() && extraAcc() > accOwned()
    ? '¡Ya tienes todos los dinosaurios! Ahora gana complementos.'
    : '¿Con quién quieres jugar?');
}

function ficha(i: number) {
  const s = SPECIES[i];
  const home = { sea: ['🌊', 'el mar'], land: ['🌳', 'la tierra'], sky: ['☁️', 'el cielo'] }[s.habitat];
  screen('ficha', `
    <header><button class="round back" aria-label="Volver">⬅️</button>
      <button class="round choose">${i === state.p.hero ? '✔' : '⭐ Elegir'}</button></header>
    <div class="pic fich habitat-${s.habitat}">${dino(i)}</div>
    <h2>${s.name}</h2>
    <ul class="facts"><li>${home[0]}<small>${home[1]}</small></li><li>${s.omni ? '🍖🌿' : s.meat ? '🍖' : '🌿'}<small>${s.omni ? 'de todo' : s.meat ? 'carne' : 'plantas'}</small></li>
      <li>📏<small>${s.size} m${s.wing ? ' con alas' : ''}</small></li></ul>
    <p class="fact">${s.fact}</p>
    <div class="row"><button class="big roar" aria-label="Sonido">🔊</button><button class="big read" aria-label="Leer">🗣️</button></div>`);
  tap('.back', album);
  tap('.roar', () => roar(i));
  tap('.read', () => say(`${s.name}. ${s.fact}`));
  tap('.choose', b => {
    state.p.hero = i; state.p.heroCustom = null; save(state.p); b.textContent = '✔'; tune([523, 659, 784]); say(`¡Vamos a jugar con ${s.name}!`);
  });
  roar(i);
  later(() => say(`${s.name}. ${s.fact}`), 1300);
}

function fichaCustom(id: string) {
  const c = state.p.custom.find(x => x.id === id);
  if (!c) return album();
  const esc = (t: string) => t.replace(/[&<>"]/g, ch => `&#${ch.charCodeAt(0)};`);
  screen('ficha', `
    <header><button class="round back" aria-label="Volver">⬅️</button>
      <button class="round edit-dino" aria-label="Editar">✏️</button></header>
    <div class="pic fich habitat-land">${customSvg(c)}</div>
    <h2>${esc(c.name)}</h2>
    <p class="fact">Es uno de tus dinos creados.</p>
    <div class="row"><button class="big roar" aria-label="Escuchar">🔊</button><button class="big play-dino" aria-label="Jugar con este dino">▶</button></div>`);
  tap('.back', album);
  tap('.edit-dino', () => openDinoEditor(c.id, () => fichaCustom(c.id)));
  tap('.play-dino', () => {
    state.p.heroCustom = c.id; save(state.p);
    tune([523, 659, 784]); say(`¡Vamos a jugar con ${c.name}!`);
    el('.play-dino').textContent = '✔';
  });  tap('.roar', () => say(`Este es ${c.name}, tu dino.`));
  say(`Este es ${c.name}, tu dino.`);
}

function report() {
  const p = state.p;
  const entries = GAMES.map(g => ({
    id: g.id, name: g.name, plays: p.playCount[g.id] ?? 0, misses: p.missCount[g.id] ?? 0, max: g.levels ?? GL_MAX[g.id] ?? 0,
  }));
  entries.push({ id: 'cuentas', name: 'Cuentas', plays: p.playCount.cuentas ?? 0, misses: p.missCount.cuentas ?? 0, max: 0 });
  const top = entries.filter(e => e.plays).sort((a, b) => b.plays - a.plays).slice(0, 5);
  const hard = entries.filter(e => e.plays).sort((a, b) =>
    b.misses / Math.max(1, b.plays) - a.misses / Math.max(1, a.plays)).slice(0, 3);
  const suggest = (e: typeof entries[number]) => {
    if (!e.max || !e.plays) return '—';
    const cur = Math.min(p.gl[e.id] ?? 0, e.max - 1) + 1;
    const rate = e.misses / Math.max(1, e.plays);
    return rate > .4 && cur > 1 ? `bajar a ${cur - 1}` : rate < .1 && cur < e.max ? `subir a ${cur + 1}` : `mantener ${cur}`;
  };
  const worstLevel = LEVELS.map((l, i) => ({ name: l.name, i, f: p.fail[i] ?? 0 })).sort((a, b) => b.f - a.f)[0];
  screen('report', `
    <header><button class="round back" aria-label="Volver">⬅️</button><b>Informe</b><span></span></header>
    <h3>Lo más jugado</h3>
    <table class="report-table"><tr><th>Juego</th><th>Veces</th><th>Fallos</th><th>Nivel</th></tr>
    ${top.map(e => `<tr><td>${e.name}</td><td>${e.plays}</td><td>${e.misses}</td><td>${suggest(e)}</td></tr>`).join('')}</table>
    <h3>Dónde se atasca</h3>
    ${hard.map(e => `<p class="fact">${e.name}: ${e.misses} fallos de ${e.plays} intentos. Sugerencia: ${suggest(e)}.</p>`).join('') || '<p class="fact">Todavía no hay datos.</p>'}
    ${worstLevel && worstLevel.f ? `<p class="fact">Cuentas: más fallos en “${worstLevel.name}” (${worstLevel.f}).</p>` : ''}
    <button class="text apply">Aplicar niveles sugeridos</button>`);
  tap('.back', parents);
  tap('.apply', () => {
    for (const e of entries) {
      if (!e.max || !e.plays) continue;
      const cur = Math.min(p.gl[e.id] ?? 0, e.max - 1);
      const rate = e.misses / Math.max(1, e.plays);
      p.gl[e.id] = rate > .4 ? Math.max(0, cur - 1) : rate < .1 ? Math.min(e.max - 1, cur + 1) : cur;
      p.struggle[e.id] = 0;
    }
    save(state.p); say('Niveles ajustados.'); report();
  });
}
function parents() {
  const p = state.p;
  const esc = (t: string) => t.replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
  const voiceOpts = () => '<option value="">Automática</option>' + spanishVoices().map(v =>
    `<option value="${esc(v.name)}" ${v.name === p.voiceName ? 'selected' : ''}>${esc(v.name)}</option>`).join('');
  screen('panel', `
    <h2>Zona de padres</h2>
    <label>Nombre del niño
      <input class="text child-name" value="${esc(p.childName)}" maxlength="12" placeholder="Su nombre"></label>
    <h3>Voz</h3>
    <label>Voz del móvil
      <select class="voice">${voiceOpts()}</select></label>
    <label>Tono (más agudo, más infantil)
      <input class="pitch" type="range" min="1" max="2" step="0.1" value="${p.pitch}"></label>
    <label>Volumen <b class="vol-val">${Math.round(p.volume * 100)}%</b>
      <input class="volume" type="range" min="0" max="100" step="10" value="${Math.round(p.volume * 100)}"></label>
    <label class="check"><input class="muted" type="checkbox" ${p.muted ? 'checked' : ''}> Silencio (sin voz ni sonidos)</label>
    <button class="text try">Probar voz</button>
    <h3>Felicitaciones grabadas en casa</h3>
    <p>Graba hasta 3 frases cortas (3 segundos). Sonarán al acertar.</p>
    ${[0, 1, 2].map(i => `<button class="text rec" data-i="${i}">🎤 Grabar frase ${i + 1}${p.clips[i] ? ' ✔' : ''}</button>`).join('')}
    <button class="text clear">Quitar grabaciones</button>
    <h3>Progreso</h3>
    <p>Animales descubiertos: <b>${owned()} / ${SPECIES.length}</b></p>
    <table><tr><th>Nivel</th><th>Aciertos</th><th>Fallos</th></tr>
    ${LEVELS.map((l, i) => `<tr><td>${i + 1}. ${l.name}</td><td>${p.ok[i] ?? 0}</td><td>${p.fail[i] ?? 0}</td></tr>`).join('')}</table>
    <h3>Niveles de los juegos</h3>
    <p>Baja el nivel si algún juego se atasca; súbelo si se le queda corto.</p>
    <table>${GAMES.map(g => {
      const max = g.levels ?? GL_MAX[g.id] ?? 0;
      if (!max) return '';
      const v = Math.min(p.gl[g.id] ?? 0, max - 1) + 1;
      return `<tr><td>${g.name}</td><td><div class="lvl" data-id="${g.id}" data-max="${max}">
        <button class="minus" ${v <= 1 ? 'disabled' : ''} aria-label="Bajar nivel">−</button><b>${v}/${max}</b>
        <button class="plus" ${v >= max ? 'disabled' : ''} aria-label="Subir nivel">+</button></div></td></tr>`;
    }).join('')}</table>
    <h3>Tiempo de juego</h3>
    <label>Minutos hasta que el dino se duerme (0 = nunca)
      <input class="text limit" type="number" min="0" max="120" value="${p.timeLimit}"></label>
    <button class="text report">📊 Ver informe</button>
    <h3>Copia de seguridad</h3>
    <p>Para seguir en otro móvil, descarga una copia. En el otro dispositivo, carga ese archivo (o pega el texto) y el niño continuará por donde iba.</p>
    <button class="text export">⬇️ Descargar copia</button>
    <button class="text restore">⬆️ Cargar una copia</button>
    <input class="restore-file" type="file" accept="application/json,.json" hidden>
    <textarea class="dump" spellcheck="false">${esc(JSON.stringify(p))}</textarea>
    <button class="text import">Cargar el texto</button>
    <button class="text unlock">Desbloquear todos los niveles</button>
    <button class="text wipe">Borrar progreso</button>
    <button class="text back">Volver</button>`);
  const keep = () => { const ok = save(state.p); syncVoice(); armSleep(); return ok; };
  // Cambia el nivel de un juego sin repintar el panel (así no se pierde el scroll)
  const stepGl = (b: HTMLElement, d: number) => {
    const box = b.parentElement!, id = box.dataset.id!, max = Number(box.dataset.max);
    p.gl[id] = Math.max(0, Math.min((p.gl[id] ?? 0) + d, max - 1));
    p.struggle[id] = 0;
    keep();
    const v = p.gl[id] + 1;
    box.querySelector('b')!.textContent = `${v}/${max}`;
    (box.querySelector('.minus') as HTMLButtonElement).disabled = v <= 1;
    (box.querySelector('.plus') as HTMLButtonElement).disabled = v >= max;
  };
  const sel = el<HTMLSelectElement>('.voice');
  const onVoices = () => { if (sel.isConnected) sel.innerHTML = voiceOpts(); };
  if ('speechSynthesis' in window) speechSynthesis.addEventListener('voiceschanged', onVoices);
  let abortRec: (() => void) | null = null;
  state.stop = () => {
    if ('speechSynthesis' in window) speechSynthesis.removeEventListener('voiceschanged', onVoices);
    abortRec?.();
  };
  el<HTMLInputElement>('.child-name').onchange = e => { p.childName = (e.target as HTMLInputElement).value.trim(); keep(); };
  sel.onchange = e => { p.voiceName = (e.target as HTMLSelectElement).value; keep(); };
  el<HTMLInputElement>('.pitch').onchange = e => { p.pitch = Number((e.target as HTMLInputElement).value); keep(); };
  el<HTMLInputElement>('.volume').oninput = e => {
    p.volume = Number((e.target as HTMLInputElement).value) / 100;
    el('.vol-val').textContent = `${Math.round(p.volume * 100)}%`;
    keep();
  };
  el<HTMLInputElement>('.volume').onchange = () => tune([523, 659, 784]);
  el<HTMLInputElement>('.muted').onchange = e => {
    p.muted = (e.target as HTMLInputElement).checked;
    keep();
    if (p.muted) hush();
  };
  el<HTMLInputElement>('.limit').onchange = e => { p.timeLimit = Math.max(0, Math.min(120, Number((e.target as HTMLInputElement).value))); keep(); };
  tap('.report', report);
  tap('.try', () => say('¡Hola! Soy tu amigo Mosasaurus.'));
  tap('.rec', b => { abortRec = record(Number(b.dataset.i), b, keep); });
  tap('.clear', () => { p.clips = []; keep(); parents(); });
  tap('.unlock', b => { p.unlocked = LEVELS.length; keep(); b.textContent = 'Niveles desbloqueados ✔'; });
  tap('.wipe', () => { if (confirm('¿Borrar todo el progreso?')) { state.p = reset(); keep(); parents(); } });
  tap('.lvl .minus', b => stepGl(b, -1));
  tap('.lvl .plus', b => stepGl(b, 1));
  const readBackup = (text: string) => {
    const data = JSON.parse(text);
    if (!data || typeof data !== 'object' || Array.isArray(data)) throw new Error('no es progreso');
    if (!confirm('¿Reemplazar el progreso de este dispositivo por la copia?')) return;
    const before = state.p;
    state.p = sanitizeProgress(data, LEVELS.length, SPECIES.length);
    if (!keep()) { state.p = before; say('No se pudo guardar'); return; }
    say('Progreso cargado.');
    parents();
  };
  tap('.export', () => {
    const blob = new Blob([JSON.stringify(state.p)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `dinomates-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a); a.click(); a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    say('Copia descargada.');
  });
  tap('.restore', () => el<HTMLInputElement>('.restore-file').click());
  el<HTMLInputElement>('.restore-file').onchange = async e => {
    const input = e.target as HTMLInputElement, file = input.files?.[0];
    if (!file) return;
    try { readBackup(await file.text()); } catch { say('Ese archivo no vale'); }
    input.value = '';
  };
  tap('.import', () => {
    try { readBackup(el<HTMLTextAreaElement>('.dump').value); } catch { say('Ese texto no vale'); }
  });
  tap('.back', home);
}

function record(i: number, button: HTMLElement, keep: () => boolean) {
  const buttons = app.querySelectorAll<HTMLButtonElement>('.rec');
  buttons.forEach(b => (b.disabled = true));
  const done = (text: string) => {
    if (!button.isConnected) return;
    button.textContent = text;
    buttons.forEach(b => (b.disabled = false));
  };
  let cancelled = false, timer = 0, activeRec: MediaRecorder | null = null, activeStream: MediaStream | null = null;
  void (async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (cancelled) { stream.getTracks().forEach(t => t.stop()); return; }
      activeStream = stream;
      const rec = new MediaRecorder(stream), chunks: Blob[] = [];
      activeRec = rec;
      rec.ondataavailable = e => { if (e.data.size) chunks.push(e.data); };
      rec.onstop = () => {
        stream.getTracks().forEach(t => t.stop());
        if (cancelled) return;
        const reader = new FileReader();
        reader.onload = () => {
          if (cancelled) return;
          state.p.clips[i] = String(reader.result);
          const ok = keep();
          done(ok ? `🎤 Grabar frase ${i + 1} ✔` : 'No se pudo guardar');
          if (ok) void new Audio(state.p.clips[i]).play();
        };
        reader.readAsDataURL(new Blob(chunks, { type: rec.mimeType }));
      };
      rec.start();
      button.textContent = '🔴 Grabando… habla ahora';
      timer = later(() => { if (rec.state === 'recording') rec.stop(); }, 3000);
    } catch {
      if (!cancelled) done('No hay acceso al micrófono');
    }
  })();
  return () => {
    cancelled = true;
    clearTimeout(timer);
    if (activeRec && activeRec.state === 'recording') activeRec.stop();
    activeStream?.getTracks().forEach(t => t.stop());
  };
}

Object.assign(nav, { home, map, menu });
home();

import { SPECIES, dino, wear, ACCESSORIES, BASE_ACC } from './dino';
import { say, tune, chomp, roar } from './audio';
import { rnd, shuffle } from './questions';
import { save } from './store';
import { arena, type Item } from './arena';
import { app, state, nav, screen, el, tap, owned, later, world, bubbles, heroHtml, extraAcc, accOwned } from './core';

// Premio al terminar una ronda: primero nacen animales; después, complementos
export function reward(stars: number, again: () => void, back: () => void) {
  const before = owned();
  state.p.stickers++;
  const fresh = owned() > before;
  // Segunda colección: cuando ya están todos los animales, el premio es un complemento
  const prizeAcc = !fresh && accOwned() < extraAcc() ? BASE_ACC + accOwned() : -1;
  if (prizeAcc >= 0) state.p.gear++;
  save(state.p);
  if (prizeAcc >= 0) {
    screen('win', `
      <p class="stars">${'⭐'.repeat(stars)}</p>
      <div class="egg-prize">${wear(state.p.hero, [ACCESSORIES[prizeAcc][0]])}</div>
      <h2>${ACCESSORIES[prizeAcc][0]} ¡Nuevo complemento!</h2>
      <button class="big next" aria-label="Seguir">▶</button>`);
    tune([523, 659, 784, 1047, 784, 1047]);
    say(`¡Un complemento nuevo! Ponlo a tu dino en Mi dino.`);
    let gone = false;
    tap('.next', () => { if (gone) return; gone = true; feast(again, back); });
    return;
  }
  const prize = fresh ? owned() - 1 : rnd(0, owned() - 1);
  const name = SPECIES[prize].name;
  screen('win', `
    <p class="stars">${'⭐'.repeat(stars)}</p>
    <div class="egg-prize">${dino(prize)}</div>
    <h2>${name}</h2>
    <button class="big next" aria-label="Seguir">▶</button>`);
  tune([523, 659, 784, 1047, 784, 1047]);
  roar(prize);
  say(fresh ? `¡Lo has conseguido! Ha nacido un ${name}.` : `¡Lo has conseguido! ${name} te saluda.`);
  let gone = false;
  tap('.next', () => { if (gone) return; gone = true; feast(again, back); });
}

// Merienda libre, contando de 1 en 1, de 2 en 2, de 5 en 5...
export function feast(again: () => void, back: () => void) {
  const step = [1, 2, 5, 10, 100][rnd(0, 4)];
  const sp = SPECIES[state.p.hero];
  const food = world() === 'sea' ? '🐟' : sp.meat ? '🍖' : '🌿';
  const cells = shuffle(Array.from({ length: 20 }, (_, i) => i)).slice(0, 10);
  screen('feast', `
    <header><button class="round back" aria-label="Salir">⬅️</button><b class="count">0</b>
      <button class="round again" aria-label="Repetir">🔁</button></header>
    <div class="arena ${world()}">${bubbles}
      ${cells.map(c => `<button class="food" aria-label="comida" style="left:${(c % 4) * 25 + 4}%;top:${Math.floor(c / 4) * 15 + 3}%">${food}</button>`).join('')}
      ${heroHtml()}</div>`);
  say(`¡A merendar! Contamos de ${step} en ${step}.`);
  tap('.back', back);
  tap('.again', again);
  let total = 0, eaten = 0;
  const items: Item[] = [...app.querySelectorAll<HTMLElement>('.food')].map(f => ({
    el: f, x: 0, y: 0, eat: () => {
      f.classList.add('off', 'eaten');
      total += step; eaten++;
      el('.count').textContent = String(total);
      chomp(); say(String(total));
      if (eaten === 10) { tune([523, 659, 784, 1047]); later(back, 2500); }
    },
  }));
  state.stop = arena(el('.arena'), el('.hero-move'), items);
}
void nav;

// Escenario en el que el niño guía a su animal con el dedo (o con las flechas)
export interface Item { el: HTMLElement; eat: () => void; x: number; y: number }

export function arena(box: HTMLElement, hero: HTMLElement, items: Item[]) {
  let x = box.clientWidth / 2, y = box.clientHeight - 55;
  let tx = x, ty = y, active: Item | null = null, dwell = 0, last = performance.now(), frame = 0, flip = 1;

  const point = (e: PointerEvent) => {
    const r = box.getBoundingClientRect();
    tx = e.clientX - r.left; ty = e.clientY - r.top;
  };
  box.onpointerdown = e => { box.setPointerCapture(e.pointerId); point(e); };
  box.onpointermove = e => { if (e.buttons || e.pointerType === 'touch') point(e); };
  box.onkeydown = e => {
    const item = items.find(i => i.el === e.target);
    if (item && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); tx = item.x; ty = item.y; }
  };

  const place = (i: Item) => {
    i.x = i.el.offsetLeft + i.el.offsetWidth / 2;
    i.y = i.el.offsetTop + i.el.offsetHeight / 2;
  };

  const loop = (now: number) => {
    if (!box.isConnected) return; // se cambió de pantalla
    const dt = Math.min(now - last, 40); last = now;
    const dx = tx - x, dy = ty - y, d = Math.hypot(dx, dy);
    if (d > 2) {
      const step = Math.min(d, dt * 0.38);
      x += (dx / d) * step; y += (dy / d) * step;
      if (Math.abs(dx) > 4) flip = dx > 0 ? 1 : -1;
    }
    hero.style.transform = `translate(${x - hero.offsetWidth / 2}px, ${y - hero.offsetHeight / 2}px) scaleX(${flip})`;
    hero.classList.toggle('moving', d > 2);
    // Solo se come lo que el niño ha señalado, no lo que cruza de camino
    const hit = items.find(i => {
      if (!i.el.isConnected || i.el.classList.contains('off')) return false;
      place(i);
      const r = i.el.offsetWidth / 2;
      return Math.hypot(i.x - x, i.y - y) < r + 20 && Math.hypot(i.x - tx, i.y - ty) < r + 14;
    }) ?? null;
    dwell = hit && hit === active ? dwell + dt : 0;
    active = hit;
    if (hit && dwell > 180) { dwell = 0; active = null; tx = x; ty = y; hit.eat(); }
    frame = requestAnimationFrame(loop);
  };
  frame = requestAnimationFrame(loop);
  return () => cancelAnimationFrame(frame);
}

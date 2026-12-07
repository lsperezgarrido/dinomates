// Escenario en el que el niño guía a su animal con el dedo (o con las flechas)
export interface Item { el: HTMLElement; eat: () => void; x: number; y: number }

export function arena(box: HTMLElement, hero: HTMLElement, items: Item[]) {
  let x = box.clientWidth / 2, y = Math.max(45, box.clientHeight - 52);
  let tx = x, ty = y, active: Item | null = null, dwell = 0, last = performance.now(), frame = 0, flip = 1;

  const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));
  const ring = (px: number, py: number) => {
    const u = document.createElement('span');
    u.className = 'tap-ring';
    u.style.left = `${px}px`; u.style.top = `${py}px`;
    box.appendChild(u);
    setTimeout(() => u.remove(), 450);
  };
  const point = (e: PointerEvent, pulse = false) => {
    const r = box.getBoundingClientRect();
    tx = clamp(e.clientX - r.left, 20, box.clientWidth - 20);
    ty = clamp(e.clientY - r.top, 20, box.clientHeight - 20);
    if (pulse) ring(tx, ty);
  };
  box.onpointerdown = e => { box.setPointerCapture(e.pointerId); point(e, true); };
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
    const mx = Math.min(48, box.clientWidth / 2 - 4), my = Math.min(40, box.clientHeight / 2 - 4);
    x = clamp(x, mx, box.clientWidth - mx);
    y = clamp(y, my, box.clientHeight - my);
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

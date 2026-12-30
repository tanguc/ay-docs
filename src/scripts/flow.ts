// plays the figures. they run by themselves while they are on screen
import { empty, finished, plan, view, type Plan, type Step, type View } from '../lib/timeline';

const SPEEDS = [0.5, 1, 1.5, 2, 3];
const NS = 'http://www.w3.org/2000/svg';
const keep = (k: string, v?: string) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch {} return null; };
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
// speed and movement belong to the reader, so all figures share them
const shared = { rate: Number(keep('ay-speed')) || 1, move: !calm || new URLSearchParams(location.search).get('motion') === 'full' || keep('ay-motion') === 'full' };
const all = new Set<Flow>();
const change = (set: Partial<typeof shared>) => { Object.assign(shared, set); for (const f of all) f.follow(); };

type Wire = { a: HTMLElement; b: HTMLElement; paths: SVGPathElement[]; length: number };

class Flow extends HTMLElement {
  steps: Step[] = []; plans: Plan[] = []; starts: View[] = [];
  boxes = new Map<string, HTMLElement>(); wires = new Map<string, Wire>();
  now = 0; time = 0; last = 0; raf = 0; seen = false; paused = false; hold = false;

  connectedCallback() {
    if (this.steps.length) return;
    const { start, steps, wires } = JSON.parse(this.dataset.story!);
    this.steps = steps;
    this.plans = steps.map((s: Step, i: number) => plan(s, wires, i === steps.length - 1));
    let v: View = empty(start.looks, start.lines);
    for (const p of this.plans) { this.starts.push(v); v = finished(v, p); }
    for (const e of this.querySelectorAll<HTMLElement>('[data-id]')) this.boxes.set(e.dataset.id!, e);
    const svg = this.querySelector('.flow-wires')!;
    for (const w of wires as string[]) {
      const [a, b] = w.split('>'), g = document.createElementNS(NS, 'g');
      const paths = ['base', 'lit', 'glow', 'core'].map(c => { const e = document.createElementNS(NS, 'path'); e.setAttribute('class', c); return e; });
      g.append(...paths); svg.append(g);
      this.wires.set(w, { a: this.boxes.get(a)!, b: this.boxes.get(b)!, paths, length: 0 });
    }
    this.buttons();
    this.querySelector<HTMLElement>('.flow-player')!.hidden = false;
    let width = 0;
    new ResizeObserver(([e]) => { if (e.contentRect.width !== width) { width = e.contentRect.width; this.fit(); } }).observe(this);
    document.fonts?.ready.then(() => this.fit());
    new IntersectionObserver(l => { this.seen = l.at(-1)!.isIntersecting; this.wake(); }, { threshold: 0.3 }).observe(this.querySelector('.flow-stage')!);
    document.addEventListener('visibilitychange', () => this.wake());
    all.add(this);
    this.follow();
  }
  buttons() {
    const [play, move] = [this.querySelector<HTMLElement>('.flow-play')!, this.querySelector<HTMLElement>('.flow-move')!];
    play.onclick = () => { this.hold = false; this.pause(!this.paused); };
    move.onclick = () => { keep('ay-motion', 'full'); this.go(0); change({ move: true }); };
    this.querySelectorAll<HTMLElement>('.flow-rail button').forEach((b, i) => { b.onclick = () => { this.hold = shared.move; this.go(i); this.pause(false); }; });
    this.querySelectorAll<HTMLElement>('.flow-speed button').forEach((b, i) => {
      b.onclick = () => { const next = SPEEDS[SPEEDS.indexOf(shared.rate) + (i ? 1 : -1)]; if (next) { keep('ay-speed', String(next)); change({ rate: next }); } };
    });
  }
  follow() {
    this.classList.toggle('calm', !shared.move);
    this.querySelector('.flow-speed output')!.textContent = `×${shared.rate}`;
    if (!shared.move) this.now = this.steps.length - 1;
    this.paint(); this.wake();
  }
  go(i: number) { this.now = i; this.time = 0; this.paint(); }
  pause(on: boolean) {
    this.paused = on;
    const b = this.querySelector('.flow-play')!;
    b.classList.toggle('paused', on); b.setAttribute('aria-label', on ? 'Play' : 'Pause');
    this.wake();
  }
  get live() { return shared.move && this.seen && !this.paused && !document.hidden; }
  wake() { if (this.live && !this.raf) { this.last = performance.now(); this.raf = requestAnimationFrame(t => this.frame(t)); } }
  frame(t: number) {
    this.raf = 0;
    if (!this.live) return;
    this.time += Math.min(Math.max(t - this.last, 0), 60) * shared.rate; this.last = t;
    const p = this.plans[this.now];
    // a step the reader chose stays when it is finished
    if (this.hold && this.time > p.busy + 500) { this.hold = false; this.time = p.length - 1; this.paint(); this.pause(true); return; }
    if (this.time >= p.length) { this.now = (this.now + 1) % this.steps.length; this.time = 0; }
    this.paint();
    this.raf = requestAnimationFrame(n => this.frame(n));
  }
  paint() {
    const p = this.plans[this.now];
    this.show(shared.move ? view(this.starts[this.now], p, this.time) : finished(this.starts[this.now], p));
    this.querySelectorAll('.flow-says p').forEach((e, i) => e.classList.toggle('now', i === this.now));
    this.querySelectorAll<HTMLElement>('.flow-rail button').forEach((b, i) => {
      b.toggleAttribute('aria-current', i === this.now);
      b.querySelector('i')!.style.transform = `scaleX(${i < this.now ? 1 : i > this.now ? 0 : shared.move ? Math.min(1, this.time / p.length) : 1})`;
    });
  }
  show(v: View) {
    const text = (e: Element | null, s = '') => { if (e && e.textContent !== s) e.textContent = s; };
    for (const [id, e] of this.boxes) {
      const l = v.looks[id] ?? {};
      if ((e.dataset.tone ?? '') !== (l.tone ?? '')) e.dataset.tone = l.tone ?? '';
      e.style.setProperty('--hit', String(v.hits[id] ?? 0));
      const box = e.querySelector('.flow-lines');
      if (box) {
        const lines = v.lines[id] ?? [];
        while (box.children.length > lines.length) box.lastElementChild!.remove();
        lines.forEach((s, i) => {
          const q = box.children[i] ?? box.appendChild(document.createElement('p')), c = /^[$❯] /.test(s) ? 'cmd' : /^✓/.test(s) ? 'ok' : /^! /.test(s) ? 'bad' : '';
          text(q, c === 'bad' || c === 'cmd' ? s.slice(2) : s); if (q.className !== c) q.className = c; q.toggleAttribute('data-ask', s.startsWith('❯'));
        });
      } else {
        text(e.querySelector('b'), l.name); text(e.querySelector('small'), l.note);
        const bar = e.querySelector<HTMLElement>('.flow-left i');
        if (bar) { bar.style.width = `${l.left}%`; bar.className = (l.left ?? 0) < 8 ? 'low' : (l.left ?? 0) < 25 ? 'mid' : ''; }
      }
    }
    for (const [id, w] of this.wires) {
      const [, lit, glow, core] = w.paths, light = v.lights.find(l => l.wire === id);
      lit.setAttribute('class', `lit ${v.wires[id] ?? ''}`);
      for (const [e, size] of [[glow, 46], [core, 16]] as const) {
        e.style.visibility = light ? 'visible' : 'hidden';
        if (!light) continue;
        const l = Math.min(size, w.length * 0.5);
        e.classList.toggle('warn', light.bad);
        e.style.strokeDasharray = `${l} ${2 * w.length + 100}`;
        e.style.strokeDashoffset = String(l - light.k * w.length);
      }
    }
  }
  // every box gets the height of its fullest moment, so nothing jumps while it plays
  fit() {
    for (const e of this.boxes.values()) e.style.minHeight = '';
    const most = new Map<HTMLElement, number>();
    this.starts.forEach((s, i) => { for (const v of [s, finished(s, this.plans[i])]) { this.show(v); for (const e of this.boxes.values()) most.set(e, Math.max(most.get(e) ?? 0, e.offsetHeight)); } });
    for (const [e, h] of most) e.style.minHeight = `${h}px`;
    const o = this.querySelector('.flow-stage')!.getBoundingClientRect();
    for (const w of this.wires.values()) {
      const A = w.a.getBoundingClientRect(), B = w.b.getBoundingClientRect();
      let d: string;
      if (B.left >= A.right - 1) { const x1 = A.right - o.left, x2 = B.left - o.left, m = (x1 + x2) / 2, y1 = A.top + A.height / 2 - o.top, y2 = B.top + B.height / 2 - o.top; d = `M${x1} ${y1}C${m} ${y1} ${m} ${y2} ${x2} ${y2}`; }
      else { const x1 = A.left + A.width / 2 - o.left, x2 = B.left + B.width / 2 - o.left, y1 = A.bottom - o.top, y2 = B.top - o.top, m = (y1 + y2) / 2; d = `M${x1} ${y1}C${x1} ${m} ${x2} ${m} ${x2} ${y2}`; }
      for (const p of w.paths) p.setAttribute('d', d);
      w.length = w.paths[0].getTotalLength();
    }
    this.paint();
  }
}
if (!customElements.get('ay-flow')) customElements.define('ay-flow', Flow);

// a figure is a list of steps, a step is a list of actions that follow each other.
// everything on screen comes from (step, time), so pausing, jumping and speed need no special care
export type Tone = 'on' | 'warn' | 'off' | '';
export type Look = { tone?: Tone; name?: string; note?: string; left?: number };
export type Action =
  | { set: Record<string, Look> } // change boxes at once
  | { type: [id: string, line: string] } // a line in a terminal. "$ " and "❯ " are typed letter by letter
  | { clear: string } // empty a terminal
  | { go: string | string[] } // 'app>gateway>work': a light along the cables. '!' in front: it is refused
  | { wait: number };
export type Step = { say: string; do?: Action[] };

export type Hop = { wire: string; back: boolean; bad: boolean; to: string; from: number; until: number };
type Timed = { at: number; until: number; act: Action; hops: Hop[] };
export type Plan = { items: Timed[]; busy: number; length: number };
export type View = { looks: Record<string, Look>; lines: Record<string, string[]>; wires: Record<string, 'on' | 'warn'>; lights: { wire: string; k: number; bad: boolean }[]; hits: Record<string, number> };

const HOP = 460, LETTER = 24, SETTLE = 420, HIT = 500;
const typed = (line: string) => /^[$❯] /.test(line);

export function hopsOf(path: string, at: number, wires: string[]): Hop[] {
  const bad = path.startsWith('!'), ids = path.replace(/^!/, '').split('>');
  return ids.slice(1).map((to, i) => {
    const there = `${ids[i]}>${to}`, home = `${to}>${ids[i]}`, back = !wires.includes(there);
    if (back && !wires.includes(home)) throw new Error(`no cable ${there}`);
    return { wire: back ? home : there, back, bad, to, from: at + i * HOP, until: at + (i + 1) * HOP };
  });
}

export function plan(step: Step, wires: string[], last = false): Plan {
  let at = 350;
  const items = (step.do ?? []).map(act => {
    const start = at;
    let hops: Hop[] = [];
    if ('go' in act) { hops = [act.go].flat().flatMap(path => hopsOf(path, start, wires)); at = Math.max(...hops.map(h => h.until)) + 120; }
    else if ('type' in act) at += typed(act.type[1]) ? (act.type[1].length - 2) * LETTER + 260 : 260;
    else if ('wait' in act) at += act.wait;
    else if ('set' in act) at += SETTLE;
    return { at: start, until: at, act, hops };
  });
  // long enough to read the sentence, at least a moment on the finished picture
  const read = 900 + step.say.length * 48;
  return { items, busy: at, length: Math.max(at + 1500, read) + (last ? 1100 : 0) };
}

export const copy = (v: View): View => structuredClone(v);
export const empty = (looks: Record<string, Look> = {}, lines: Record<string, string[]> = {}): View => ({ looks: structuredClone(looks), lines: structuredClone(lines), wires: {}, lights: [], hits: {} });

// what is on screen at time t of a step that began with `start`
export function view(start: View, p: Plan, t: number): View {
  const v = copy(start);
  v.wires = {}; v.lights = []; v.hits = {};
  for (const { at, until, act, hops } of p.items) {
    if (t < at) break;
    if ('set' in act) for (const id in act.set) v.looks[id] = { ...v.looks[id], ...act.set[id] };
    else if ('clear' in act) v.lines[act.clear] = [];
    else if ('type' in act) {
      const [id, line] = act.type, n = typed(line) && t < until ? 2 + Math.floor((t - at) / LETTER) : line.length;
      (v.lines[id] ??= []).push(line.slice(0, n));
    }
    for (const h of hops) {
      if (t >= h.until) { v.wires[h.wire] = h.bad ? 'warn' : 'on'; const k = (t - h.until) / HIT; if (k < 1) v.hits[h.to] = 1 - k; }
      else if (t >= h.from) v.lights.push({ wire: h.wire, k: h.back ? 1 - (t - h.from) / HOP : (t - h.from) / HOP, bad: h.bad });
    }
  }
  return v;
}
// the finished picture of a step
export const finished = (start: View, p: Plan): View => ({ ...view(start, p, Number.MAX_SAFE_INTEGER), hits: {} });

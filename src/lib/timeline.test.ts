import { expect, test } from 'bun:test';
import { empty, finished, plan, view, type Step } from './timeline';

const wires = ['app>gate', 'gate>work'];
const step: Step = { say: 'x', do: [{ type: ['app', '$ ay'] }, { go: 'app>gate>work' }, { set: { work: { tone: 'warn', left: 0 } } }, { go: '!work>gate' }] };
const p = plan(step, wires);

test('nothing has happened at the start', () => {
  const v = view(empty({ work: { left: 80 } }), p, 0);
  expect(v.looks.work).toEqual({ left: 80 });
  expect(v.lights).toEqual([]);
});
test('a typed line grows', () => {
  expect(view(empty(), p, p.items[0].at + 30).lines.app).toEqual(['$ a']);
  expect(view(empty(), p, p.items[1].at).lines.app).toEqual(['$ ay']);
});
test('one light at a time runs along the path, and the cable stays lit behind it', () => {
  const v = view(empty(), p, p.items[1].hops[1].from + 230);
  expect(v.wires).toEqual({ 'app>gate': 'on' });
  expect(v.lights).toEqual([{ wire: 'gate>work', k: 0.5, bad: false }]);
});
test('a way back uses the same cable in the other direction', () => {
  const v = view(empty(), p, p.items[3].hops[0].from + 115);
  expect(v.lights).toEqual([{ wire: 'gate>work', k: 0.75, bad: true }]);
});
test('the end keeps what was there and does not touch the start', () => {
  const start = empty({ work: { left: 80, note: 'first' } });
  expect(finished(start, p).looks.work).toEqual({ left: 0, note: 'first', tone: 'warn' });
  expect(start.looks.work).toEqual({ left: 80, note: 'first' });
});
test('a cable that is not there is an error', () => {
  expect(() => plan({ say: '', do: [{ go: 'app>work' }] }, wires)).toThrow('no cable app>work');
});
test('a long sentence gets time to be read', () => {
  expect(plan({ say: 'a'.repeat(120) }, wires).length).toBeGreaterThan(6000);
});

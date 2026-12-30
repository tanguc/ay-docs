import { expect, test } from 'bun:test';
import { plain } from './plain';

const p = (s: string) => plain(s, 'https://x.example');

test('imports go, a figure becomes its sentences', () => {
  expect(p(`import A from 'a';\n\n<Flow\n  title="Two"\n  steps={[\n    { say: 'It\\'s **full**.', do: [] },\n    { say: 'Next.' },\n  ]}\n/>`)).toBe("Figure: Two\n- It's **full**.\n- Next.\n");
});
test('code stays as it is, also when it looks like a tag', () => {
  const code = '```sh\necho "<Office to=1>" <<EOF\n```';
  expect(p(code)).toBe(code + '\n');
  expect(p('Type `<Steps>` here')).toBe('Type `<Steps>` here\n');
});
test('links lead to the plain pages, and into the back office', () => {
  expect(p('[Keys](/docs/keys/#limit) and <Office to="/keys?new">New key</Office>')).toBe('[Keys](https://x.example/docs/keys.md#limit) and [New key](http://localhost:8317/admin/keys?new)\n');
});
test('tabs keep their names, the ask is not repeated to the agent, its own part is there', () => {
  const page = '<AskOrDo page="keys" asks={[\n  "Make it > fast",\n]}>\n\n<Tabs syncKey="k">\n<TabItem label="Terminal">\nType it.\n</TabItem>\n</Tabs>\n\n</AskOrDo>\n\n<ForAgent>\nUse `consumer_create`.\n</ForAgent>';
  expect(p(page)).toBe('**Terminal:**\nType it.\n\n**You, the agent:**\n\nUse `consumer_create`.\n');
});
test('a note stays a note', () => {
  expect(p('<Aside type="caution">\nMind this.\n</Aside>')).toBe('> **Caution:** Mind this.\n');
});
test('pictures and html in a table become text', () => {
  expect(p('![The list](../../a.webp)\n\n<a href="/docs/mcp/"><code style="x">ay</code></a>')).toBe('Picture: The list\n\n[ay](https://x.example/docs/mcp.md)\n');
});

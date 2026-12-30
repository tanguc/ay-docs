// fails the build on dead links inside the docs and on words the site must not carry
import { Glob } from 'bun';
import { existsSync, readFileSync } from 'node:fs';

const root = 'dist';
const problems: string[] = [];
// one word or pattern a line; the second file is private and not in git
const read = (file: string) => (existsSync(file) ? readFileSync(file, 'utf8').split('\n').filter(Boolean) : []);
const banned = new RegExp([...read('scripts/words.txt'), ...read('scripts/words.private.txt')].join('|'), 'i');
const pages = [...new Glob('**/*.html').scanSync(root)];
const html = new Map<string, string>();
for (const page of pages) html.set(page, await Bun.file(`${root}/${page}`).text());

for (const [page, text] of html) {
  const words = text.replace(/<(script|style)[\s\S]*?<\/\1>/g, '').replace(/<[^>]+>/g, ' ');
  const hit = words.match(banned);
  if (hit) problems.push(`${page}: "${hit[0]}"`);
  for (const [, link] of text.matchAll(/(?:href|src)="(\/docs\/[^"]*)"/g)) {
    const [path, anchor] = link.split('#');
    const file = path.slice('/docs/'.length).split('?')[0];
    const target = file === '' || file.endsWith('/') ? `${file}index.html` : file;
    if (!existsSync(`${root}/${target}`)) problems.push(`${page}: dead link ${link}`);
    else if (anchor && html.has(target) && !html.get(target)!.includes(`id="${anchor}"`)) problems.push(`${page}: no heading ${link}`);
  }
}
for (const one of new Set(problems)) console.error(one);
console.log(`${pages.length} pages, ${new Set(problems).size} problems`);
process.exit(problems.length ? 1 : 0);

// fails the build on dead links inside the docs and on words the site must not carry
import { Glob } from 'bun';
import { existsSync, readFileSync } from 'node:fs';

const root = 'dist';
const problems: string[] = [];
// one word or pattern a line; the second file is private and not in git
const read = (file: string) => (existsSync(file) ? readFileSync(file, 'utf8').split('\n').filter(Boolean) : []);
const banned = new RegExp([...read('scripts/words.txt'), ...read('scripts/words.private.txt')].join('|'), 'i');
const pages = [...new Glob('**/*.html').scanSync(root)];
if (!pages.length) problems.push('no pages in dist');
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
// people skim: the text outside figures, tables and code stays short
const most = 350;
for (const [page, text] of html) {
  const from = text.indexOf('class="sl-markdown-content"'), body = from < 0 ? '' : text.slice(text.indexOf('>', from) + 1, text.indexOf('</main>'));
  const prose = body.replace(/<div class="ask not-content"[\s\S]*?<\/div>/g, ' ').replace(/<span class="sr-only"[\s\S]*?<\/span>/g, ' ').replace(/<(script|style|ay-flow|figure|table|pre|svg|footer|ol class="sr-only")[\s\S]*?<\/\1>/g, ' ').replace(/<[^>]+>/g, ' ').split(/\s+/).filter(w => /[a-z0-9]/i.test(w)).length;
  if (prose > most) problems.push(`${page}: ${prose} words of text, at most ${most}`);
}
// a page with code windows needs their style
for (const [page, text] of html) if (text.includes('class="expressive-code"') && !/<link rel="stylesheet" href="[^"]*\/ec\./.test(text)) problems.push(`${page}: code windows without style`);
// the plain pages for agents
for (const page of new Glob('*.md').scanSync(root)) {
  const text = await Bun.file(`${root}/${page}`).text(), hit = text.match(banned), code = text.replace(/```[\s\S]*?```|`[^`\n]*`/g, '');
  if (hit) problems.push(`${page}: "${hit[0]}"`);
  const left = code.match(/<\/?[A-Z][A-Za-z]+/);
  if (left) problems.push(`${page}: ${left[0]} is still in it`);
  for (const [, name] of text.matchAll(/sergentanguc\.com\/docs\/([a-z-]+)\.md/g)) if (!existsSync(`${root}/${name}.md`)) problems.push(`${page}: dead link ${name}.md`);
}
for (const one of new Set(problems)) console.error(one);
console.log(`${pages.length} pages, ${new Set(problems).size} problems`);
process.exit(problems.length ? 1 : 0);

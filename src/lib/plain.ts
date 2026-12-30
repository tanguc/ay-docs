// the page as markdown for a coding agent: the same steps, without the parts made for eyes.
// a page's own words for agents stand in <ForAgent>, which the website does not show

const OFFICE = 'http://localhost:8317/admin';

const attr = (tag: string, name: string) => tag.match(new RegExp(`${name}="([^"]*)"`))?.[1] ?? '';

function figure(tag: string): string {
  const says = [...tag.matchAll(/say: '((?:[^'\\]|\\.)*)'/g)].map(m => m[1].replace(/\\'/g, "'"));
  return `Figure: ${attr(tag, 'title')}\n${says.map(s => `- ${s}`).join('\n')}`;
}
// takes the indent of the first line off every line, so that steps inside tabs stay readable
const flat = (s: string) => { const pad = s.match(/^[ \t]*(?=\S)/m)?.[0] ?? ''; return pad ? s.replace(new RegExp(`^${pad}`, 'gm'), '') : s; };

export function plain(body: string, site: string): string {
  // code is copied as it is: what looks like a tag there is not one
  const kept: string[] = [];
  let s = body.replace(/^([ \t]*)(`{3,})[^\n]*\n[\s\S]*?\n[ \t]*\2[ \t]*$|`[^`\n]+`/gm, m => `\u0000${kept.push(m) - 1}\u0000`);
  s = s.replace(/^import .*$/gm, '')
    .replace(/<Flow\b[\s\S]*?\n[ \t]*\/>/g, figure)
    .replace(/<figure\b[\s\S]*?<\/figure>/g, '')
    .replace(/<MacMemory\b[\s\S]*?\/>/g, '')
    .replace(/<Fragment slot="quick">[\s\S]*?<\/Fragment>/g, '')
    .replace(/<AskOrDo\b[\s\S]*?\]\}[^>]*>|<\/AskOrDo>/g, '')
    .replace(/<Image\b[^>]*alt="([^"]*)"[^>]*\/>/g, 'Picture: $1')
    .replace(/<Office\b([^>]*)>([\s\S]*?)<\/Office>/g, (_, a, text) => `[${text}](${OFFICE}${attr(a, 'to').replace(/^\/$/, '')})`)
    .replace(/<\/?Steps>|<\/?Tabs\b[^>]*>|<\/TabItem>|<\/?CardGrid[^>]*>/g, '')
    .replace(/^[ \t]*<TabItem\b([^>]*)>/gm, (m, a) => `${m.match(/^[ \t]*/)![0]}**${attr(a, 'label')}:**`)
    .replace(/<(?:Link)?Card\b([^>]*?)\/>/g, (_, a) => `- [${attr(a, 'title')}](${attr(a, 'href')}): ${attr(a, 'description')}`)
    .replace(/<Card\b([^>]*)>([\s\S]*?)<\/Card>/g, (_, a, text) => `**${attr(a, 'title')}**\n${flat(text.trim())}`)
    .replace(/<Aside\b([^>]*)>([\s\S]*?)<\/Aside>/g, (_, a, text) => `> **${attr(a, 'title') || (attr(a, 'type') === 'caution' ? 'Caution' : 'Note')}:** ${text.trim().replace(/\n/g, '\n> ')}`)
    .replace(/<ForAgent>\s*/g, '**You, the agent:**\n\n').replace(/<\/ForAgent>/g, '')
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, 'Picture: $1')
    .replace(/<(a|LinkButton)\b([^>]*)>([\s\S]*?)<\/\1>/g, (_, __, a, text) => `[${text.replace(/<\/?[a-z][^>]*>/g, '')}](${attr(a, 'href')})`)
    .replace(/<code\b[^>]*>([\s\S]*?)<\/code>/g, '`$1`').replace(/<br\s*\/?>/g, ' ')
    .replace(/\]\(\/docs\/([a-z-]+)\/(#[^)]*)?\)/g, (_, page, at = '') => `](${site}/docs/${page}.md${at})`)
    .replace(/\]\(\/docs\/(#[^)]*)?\)/g, `](${site}/docs/index.md)`)
    .replace(/\u0000(\d+)\u0000/g, (_, i) => kept[Number(i)]);
  return s.replace(/[ \t]+$/gm, '').replace(/\n{3,}/g, '\n\n').trim() + '\n';
}

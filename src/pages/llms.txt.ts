// a list of all pages for agents, https://llmstxt.org
import { getCollection } from 'astro:content';
import type { APIContext } from 'astro';
import { groups } from '../lib/pages';

export async function GET({ site }: APIContext) {
  const docs = new Map((await getCollection('docs')).map(d => [d.id || 'index', d.data]));
  const list = groups.map(g => `## ${g.label}\n\n${g.items.map(id => `- [${docs.get(id)!.title}](${new URL(`/docs/${id}.md`, site)}): ${docs.get(id)!.description}`).join('\n')}`).join('\n\n');
  return new Response(`# AyStack\n\n> Programs for the Mac that let Claude Code and other apps use several AI accounts through one gateway.\n\nTo install it for somebody, follow ${new URL('/docs/agent.md', site)}.\n\n${list}\n`, { headers: { 'content-type': 'text/plain; charset=utf-8' } });
}

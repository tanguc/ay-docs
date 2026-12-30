// every page again as plain markdown at /docs/<page>.md, for the agent of the reader
import { getCollection } from 'astro:content';
import type { APIContext } from 'astro';
import { plain } from '../lib/plain';
import intro from './_agent-intro.md?raw';

export async function getStaticPaths() {
  return (await getCollection('docs')).map(entry => ({ params: { page: entry.id === '' ? 'index' : entry.id }, props: { entry } }));
}
export function GET({ props, site }: APIContext) {
  const { data, body } = props.entry, base = site!.href.replace(/\/$/, '');
  return new Response(`# ${data.title}\n\n${data.description}\n\n${intro.trim()}\n\n${plain(body ?? '', base)}`, { headers: { 'content-type': 'text/markdown; charset=utf-8' } });
}

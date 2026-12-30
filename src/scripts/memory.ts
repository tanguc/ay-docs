import { suggest, words } from '../lib/memory';
type Row = { gb: string; model?: string; context?: string; size?: string; left?: string; no?: string };

class Memory extends HTMLElement {
  connectedCallback() {
    const rows: Row[] = JSON.parse(this.dataset.rows!), first = rows.find(r => r.gb === this.dataset.first)!;
    const root = this.closest('.sl-markdown-content')!;
    // every place with the model or context of the first choice, code and copy buttons too
    const spots: { put(s: string): void; text: string }[] = [];
    const has = (s: string) => s.includes(first.model!) || /\{context\}/.test(s) || s.includes(first.context!);
    const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    for (let n = walk.nextNode(); n; n = walk.nextNode()) if (!this.contains(n) && !n.parentElement!.closest('table, script') && has(n.data)) { const t = n as Text; spots.push({ text: t.data, put: s => { t.data = s; } }); }
    for (const b of root.querySelectorAll<HTMLElement>('button[data-code], button[data-ask]')) for (const k of ['code', 'ask'] as const) if (b.dataset[k] && has(b.dataset[k]!)) spots.push({ text: b.dataset[k]!, put: s => { b.dataset[k] = s; } });
    const say = this.querySelector('.mem-say')!, from = this.querySelector('.mem-from')!;
    const pick = (gb: string, keep = false) => {
      const r = rows.find(x => x.gb === gb)!, use = r.model ? r : first;
      for (const b of this.querySelectorAll<HTMLElement>('[data-gb]')) b.setAttribute('aria-pressed', String(b.dataset.gb === gb));
      say.innerHTML = r.model ? `<b>${r.model}</b><span>${r.size} download, ${r.context} tokens at once${r.left ? `, about ${r.left} left for other apps` : ''}</span>${r.no ? `<span>${r.no}</span>` : ''}` : `<b>Not worth it</b><span>${r.no ?? ''}</span>`;
      for (const s of spots) s.put(s.text.replaceAll(first.model!, use.model!).replaceAll(first.context!, use.context!));
      if (keep) try { localStorage.setItem('ay-mac-gb', gb); } catch {}
    };
    this.querySelectorAll<HTMLElement>('[data-gb]').forEach(b => b.addEventListener('click', () => pick(b.dataset.gb!, true)));
    let saved: string | null = null;
    try { saved = localStorage.getItem('ay-mac-gb'); } catch {}
    const told = (navigator as { deviceMemory?: number }).deviceMemory, guess = suggest(told, rows.map(r => Number(r.gb)));
    if (!saved && guess) from.textContent = words(told!);
    pick(saved && rows.some(r => r.gb === saved) ? saved : guess ? String(guess) : first.gb);
  }
}
if (!customElements.get('ay-memory')) customElements.define('ay-memory', Memory);

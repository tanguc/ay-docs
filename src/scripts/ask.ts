// the copy buttons, and links to a heading that is in the tab "By hand"
for (const b of document.querySelectorAll<HTMLButtonElement>('button[data-ask]')) {
  b.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(b.dataset.ask!); b.textContent = 'Copied'; } catch { getSelection()?.selectAllChildren(b.parentElement!.querySelector('p')!); b.textContent = 'Press Cmd-C'; }
    setTimeout(() => { b.textContent = 'Copy prompt'; }, 2000);
  });
}
// a tab that a link opens is for this page only. the reader's own choice, kept for all pages, stays
function open(tab: HTMLElement | null) {
  const mine = Object.entries(localStorage).filter(([k]) => k.startsWith('starlight-synced-tabs__'));
  tab?.click();
  for (const k of Object.keys(localStorage)) if (k.startsWith('starlight-synced-tabs__')) localStorage.removeItem(k);
  for (const [k, v] of mine) localStorage.setItem(k, v);
}
// "On this page" shows only the headings that can be seen
function contents() {
  for (const a of document.querySelectorAll<HTMLAnchorElement>(':is(starlight-toc, mobile-starlight-toc) a[href^="#"]')) {
    const to = document.getElementById(decodeURIComponent(a.hash.slice(1)));
    a.closest('li')!.hidden = !!to?.closest('[role="tabpanel"][hidden]');
  }
}
function reveal() {
  const to = location.hash.length > 1 ? document.getElementById(decodeURIComponent(location.hash.slice(1))) : null;
  let hidden = false;
  for (let p = to?.closest<HTMLElement>('[role="tabpanel"]'); p; p = p.parentElement?.closest<HTMLElement>('[role="tabpanel"]')) {
    if (p.hidden) { hidden = true; open(document.getElementById(p.getAttribute('aria-labelledby')!)); }
  }
  if (hidden) requestAnimationFrame(() => to!.scrollIntoView());
}
addEventListener('hashchange', reveal);
// a second click on the same link changes no hash
document.addEventListener('click', e => { const a = (e.target as Element).closest?.('a[href*="#"]'); if (a && !a.matches('[role="tab"]')) setTimeout(reveal); });
customElements.whenDefined('starlight-tabs').then(() => setTimeout(() => {
  const watch = new MutationObserver(contents);
  for (const p of document.querySelectorAll('[role="tabpanel"]')) watch.observe(p, { attributeFilter: ['hidden'] });
  contents();
  reveal();
}, 60));

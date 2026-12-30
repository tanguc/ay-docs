// the copy buttons, and links to a heading that is in the tab "By hand"
for (const b of document.querySelectorAll<HTMLButtonElement>('button[data-ask]')) {
  b.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(b.dataset.ask!); b.textContent = 'Copied'; } catch { getSelection()?.selectAllChildren(b.parentElement!.querySelector('p')!); b.textContent = 'Press Cmd-C'; }
    setTimeout(() => { b.textContent = 'Copy prompt'; }, 2000);
  });
}
function reveal() {
  const to = location.hash.length > 1 ? document.getElementById(decodeURIComponent(location.hash.slice(1))) : null;
  let hidden = false;
  for (let p = to?.closest<HTMLElement>('[role="tabpanel"]'); p; p = p.parentElement?.closest<HTMLElement>('[role="tabpanel"]')) {
    if (p.hidden) { hidden = true; document.getElementById(p.getAttribute('aria-labelledby')!)?.click(); }
  }
  if (hidden) requestAnimationFrame(() => to!.scrollIntoView());
}
addEventListener('hashchange', reveal);
// a second click on the same link changes no hash
document.addEventListener('click', e => { const a = (e.target as Element).closest?.('a[href*="#"]'); if (a && !a.matches('[role="tab"]')) setTimeout(reveal); });
customElements.whenDefined('starlight-tabs').then(() => setTimeout(reveal, 60));

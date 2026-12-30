# Figures

`Flow.astro` draws boxes and terminals joined by cables and plays them as a short story. It runs by itself while it is on screen, loops, and has a player under it (pause, one track per step, speed). With reduced motion it shows the finished picture and an Animate button; `?motion=full` or that button turns movement on. A wrong id or a missing cable fails the build.

```mdx
<Flow
  title="Work is full, Personal goes on"
  columns={[
    [{ id: 'cc', logo: 'claude', term: 'Claude Code' }],
    [{ id: 'gw', logo: 'key', name: 'Gateway', note: 'one key' }],
    [{ id: 'work', logo: 'anthropic', name: 'Work', note: '12% left', left: 12 }, { id: 'home', logo: 'anthropic', name: 'Personal' }],
  ]}
  wires={['cc>gw', 'gw>work', 'gw>home']}
  steps={[
    { say: 'One command, two accounts. **Work** goes first.', do: [
      { type: ['cc', '❯ Add a test'] },
      { go: 'cc>gw>work' },
      { set: { work: { tone: 'on' } } },
      { go: 'work>gw>cc' },
      { type: ['cc', '✓ 3 tests added'] },
    ] },
  ]}
/>
```

- **columns**: left to right, on a phone top to bottom. 2 to 4 columns, at most 3 boxes in one.
- **box**: `id`, `name`, `note` (small line), `logo`, `left` (a bar, 0 to 100), `tone`, `mono: true` for commands and file names.
- **terminal**: `id`, `term` (its title), `logo`, `lines` it starts with. At most one, in the first or last column. Lines up to about 34 characters.
- **logos**: `claude` (the Claude Code mark), `anthropic`, `openai`, `copilot`, `person`, `key`, `computer`, `server`, `browser`, `app`, `lock`, `chat`, `disk`, `tool`.
- **steps**: 2 to 4. `say` is one or two short sentences, `**bold**` and `` `code` `` work. What a step changed stays for the next one; lit cables go out.
- **actions**, one after the other: `{ go: 'a>b>c' }` a light along the cables, both ways, `!` in front for a refused one, a list for several at once. `{ set: { id: { tone, name, note, left } } }` with tone `on` (orange), `warn` (yellow), `off` (grey) or `''`. `{ type: ['id', 'line'] }`: `$ ` and `❯ ` are typed, `✓ ` is green, `! ` is yellow. `{ clear: 'id' }`. `{ wait: 500 }`.

# ay-docs

The docs at https://ay.sergentanguc.com/docs/, built with [Starlight](https://starlight.astro.build).

```sh
bun install
bun run dev     # http://localhost:4321/docs/
bun run build   # also checks links and words that do not belong on the site
```

Pages are in `src/content/docs`. Long references stay in the repos of [ay](https://github.com/tanguc/ay) and [ay-gateway](https://github.com/tanguc/ay-gateway).

## How a page is built

Every page has the same order, so a reader knows where to look:

1. One or two sentences: what you get
2. The picture, or the table that answers the question at once
3. The frame with "Ask your agent" and "By hand". Everything the reader does is in it, nothing to do stands outside
4. What counts for both ways: tables, limits, messages
5. One next page, as `next` in the first lines of the file

Titles: a task starts with a verb, a list is a noun. Links use the title of the page they go to. The menu is in `src/lib/pages.ts`.

One word for one thing:

| Word | Not |
| --- | --- |
| key | password, client key |
| admin key | master password |
| account, at its limit | full, empty |
| status line | line at the bottom |
| revoke a key, undo a change | take back |
| computer | machine |

The example world: Ada is the reader, Ben is the guest. Ada has the accounts Work and Personal, in commands `claude-work` and `claude-personal`. The example app is `recipe-app`, a second one is `shop-bot`. Another port is 8417, the tunnel to a server is 9000.

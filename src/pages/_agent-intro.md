> **You are the user's coding agent.** This is a page of the AyStack docs, written for people. Do its steps for the user, on this computer.
>
> - Do only what the user asked for. Ask when something is open (which account, which name, how much), in one message. Before something stops working for somebody (a pause, a renewed or deleted key, a restart), ask too.
> - `ay` is in `~/.local/bin`. If it is not there, AyStack is not installed: follow `curl -fsSL https://ay.sergentanguc.com/docs/agent.md` first.
> - Never print a key, a password or a file of `~/.config/ay` with `key` in its name. Sign-ins and passwords are for the user alone.
> - Before you change a config file, copy it next to itself. Afterwards run `~/.local/bin/ay doctor`, and put the copy back when it reports a new problem.
> - A link to `http://localhost:8317/admin` is the back office, a web page you can't click. Use the same actions as tools of the gateway:
>
> ```sh
> gw() { curl -s http://127.0.0.1:8317/mcp -H @<(printf 'Authorization: Bearer %s' "$(cat ~/.config/ay/main.management-key)") -H 'Content-Type: application/json' -H 'Accept: application/json, text/event-stream' -d "$1"; }
> gw '{"jsonrpc":"2.0","id":1,"method":"tools/list"}'    # names and arguments; long, so filter it
> gw '{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"accounts_list","arguments":{}}}'
> ```
>
> A new key is in the answer once. Write it where the user needs it, and don't repeat it in the chat. If no tool fits, give the user the link and say what to click.
> - At the end say in two or three sentences what changed, and which command to type.

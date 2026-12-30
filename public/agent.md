# Install AyStack for the user

You are a coding agent on the user's computer. Follow these steps in order. AyStack starts Claude Code on several AI accounts (Claude, ChatGPT, GitHub Copilot) through a small gateway that runs on this computer.

Rules:

- Use only the commands on this page. No `sudo`, no other install method.
- Never ask for a password, a code or a key, and never print the files in `~/.config/ay`. The user signs in alone, in the browser.
- Ask the questions of step 2 and wait for the answers. Do not choose for the user.
- Do your commands run in a sandbox, as in Codex? Run every command of steps 3 to 5 outside it, and ask the user to approve each one. Inside it the sign-in fails and blames a port that is free.
- When a command fails, show its last lines, say what they mean, and stop. Do not try to repair it in another way.

## 1. Look, change nothing

```sh
uname -s; sw_vers -productVersion; ls ~/.local/bin/ay ~/.local/bin/ay-gateway 2>&1; command -v claude
```

- Not `Darwin`: stop. The installer is for the Mac only. For a gateway on a Linux server, offer to follow `https://ay.sergentanguc.com/docs/remote.md` instead.
- macOS older than 13: stop and say that it needs macOS 13.
- `~/.local/bin/ay` is there: AyStack is installed. Skip to step 4 to add an account, or run `~/.local/bin/ay upgrade --check` when the user wants an update.

## 2. Ask the user

Ask only these questions, all in one message:

1. Which account first: **Claude**, **ChatGPT** or **GitHub Copilot**? For Copilot also: is it on `github.com`, or on a company address such as `acme.ghe.com`?
2. A short name for it? Propose `work`. Small letters, digits and `-`.
3. Only when `claude` was not found in step 1: may the installer add Claude Code too? AyStack needs it.

Don't ask about permission prompts: step 6 tells the user how to change them.

## 3. Install

```sh
curl -fsSL https://ay.sergentanguc.com/download -o /tmp/ay-install.sh && bash /tmp/ay-install.sh --yes --no-login
```

When the user said no to Claude Code, add `--no-claude-code`, and say that `ay` starts only once Claude Code is there.

It installs `ay`, the gateway and `ay-bar`, an app that shows the usage in the menu bar. It takes one to three minutes, so give the command a time limit of 10 minutes. It needs the internet and no password. Exit code 0 means done, 3 means that it refused before it changed anything and says why.

## 4. Sign in

This command waits for the user in the background. Keep it as it is, because some agents end a plain `&` process. Put in the provider (`claude`, `codex` for ChatGPT, or `copilot`) and the name:

```sh
bash -c 'set -m; nohup ~/.local/bin/ay login --provider claude --name work --yes < /dev/null > /tmp/ay-login.txt 2>&1 &'
```

For Copilot on a company address, add `--host acme.ghe.com`.

After a few seconds read `/tmp/ay-login.txt`. Skip what it says about SSH and about pasting a URL. Open the link in it for the user:

```sh
open "$(grep -o 'https://[^ ]*' /tmp/ay-login.txt | head -1)"
```

Show the whole link too, and for Copilot also the code. Say: "Sign in there and tell me when you are done." Then read the file again until it names a command such as `ay-claude-work`, or an error.

A link works for about 5 minutes. If it ran out, start this step again. If the user wants to stop: **do not kill the sign-in**. It ends by itself, but a killed one blocks the next. Say that `ay login` in a new terminal window finishes this later.

## 5. Check

```sh
export PATH="$HOME/.local/bin:$PATH"; ay doctor; ay list
```

Every line of `doctor` should begin with `ok`. For a line with `FAIL`, say what it says.

## 6. Tell the user

- The command to type, from `ay list`, in a **new** terminal window: `ay-claude-work`, or `ay` for the default account.
- Claude Code started by AyStack works without asking for permission. The first time it wants a **Yes, I accept**. If the user would rather be asked, they can tell you at any time: "ask me before you do things". Then run `sed -i '' 's/^skip_permissions: true/skip_permissions: false/' ~/.config/ay/config.yaml`.
- Another account: `ay login`. All commands: `https://ay.sergentanguc.com/docs/commands/`.
- Offer this, and run it only after a yes. It lets Claude Code and Codex look after AyStack by chat:

```sh
~/.local/bin/ay mcp install
```

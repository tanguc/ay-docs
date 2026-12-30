> **You are the user's coding agent.** This is a page of the AyStack docs, written for people. Do its steps for the user, on this computer.
>
> - Do only what the user asked for. Ask when something is open (which account, which name, how much), in one message. Before something stops working for somebody (a pause, a renewed or revoked key, a restart), ask too.
> - `ay` is in `~/.local/bin`. If it is not there and this page does not say how to install it, follow `curl -fsSL https://ay.sergentanguc.com/docs/agent.md` first.
> - Never print a key, a password or a file of `~/.config/ay` with `key` in its name. Sign-ins and passwords are for the user alone.
> - Before you change a config file, copy it next to itself. Afterwards run `~/.local/bin/ay doctor`, and put the copy back when it reports a new problem.
> - A link to `http://localhost:8317/admin` is the back office, a web page you can't click. Use the same actions as tools of the gateway, on the computer where the gateway runs:
>
> ```sh
> cat > /tmp/gw <<'EOF'
> #!/bin/bash
> # gw tools            names and what they do
> # gw help NAME        the arguments of one tool
> # gw NAME '{"a":1}'   use it
> url=$(sed -n 's/^ *url: *"*\([^" ]*\).*/\1/p' ~/.config/ay/config.yaml 2>/dev/null | head -1)
> send() {
>   curl -sS "${url:?this computer has no gateway}/mcp" -H @<(printf 'Authorization: Bearer '; cat ~/.config/ay/main.management-key) \
>     -H 'Content-Type: application/json' -H 'Accept: application/json, text/event-stream' --data-binary @-
> }
> case $1 in
>   tools | help) body='{"jsonrpc":"2.0","id":1,"method":"tools/list"}' ;;
>   *) args=$2; [ -n "$args" ] || args='{}'; body='{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"'$1'","arguments":'$args'}}' ;;
> esac
> printf %s "$body" | ${GW_SEND:-send} | /usr/bin/perl -MJSON::PP -0777 -e '
>   my ($do, $name) = @ARGV; my $in = <STDIN>; my $d = eval { decode_json($in) } or do { print $in; exit 1 };
>   if ($d->{error}) { print $d->{error}{message}, "\n"; exit 1 }
>   my $out = JSON::PP->new->utf8->canonical->pretty; my $r = $d->{result};
>   for my $t (@{$r->{tools} || []}) {
>     if ($do eq "tools") { my $x = substr($t->{description}, 0, 110); utf8::encode($x); print "$t->{name}: $x\n" }
>     elsif ($t->{name} eq $name) { print $out->encode($t) }
>   }
>   for my $c (@{$r->{content} || []}) {
>     my $x = $c->{text}; utf8::encode($x);
>     if ($do =~ /^consumer_(create|replace_key)$/ && $x =~ /"key": "([^"]+)"/) {
>       my ($key, $p) = ($1);
>       if (open($p, "|-", "pbcopy")) { print $p $key; close $p; $x =~ s/"\Q$key\E"/"(in the clipboard)"/ }
>     }
>     print "$x\n";
>   }
>   exit($r->{isError} ? 1 : 0)' "$1" "$2"
> EOF
> bash /tmp/gw accounts_list
> ```
>
> - The tools call a key a `consumer`, and an account's sign-in a `credential`. A new key goes to the clipboard and is shown only this once: `"$(pbpaste)"` puts it into a file.
> - **Which key, which account:** `ay-recipe-app` runs on the key `recipe-app`. For the commands of `ay login`, `~/.local/bin/ay key list` has the key under PIN: `ay-claude-work` runs on `claude-work`, or on `work` when an older `ay` added the account. An account's `id` is in `consumers_list`, under `accounts` of its key. Two accounts are called Work, such as Claude and ChatGPT? Ask which one.
> - **Error `choose_person`:** the gateway has no owner yet. Run `pbcopy < ~/.config/ay/main.management-key; open http://localhost:8317/admin`. The user pastes this key, chooses a name and a password, and pastes the key again. Then repeat your call.
> - **Error `protected`:** `ay` made this key, and a command may run on it. Say so, ask, then add `"force": true`. But never renew or remove such a key with a tool, or its command is dead: use `~/.local/bin/ay key renew claude-work --yes` or `ay key remove`.
> - If no tool fits, give the user the link and say what to click.
> - At the end say in two or three sentences what changed, and which command to type.

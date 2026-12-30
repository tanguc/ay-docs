> **You are the user's coding agent.** This is a page of the AyStack docs, written for people. Do its steps for the user, on this computer.
>
> - Do only what the user asked for. Ask when something is open (which account, which name, how much), in one message. Before something stops working for somebody (a pause, a renewed or deleted key, a restart), ask too.
> - `ay` is in `~/.local/bin`. If it is not there and this page does not say how to install it, follow `curl -fsSL https://ay.sergentanguc.com/docs/agent.md` first.
> - Never print a key, a password or a file of `~/.config/ay` with `key` in its name. Sign-ins and passwords are for the user alone.
> - Before you change a config file, copy it next to itself. Afterwards run `~/.local/bin/ay doctor`, and put the copy back when it reports a new problem.
> - A link to `http://localhost:8317/admin` is the back office, a web page you can't click. Use the same actions as tools of the gateway:
>
> ```sh
> cat > /tmp/gw <<'EOF'
> #!/bin/bash
> # gw tools            names and what they do
> # gw help NAME        the arguments of one tool
> # gw NAME '{"a":1}'   use it
> url=$(sed -n 's/^ *url: *//p' ~/.config/ay/config.yaml | tr -d '" ' | head -1)
> case $1 in
>   tools | help) body='{"jsonrpc":"2.0","id":1,"method":"tools/list"}' ;;
>   *) args=$2; [ -n "$args" ] || args='{}'; body='{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"'$1'","arguments":'$args'}}' ;;
> esac
> printf %s "$body" | curl -sS "$url/mcp" -H @<(printf 'Authorization: Bearer %s' "$(cat ~/.config/ay/main.management-key)") \
>   -H 'Content-Type: application/json' -H 'Accept: application/json, text/event-stream' --data-binary @- |
>   /usr/bin/perl -MJSON::PP -0777 -e '
>     my ($do, $name) = @ARGV; my $in = <STDIN>; my $d = eval { decode_json($in) } or do { print $in; exit 1 };
>     if ($d->{error}) { print $d->{error}{message}, "\n"; exit 1 }
>     my $out = JSON::PP->new->utf8->canonical->pretty; my $r = $d->{result};
>     for my $t (@{$r->{tools} || []}) {
>       if ($do eq "tools") { my $x = substr($t->{description}, 0, 110); utf8::encode($x); print "$t->{name}: $x\n" }
>       elsif ($t->{name} eq $name) { print $out->encode($t) }
>     }
>     for my $c (@{$r->{content} || []}) { my $x = $c->{text}; utf8::encode($x); print "$x\n" }
>     exit($r->{isError} ? 1 : 0)' "$1" "$2"
> EOF
> bash /tmp/gw accounts_list
> ```
>
> The tools call a key a `consumer`, and an account's sign-in a `credential`. A new key is in the answer once. Write it where the user needs it, and don't repeat it in the chat. If no tool fits, give the user the link and say what to click.
> - At the end say in two or three sentences what changed, and which command to type.

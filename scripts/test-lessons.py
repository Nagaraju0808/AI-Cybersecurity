#!/usr/bin/env python3
"""Runs every command in the full lessons inside a Kali Linux container and
compares the real output with the output printed in the lesson.

Usage: python3 scripts/test-lessons.py [--box kali] [--days 8-14] [--weeks 2-2] [--fresh] [--quiet]
Without --days and --weeks it tests everything, in the order the learner meets it.
--fresh deletes ~/Cybersecurity inside the container first.

Code block labels:
  bash                 run it, and compare with the "output" block that follows
  bash stdin=7         the same, and type 7 when the program asks (use \\n for more lines)
  bash server=8000     start it in the background and wait until that port answers
  bash stop            end every server that was started in this lesson
  bash quiet           run it, but the lesson does not show what it prints
  bash manual          not run here (needs a screen, an editor or an account)
  <anything> file=~/x  save the block as that file
  output               the real output must be the same
  output varies        the output differs on every machine; it is printed for you to read
"""
import argparse, glob, os, re, subprocess, sys

a = argparse.ArgumentParser()
a.add_argument("--box", default="kali")
a.add_argument("--days")
a.add_argument("--weeks")
a.add_argument("--fresh", action="store_true")
a.add_argument("--quiet", action="store_true", help="hide the ok lines and the varying output")
a.add_argument("--timeout", type=int, default=600, help="seconds for one lesson")
a = a.parse_args()
FENCE = re.compile(r"^(`{3,})([^\s`]+)?([^\n]*)\n(.*?)^\1$", re.M | re.S)  # a block with ```` can hold ``` inside
START = "umask 022; stty cols 80 rows 40 2>/dev/null; cd ~; unsetopt bg_nice monitor 2>/dev/null\n"


def run(script, timeout=None):
    cmd = ["docker", "exec", "-t", "-u", "kali", "-w", "/home/kali", "-e", "HOME=/home/kali", "-e", "USER=kali",
           "-e", "TERM=dumb", "-e", "GIT_PAGER=cat", a.box, "zsh", "-c", script]
    try:
        return subprocess.run(cmd, capture_output=True, text=True, errors="replace", timeout=timeout or a.timeout).stdout.replace("\r", "")
    except subprocess.TimeoutExpired as e:
        return (e.stdout or b"").decode(errors="replace").replace("\r", "") + "\n[TIMED OUT]\n"


def tidy(s):
    s = re.sub(r"\x1b\[[0-9;?]*[a-zA-Z]", "", s)
    s = re.sub(r"^zsh:(cd|kill):\d+: ", r"\1: ", s, flags=re.M)
    s = re.sub(r"^zsh:\d+: ", "zsh: ", s, flags=re.M)
    s = re.sub(r"^\d+ (sleep infinity|socat .*)\n?", "", s, flags=re.M)  # the container's own processes
    s = re.sub(r"[ \t]*\t[ \t]*", "  ", s)
    return "\n".join(l.rstrip() for l in s.strip("\n").split("\n"))


def span(text):
    first, _, last = text.partition("-")
    return range(int(first), int(last or first) + 1)


if run("echo ready", 20).strip() != "ready":
    sys.exit(f"The container '{a.box}' is not running.")
everything = not a.days and not a.weeks
days = span(a.days) if a.days else range(1, 241) if everything else []
weeks = span(a.weeks) if a.weeks else range(1, 35) if everything else []
last_day = {}
for f in glob.glob("content/days/*.md"):
    m = re.search(r"^day: (\d+)\nweek: (\d+)", open(f).read(), re.M)
    last_day[int(m[2])] = max(last_day.get(int(m[2]), 0), int(m[1]))
order = [(d, 0, f"content/days/day-{d:03}.md") for d in days] + [(last_day[w], 1, f"content/weeks/week-{w:02}.md") for w in weeks]
if a.fresh:
    run("rm -rf ~/Cybersecurity")

bad = 0
for _, _, path in sorted(order):
    if not os.path.exists(path) or "status: full" not in open(path).read():
        continue
    blocks = [(m[2] or "", m[3].strip(), m[4]) for m in FENCE.finditer(open(path).read())]
    steps, script = [], START
    quiet = {i for i, b in enumerate(blocks) if "quiet" in b[1].split()}
    for i, (lang, info, body) in enumerate(blocks):
        file = re.search(r"file=(\S+)", info)
        if file:
            script += f"mkdir -p {os.path.dirname(file[1]) or '.'}; cat > {file[1]} <<'__EOF__'\n{body}__EOF__\n"
            continue
        if lang != "bash" or "manual" in info.split():
            continue
        nxt = blocks[i + 1] if i + 1 < len(blocks) and blocks[i + 1][0] == "output" else None
        stdin = re.search(r"stdin=(\S+)", info)
        server = re.search(r"server=(\d+)", info)
        shown = body
        if "stop" in info.split():
            body = "for p in $served; do kill $(lsof -t -i:$p -sTCP:LISTEN) 2>/dev/null; done; sleep 1\n"
            nxt = None
        elif server:
            port = server[1]
            body = (body.rstrip("\n") + f" > /tmp/server-{port}.log 2>&1 &!\nserved+=({port})\n"
                    f"for n in {{1..90}}; do ss -ltnH 'sport = :{port}' | grep -q . && break; sleep 1; done\n"
                    f"ss -ltnH 'sport = :{port}' | grep -q . || {{ echo SERVER DID NOT START; cat /tmp/server-{port}.log }}\n")
            nxt = None
        elif stdin:  # the terminal shows what the learner types, so add it to the output
            body = f"printf '{stdin[1]}\\n' | " + body
        script += f"echo '@@{i}@@'\n{body}\n"
        steps.append((i, shown, nxt, stdin and stdin[1]))
    script += "echo '@@end@@'\nfor p in $served; do kill $(lsof -t -i:$p -sTCP:LISTEN) 2>/dev/null; done\n"
    out = run(script)
    fails = 0
    for i, body, nxt, typed in steps:
        found = out.split(f"@@{i}@@\n", 1)
        got = tidy(re.split(r"@@(?:\d+|end)@@", found[1], maxsplit=1)[0]) if len(found) == 2 else "[NOT REACHED]"
        if typed:
            for t in typed.split("\\n"):
                got = got.replace(": ", f": {t}\n", 1) if ": " in got else got
        want = tidy(nxt[2]) if nxt else ""
        broken = "[TIMED OUT]" in got or got == "[NOT REACHED]" or "SERVER DID NOT START" in got
        if nxt and "varies" in nxt[1] and not broken:
            if not a.quiet:
                print(f"VARIES {path} #{i} {body.strip()!r}\n--- lesson\n{want}\n--- real\n{got[:3000]}\n")
        elif broken or (nxt and got != want) or (not nxt and got.strip() and i not in quiet):
            fails += 1
            print(f"DIFFERENT {path} #{i} {body.strip()!r}\n--- lesson\n{want or '(no output shown)'}\n--- real\n{got[:3000]}\n")
    bad += fails
    print(f"{'BAD' if fails else 'ok '} {path}: {len(steps)} commands run, {fails} different", flush=True)
print("Problems:", bad)
sys.exit(bool(bad))

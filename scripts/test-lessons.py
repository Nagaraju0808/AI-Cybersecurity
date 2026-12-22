#!/usr/bin/env python3
"""Runs every command in the full lessons inside a Kali Linux container and
compares the real output with the output printed in the lesson.

Usage: python3 scripts/test-lessons.py [container-name]
The container needs a user called "kali" that uses zsh, and python3, nano, procps and sudo.
WARNING: it deletes ~/Cybersecurity inside that container before it starts.
"""
import glob, re, subprocess, sys

box = sys.argv[1] if len(sys.argv) > 1 else "kali"
FENCE = re.compile(r"^```(\S+)?([^\n]*)\n(.*?)^```$", re.M | re.S)
bad = 0


def run(script):
    r = subprocess.run(["docker", "exec", "-t", "-u", "kali", "-w", "/home/kali", "-e", "HOME=/home/kali",
                        box, "zsh", "-c", script], capture_output=True, text=True, timeout=30)
    return r.stdout.replace("\r", "")


def tidy(s):
    s = re.sub(r"^zsh:cd:\d+: ", "cd: ", s, flags=re.M)
    s = re.sub(r"^zsh:kill:\d+: ", "kill: ", s, flags=re.M)
    s = re.sub(r"^zsh:\d+: ", "zsh: ", s, flags=re.M)
    s = re.sub(r"\x1b\[[0-9;?]*[a-zA-Z]", "", s)
    s = re.sub(r"^1 sleep infinity\n?", "", s, flags=re.M)  # the container's own main process
    s = re.sub(r"[ \t]*\t[ \t]*", "  ", s)
    return "\n".join(l.rstrip() for l in s.strip("\n").split("\n"))


run("rm -rf ~/Cybersecurity")
files = [f for f in sorted(glob.glob("content/days/*.md")) if "status: full" in open(f).read()]
for path in files + sorted(glob.glob("content/weeks/*.md")):
    blocks = [(m[1] or "", m[2].strip(), m[3]) for m in FENCE.finditer(open(path).read())]
    steps, script = [], "umask 022; stty cols 80 rows 40 2>/dev/null; cd ~\n"
    for i, (lang, info, body) in enumerate(blocks):
        file = re.search(r"file=(\S+)", info)
        if file:
            script += f"cat > {file[1]} <<'__EOF__'\n{body}__EOF__\n"
        elif lang == "bash" and "manual" not in info:
            stdin = re.search(r"stdin=(\S+)", info)
            nxt = blocks[i + 1] if i + 1 < len(blocks) and blocks[i + 1][0] == "output" else None
            if stdin:  # the terminal shows what the learner types, so add it to the output
                body = f"printf '{stdin[1]}\\n' | " + body
            script += f"echo '@@{i}'\n{body}"
            steps.append((i, body, nxt, stdin and stdin[1]))
    out = run(script + "echo '@@end'\n")
    for i, body, nxt, typed in steps:
        got = tidy(out.split(f"@@{i}\n", 1)[1].split("@@", 1)[0])
        if typed:
            got = got.replace(": ", f": {typed}\n", 1)
        want = tidy(nxt[2]) if nxt else ""
        varies = nxt and "varies" in nxt[1]
        if varies:
            print(f"VARIES {path} #{i} {body.strip()!r}\n{got}\n")
        elif got != want and not (nxt is None and path.endswith("day-007.md")):
            bad += 1
            print(f"DIFFERENT {path} #{i} {body.strip()!r}\n--- lesson\n{want}\n--- real\n{got}\n")
        else:
            print(f"ok {path} #{i}")
print("Problems:", bad)
sys.exit(bool(bad))

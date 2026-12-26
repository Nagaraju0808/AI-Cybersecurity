---
week: 8
status: full
intro: "Two hours for the Day 58 lesson, then three hours for this. This week you built a small toolkit. Today two of its parts work together: a port checker with a memory."
parts:
  - { id: catch-up, title: "Catch up", minutes: 60 }
  - { id: challenge, title: "Weekly challenge", minutes: 90 }
  - { id: recall, title: "Recall test", minutes: 30 }
---
## Catch up

Finish what is open before you start anything new. Go in this order:

1. Finish any day this week that is not marked as done. The days build on each other, so go from Day 52 to Day 58.
2. Open the lessons where your quiz score was 3 or less. Repeat only the practice task.
3. Make sure these files are in `~/Cybersecurity/Projects/security-toolkit`: `log_reader.py`, `headers.py`, `port_check2.py`, `nmap_table.py` and `README.md`. Run each tool once. A tool that does not start is not finished.

If everything is done and clear, take a break. Month 3 starts next, and it is about web security.

## Weekly challenge

Build a tool that remembers. The first time, it saves the open ports of your own Kali machine in a JSON file. The next time, it checks again and shows only what changed. Security teams use the same idea, because a new open port can mean a new service that nobody planned.

The saved list is called a **baseline**: a picture of the normal state that you compare with later.

It uses three things from this week: JSON from Day 53, sockets from Day 55, and threads from Day 56.

**Which machine:** only your own Kali, `127.0.0.1`. The address is fixed in the code.

**1. Write it yourself first.** Spend at least 45 minutes. These hints may help:

- `from port_check2 import check_port` gives you your own function from Day 56. It returns the port and `True` or `False`.
- Keep the open ports in a `set`. Then `new = now - before` finds the ports that are only in the new list.
- JSON cannot save a set. Save `sorted(ports)`, which is a list.
- `Path("baseline.json").exists()` tells you if this is the first run.

**2. Compare with one correct answer.** Make `port_watch.py`:

```python file=~/Cybersecurity/Projects/security-toolkit/port_watch.py
import json
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

from port_check2 import check_port

HOST = "127.0.0.1"
PORTS = range(7900, 8101)
BASELINE = Path("baseline.json")


def open_ports():
    """Return the open ports as a set."""
    with ThreadPoolExecutor(max_workers=50) as pool:
        results = pool.map(lambda port: check_port(HOST, port, 0.5), PORTS)
        return {port for port, is_open in results if is_open}


def compare(before, now):
    """Return one line of text for each change."""
    lines = [f"NEW     port {port} is open now" for port in sorted(now - before)]
    lines += [f"CLOSED  port {port} was open before" for port in sorted(before - now)]
    return lines or ["No change"]


if __name__ == "__main__":
    now = open_ports()
    if BASELINE.exists():
        before = set(json.loads(BASELINE.read_text()))
        print("\n".join(compare(before, now)))
    else:
        BASELINE.write_text(json.dumps(sorted(now)))
        print("Baseline saved. Open ports:", sorted(now))
```

It checks only ports 7900 to 8100, so that the test is fast. You can change `PORTS` later.

**3. Save the baseline.** No practice server should be running.

```bash
cd ~/Cybersecurity/Projects/security-toolkit
source ~/Cybersecurity/venv/bin/activate
python3 port_watch.py
```
```output
Baseline saved. Open ports: []
```

**4. Make a change.** Start a small server in a second terminal:

```bash server=8000
python3 -m http.server 8000 --bind 127.0.0.1
```

Check again in the first terminal:

```bash
python3 port_watch.py
```
```output
NEW     port 8000 is open now
```

**5. Undo the change.** Stop the server with Ctrl + C, and check once more:

```bash stop
# Ctrl + C in the second terminal
```
```bash
python3 port_watch.py
```
```output
No change
```

**6. Make it safe to share.** The baseline describes your machine, so it does not belong in a public repository:

```bash
echo "baseline.json" >> .gitignore
tail -n 1 .gitignore
```
```output
baseline.json
```

Then add two lines about the new tool to your README.

**What it cannot do:** it sees only the moment when you run it. A port that opens and closes between two checks is missed. It also does not say which program opened the port. On Kali, `ss -tlnp` can show that.

You are finished when the tool reports a new port, and says “No change” after you stop the server.

## Recall test

Close every lesson. Write the answers on paper, without the computer. Then open the lessons and correct them.

1. A program opens a file that does not exist. Which exception comes, and how do you handle it?
2. What is the difference between a list and a dictionary? When do you use a list of dictionaries?
3. Which security headers does your header checker look for? What does one of them do?
4. Why does a port checker need a time limit?
5. Why do threads make a port check faster? Do they make the network itself faster?
6. Name three things that must never be in a public Git repository.

Fewer than four correct? Read the explanation of Days 52, 54 and 55 again.

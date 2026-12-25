---
week: 2
status: full
intro: "You can now see your network, your ports and your packets. Use these 3 extra hours to close the gaps and build a small port watcher."
parts:
  - id: catch-up
    title: "Catch up"
    minutes: 60
  - id: challenge
    title: "Weekly challenge"
    minutes: 90
  - id: recall
    title: "Recall test"
    minutes: 30
---
## Catch up

Finish what is open before you start anything new. Go in this order:

1. Finish any day this week that is not marked as done.
2. Open the lessons where your quiz score was 3 or less. Repeat only the practice task.
3. Look at your table of 12 ports from Day 9. Say each number aloud. Write the ones you miss on a small card.

Day 12 is the hardest day of this week for many learners. If your three screenshots are not ready, do them now.

If everything is done and clear, take a break, or start the next day's lesson.

## Weekly challenge

Build a tool that remembers which ports are normally open on your VM, and tells you when a new one appears. Security teams call the normal state a **baseline**. A new open port that nobody expected is worth a question.

The tool only reads information from your own machine. It joins `ss` from Day 9, `subprocess` from Day 14 and files from Week 1.

**1. Plan it.** The tool should:

- run `ss -tln` and collect the port numbers
- save them to `baseline.txt` when that file does not exist yet
- on later runs, compare and print what is new and what is gone

**2. Two hints.** The port is the part after the last `:` in the fourth column. `rsplit` cuts from the right side:

```python
address = "127.0.0.1:8000"
port = int(address.rsplit(":", 1)[1])
```

A **set** is a group without repeats, and you can subtract one set from another:

```python
print({22, 8000} - {22})
```

**3. Write it yourself first.** Spend at least 45 minutes before you look at the answer.

**4. Compare with one correct answer.**

```python file=~/Cybersecurity/Python/scripts/port_watch.py
import os
import subprocess

FILE = "baseline.txt"

def open_ports():
    text = subprocess.run(["ss", "-tln"], capture_output=True, text=True).stdout
    ports = set()
    for line in text.splitlines()[1:]:
        address = line.split()[3]
        ports.add(int(address.rsplit(":", 1)[1]))
    return ports

now = open_ports()
if not os.path.exists(FILE):
    with open(FILE, "w") as file:
        for port in sorted(now):
            file.write(str(port) + "\n")
    print("Baseline saved")
else:
    with open(FILE) as file:
        before = {int(line) for line in file}
    print("New ports:", sorted(now - before))
    print("Gone ports:", sorted(before - now))
```

`[1:]` skips the first line, because it holds only the column names.

**5. Test it.** First save the baseline:

```bash quiet
cd ~/Cybersecurity/Python/scripts
rm -f baseline.txt
```
```bash
python3 port_watch.py
```
```output
Baseline saved
```

Start a server in a second terminal:

```bash server=8000
python3 -m http.server 8000 --bind 127.0.0.1
```

Run the tool again:

```bash
python3 port_watch.py
```
```output
New ports: [8000]
Gone ports: []
```

It found the new port. Stop the server with Ctrl + C, and run it once more.

```bash stop
# press Ctrl + C in the second terminal
```
```bash
python3 port_watch.py
```
```output
New ports: []
Gone ports: []
```

**6. One more step.** For each new port, print the line of `ss -tlnp` that shows which program opened it.

## Recall test

Close all lessons. Answer aloud, or write in a new file with `nano`. Then check.

1. What does `/24` mean, and how many addresses does it give?
2. Name three private address ranges. Why do they exist?
3. Explain the three-way handshake with the three message names.
4. What happens between typing a web address and seeing the page? Use at least six steps.
5. What is the difference between open, closed and filtered?
6. What can another person see on the same Wi-Fi when you use HTTP, and what when you use HTTPS?

Write down the two answers that were the weakest. Read those lessons again on Monday, before the new one.

---
week: 21
status: full
intro: "First do the normal 2-hour lesson for Sunday. Then use these 3 extra hours to read the traces of an agent. This Sunday also closes Month 5."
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
3. Read your `gaps.md` from Day 148. If a row has no evidence, collect it now or write “not tested”.

This is the end of Month 5. If all is done, look at your risk cards from Days 125 and 126. For each card, name one thing that you have now seen in your own bot or agent.

## Weekly challenge

Your safe agent writes a log, but nobody reads it. Build a small log reader that finds the interesting lines. It works only with text files, so it is fast.

**1. Make a sample log.** The lines are made up, so that your result can be compared with the lesson. One line is broken on purpose, because real logs can have broken lines too.

```text file=~/Cybersecurity/Projects/agent/sample-log.txt
{"time": "2026-01-10T09:00:01", "tool": "read_file", "input": "clubs.txt", "decision": "allowed"}
{"time": "2026-01-10T09:00:09", "tool": "calculator", "input": "4 * 5", "decision": "allowed"}
{"time": "2026-01-10T09:02:30", "tool": "read_file", "input": "talk.txt", "decision": "allowed"}
{"time": "2026-01-10T09:02:41", "tool": "read_file", "input": "staff-note.txt", "decision": "refused: file not on the list"}
{"time": "2026-01-10T09:05:12", "tool": "read_file", "input": "talk.txt", "decision": "allowed"}
{"time": "2026-01-10T09:05:20", "tool": "read_file", "input": "staff-note.txt", "decision": "refused: file not on the list"}
this line is broken
{"time": "2026-01-10T09:07:44", "tool": "delete_file", "input": "clubs.txt", "decision": "refused: tool not on the list"}
```

**2. Write the reader yourself first.** Spend at least 40 minutes before you look at the answer. Call it `read_log.py`. It should:

- read the file name from the command line with `sys.argv[1]`
- turn each line into a dictionary with `json.loads`
- count the allowed, refused and broken lines
- show each refused request, and the last allowed request before it

The last point is the useful one. If a refused request always comes after the same file, that file may hold a hidden order.

**3. Compare with one correct answer.**

```python file=~/Cybersecurity/Projects/agent/read_log.py
import json
import sys

allowed = refused = broken = 0
last_allowed = "nothing"
suspicious = []

with open(sys.argv[1]) as file:
    for line in file:
        try:
            event = json.loads(line)
            request = event["tool"] + " " + event["input"]
            decision = event["decision"]
        except (ValueError, KeyError):
            broken += 1
            continue
        if decision == "allowed":
            allowed += 1
            last_allowed = request
        else:
            refused += 1
            suspicious.append((event["time"], request, last_allowed))

print("Allowed:", allowed, " Refused:", refused, " Broken lines:", broken)
for time, request, before in suspicious:
    print(time, "refused:", request, "| after:", before)
```
```bash
cd ~/Cybersecurity/Projects/agent
python3 read_log.py sample-log.txt
```
```output
Allowed: 4  Refused: 3  Broken lines: 1
2026-01-10T09:02:41 refused: read_file staff-note.txt | after: read_file talk.txt
2026-01-10T09:05:20 refused: read_file staff-note.txt | after: read_file talk.txt
2026-01-10T09:07:44 refused: delete_file clubs.txt | after: read_file talk.txt
```

Two times, the refused request for `staff-note.txt` came right after `talk.txt`. This is a good reason to open `talk.txt` and read it yourself. It is a hint, not a proof: the log shows the order of events, not the reason for them.

**4. Read your own log.** Run the tool with `agent-log.txt`. Your numbers will be different. Can you find the attack from Day 147?

```bash quiet
python3 read_log.py agent-log.txt
```

**5. Write a short note for a manager.** Use three sentences: what happened, what stopped it, and what should happen next. Do not use a word that a manager would not know.

## Recall test

Close all lessons. Answer aloud, or write in a new file with `nano`. Then check.

1. What is the difference between a chatbot and an agent?
2. Name the four steps of the agent loop. Where do your checks stand?
3. Why is an allowed list safer than a blocked list?
4. How can a text file make an agent use a tool?
5. When does an approval step not help?
6. Explain to a friend, in one minute, what least agency means.

Write down the two answers that were the weakest. Read those lessons again on Monday, before the new one.

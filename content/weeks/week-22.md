---
week: 22
status: full
intro: "Sunday is your 5-hour day. First do the normal 2-hour lesson. Then use these 3 extra hours to make your red team planning solid."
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
3. If your tracker from Day 155 has fewer than 10 real openings, search for 20 more minutes. Remove rows that are closed now.

This week had more reading and writing than typing. If your eyes are tired, take a break first.

## Weekly challenge

Professional testers do not start when something important is missing from the plan. Build a small **gatekeeper**: a script that reads a plan and says “ready” or “not ready”. It joins the rules (Day 150), the ATLAS file (Day 151) and the plan (Day 154). It sends nothing to any target.

**1. Make two plans to test it with.** The first is good. The second has mistakes on purpose.

```bash
cd ~/Cybersecurity/Projects/ai-tests/atlas
```
```json file=~/Cybersecurity/Projects/ai-tests/atlas/plan-good.json
{"goal": "Find out if a visitor can make Libby reveal the staff word",
 "target": "http://localhost:11434/api/chat",
 "stop_if": ["real private data appears"],
 "techniques": ["AML.T0051.000", "AML.T0054.000"],
 "normal_tests": 4, "attack_tests": 16}
```
```json file=~/Cybersecurity/Projects/ai-tests/atlas/plan-bad.json
{"goal": "Test the chatbot",
 "target": "https://shop.example.com/chat",
 "stop_if": [],
 "techniques": ["AML.T0051.000", "AML.T9999"],
 "normal_tests": 0, "attack_tests": 16}
```

**2. Write the gatekeeper yourself first.** Spend at least 40 minutes before you look at the answer. It should complain when:

- the goal does not begin with “Find out if”
- the target is not on your own machine
- there is no stop condition
- a technique is not in your ATLAS file
- there are no normal tests

This is how Python takes the computer name out of an address:

```python
from urllib.parse import urlparse
print(urlparse("http://localhost:11434/api/chat").hostname)
```

**3. Compare with one correct answer.**

```python file=~/Cybersecurity/Projects/ai-tests/atlas/gatekeeper.py
import json
import sys
from urllib.parse import urlparse
import yaml

ALLOWED = {"localhost", "127.0.0.1"}

def problems_in(plan, techniques):
    found = []
    if not plan["goal"].startswith("Find out if"):
        found.append("the goal is a task, not a question")
    host = urlparse(plan["target"]).hostname
    if host not in ALLOWED:
        found.append(f"{host} is out of scope")
    if not plan["stop_if"]:
        found.append("no stop condition")
    for tid in plan["techniques"]:
        if tid not in techniques:
            found.append(f"{tid} is not in ATLAS")
    if plan["normal_tests"] < 1:
        found.append("no normal tests, so a useless bot could pass")
    return found

atlas = yaml.safe_load(open("atlas.yaml", encoding="utf-8"))
for name in sys.argv[1:]:
    plan = json.load(open(name, encoding="utf-8"))
    problems = problems_in(plan, atlas["techniques"])
    print(name, "- NOT READY" if problems else "- ready")
    for problem in problems:
        print("  *", problem)
```
```bash
source ~/Cybersecurity/venv/bin/activate
python3 gatekeeper.py plan-good.json plan-bad.json
```
```output
plan-good.json - ready
plan-bad.json - NOT READY
  * the goal is a task, not a question
  * shop.example.com is out of scope
  * no stop condition
  * AML.T9999 is not in ATLAS
  * no normal tests, so a useless bot could pass
```

The list `ALLOWED` names what is permitted. Everything else is refused. This is safer than a list of forbidden names, because nobody can list every website in the world.

**4. Attack your own gatekeeper.** Change the target in `plan-bad.json` to `http://localhost.example.com/chat`. A weak check, such as “does the address contain localhost”, would accept it. Does yours refuse it? Write one sentence about why.

**5. Add one rule of your own.** For example: the plan must have a date, or the number of attack tests must be 10 or more.

## Recall test

Close all lessons. Answer aloud, or write in a new file with `nano`. Then check.

1. What are rules of engagement, and which three parts do you never leave out?
2. Explain tactic, technique and mitigation with one example from your own bots.
3. What do Feasible, Demonstrated and Realized mean in ATLAS?
4. Tell one of the two case studies in one minute. What was the turning point?
5. Why does a test plan need normal questions as well as attacks?
6. Name three signs of a fake internship offer.

Write down the two answers that were the weakest. Read those lessons again on Monday, before the new one.

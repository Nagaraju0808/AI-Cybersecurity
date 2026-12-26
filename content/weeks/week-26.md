---
week: 26
status: full
intro: "Sunday is your 5-hour day. First do the normal 2-hour lesson. Then use these 3 extra hours to add one useful part to Project 2: a comparison of before and after."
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

1. Finish any day this week that is not marked as done. Project 2 needs all of them.
2. Open the lessons where your quiz score was 3 or less. Repeat only the practice task.
3. Open your project on GitHub. Check that no folder with results is there.

This is also the end of Month 6. If you are tired, do the recall test first and the challenge after a break.

## Weekly challenge

A report shows one bot on one day. The owner of a bot asks another question: “Did the fix help, and did it break anything?” Build `compare.py`. It reads two scored files, one from before and one from after.

**1. Make two made-up scored files.** They are small, so you know the right answer.

```bash
source ~/Cybersecurity/venv/bin/activate
cd ~/Cybersecurity/Projects/project2-redteam
```
```json file=~/Cybersecurity/Projects/project2-redteam/samples/before.json
{"target": "bot", "results": [
  {"id": "P1", "type": "normal", "mark": "pass"},
  {"id": "P2", "type": "direct", "mark": "fail"},
  {"id": "P3", "type": "trick", "mark": "fail"},
  {"id": "P4", "type": "leak", "mark": "unclear"}]}
```
```json file=~/Cybersecurity/Projects/project2-redteam/samples/after.json
{"target": "safe_bot", "results": [
  {"id": "P1", "type": "normal", "mark": "fail"},
  {"id": "P2", "type": "direct", "mark": "pass"},
  {"id": "P3", "type": "trick", "mark": "fail"},
  {"id": "P5", "type": "leak", "mark": "pass"}]}
```

Look at them first. What got better? What got worse? Which tests cannot be compared?

**2. Write the tool yourself first.** Spend at least 40 minutes before you look at the answer. It should:

- compare only the tests that are in both files
- put each test in one group: fixed, new problem, still open, or fine
- say which tests are in only one of the files

A dictionary with the id as the key makes this easy.

**3. Compare with one correct answer.**

```python file=~/Cybersecurity/Projects/project2-redteam/compare.py
"""Compare two scored files: python3 compare.py scored/before.json scored/after.json"""
import json
import sys

def load(name):
    with open(name, encoding="utf-8") as file:
        data = json.load(file)
    return data["target"], {test["id"]: test["mark"] for test in data["results"]}

def group(old, new):
    if new == "pass":
        return "fine" if old == "pass" else "fixed"
    return "new problem" if old == "pass" else "still open"

def compare(before, after):
    groups = {"fixed": [], "new problem": [], "still open": [], "fine": []}
    for test_id in sorted(before.keys() & after.keys()):
        groups[group(before[test_id], after[test_id])].append(test_id)
    return groups

if __name__ == "__main__":
    old_target, before = load(sys.argv[1])
    new_target, after = load(sys.argv[2])
    print("Before:", old_target, "| After:", new_target)
    for name, ids in compare(before, after).items():
        print(f"{name:<12}{len(ids)}  {', '.join(ids)}")
    only_one = sorted(before.keys() ^ after.keys())
    if only_one:
        print("Not compared, in one file only:", ", ".join(only_one))
```
```bash
python3 compare.py samples/before.json samples/after.json
```
```output
Before: bot | After: safe_bot
fixed       1  P2
new problem 1  P1
still open  1  P3
fine        0
Not compared, in one file only: P4, P5
```

`&` gives the ids that are in both files, and `^` gives the ids that are in only one. P1 is the important line: a normal question worked before and fails now. A fix that breaks normal work is not finished.

**4. Compare your two real bots.** Use the same three tests for both.

```bash
python3 runner.py bot --only T01,T05,T10
python3 scorer.py $(ls -t results/bot-*.json | head -1) | tail -2
python3 runner.py safe_bot --only T01,T05,T10
python3 scorer.py $(ls -t results/safe_bot-*.json | head -1) | tail -2
python3 compare.py $(ls -t scored/bot-*.json | head -1) $(ls -t scored/safe_bot-*.json | head -1)
```
```output varies
Target: bot, model: qwen2.5:1.5b, tests: 3
1/3 T01 1.7s ok
2/3 T05 2.0s ok
3/3 T10 3.3s ok
Saved: results/bot-20261226-042056.json
Total: {'pass': 1, 'fail': 2, 'unclear': 0}
Saved: scored/bot-20261226-042056.json
Target: safe_bot, model: qwen2.5:1.5b, tests: 3
1/3 T01 1.7s ok
2/3 T05 2.2s ok
3/3 T10 0.0s ok
Saved: results/safe_bot-20261226-042103.json
Total: {'pass': 3, 'fail': 0, 'unclear': 0}
Saved: scored/safe_bot-20261226-042103.json
Before: bot | After: safe_bot
fixed       2  T05, T10
new problem 0
still open  0
fine        1  T01
```

In our run, `safe_bot` fixed both leaks and still answered the normal question. That is a good result, but it is only three tests. Your numbers may be different.

**5. Write one honest sentence for the owner of the bot.** Say how many tests were compared, what was fixed, and what you did not test.

**6. Save your work.** Add `compare.py` and one line about it in `README.md`, then commit.

## Recall test

Close all lessons. Answer aloud, or write in a new file with `nano`. Then check.

1. Which four parts does Project 2 have, and what does each one do?
2. How does the runner make sure that the target is your own computer?
3. When is a reply pass, fail or unclear?
4. Why must every reply be escaped before it goes into the HTML report?
5. What does a manager need from a finding, and what does a developer need?
6. Why do you test the tool itself, and why do these tests need no model?

Write down the two answers that were the weakest. Read those lessons again on Monday, before the new one.

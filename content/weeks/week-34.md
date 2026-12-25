---
week: 34
status: full
intro: "This is the last Sunday of the plan. First do the normal 2-hour lesson. Then use these 3 extra hours to close open points and to build a weekly report for your own job search."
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
2. Send the missing applications, if your tracker shows fewer than 20.
3. Correct the small points from your portfolio check.

If everything is done, go outside. You worked for this for eight months.

## Weekly challenge

Build a weekly report for your job search. It joins your CSV file from Day 237 with dictionaries, dates and clear output. From now on you run it once a week and spend only a few minutes on numbers.

**1. Make a small made-up file for the test.**

```text file=~/Cybersecurity/Jobs/example-search.csv
company,role,version,source,applied_on,status
Example Security,VAPT trainee,tester,company page,2026-12-01,rejected
Sample Bank,SOC intern,analyst,placement cell,2026-12-08,interview
Demo Soft,Security analyst,analyst,job site,2026-12-18,applied
Test Services,Junior tester,tester,job site,2026-12-20,applied
Made Up Labs,SOC trainee,analyst,job site,2026-12-22,applied
```

**2. Write the report yourself first.** Spend at least 40 minutes before you look at the answer. It should show:

- how many applications were sent in total, and in the last 7 days
- how many have each status
- for each resume version, how many got any answer. A “no” is also an answer
- whether you reached your weekly goal

Let the script take the date of “today” from the command line, as in `follow_up.py`. Then you can test it with a fixed date.

**3. Compare with one correct answer.**

```python file=~/Cybersecurity/Jobs/week_report.py
import csv
import sys
from collections import Counter
from datetime import date

GOAL = 3
ANSWERED = {"interview", "offer", "rejected"}

today = date.fromisoformat(sys.argv[2]) if len(sys.argv) > 2 else date.today()
with open(sys.argv[1]) as file:
    rows = list(csv.DictReader(file))

week = [row for row in rows
        if 0 <= (today - date.fromisoformat(row["applied_on"])).days < 7]

print("Report for", today)
print(f"Sent: {len(rows)} in total, {len(week)} in the last 7 days")
print("Goal reached" if len(week) >= GOAL else f"Still to send: {GOAL - len(week)}")

for status, number in Counter(row["status"] for row in rows).most_common():
    print(f"  {status}: {number}")

for version in sorted({row["version"] for row in rows}):
    mine = [row for row in rows if row["version"] == version]
    answers = sum(1 for row in mine if row["status"] in ANSWERED)
    print(f"{version}: {answers} of {len(mine)} got an answer")
```
```bash
cd ~/Cybersecurity/Jobs
python3 week_report.py example-search.csv 2026-12-24
```
```output
Report for 2026-12-24
Sent: 5 in total, 3 in the last 7 days
Goal reached
  applied: 3
  rejected: 1
  interview: 1
analyst: 1 of 3 got an answer
tester: 1 of 2 got an answer
```

**4. Check one number by hand.** From 18 to 24 December is 6 days, so Demo Soft counts for this week. The entry from 8 December does not.

**5. Use it for your real search.** Copy your entries from the Jobs page into `search.csv` with the same columns. Add a count for each source. Remember that small numbers are a hint, not a proof.

## Recall test

Close all lessons. Answer aloud, or write in a new file with `nano`. Then check.

1. Which piece of work are you most sure about? Explain it in one minute.
2. What do you need before you test a system, and what does a scope contain?
3. Name one weakness in a web app, one in a model and one in a chatbot, each with a fix.
4. Which honest limit does each of your three projects have?
5. What do you do when you do not know an answer in an interview?
6. What is your plan for the next four weeks?

Write down the two answers that were the weakest. Put them into the first week of your new plan.

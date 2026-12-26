---
week: 27
status: full
intro: "This week Project 1 became a tool that you can defend with numbers. After the normal 2-hour lesson, use these 3 extra hours to turn hundreds of alerts into a short list."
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

1. Finish any day this week that is not marked as done. The test in a clean folder on Day 191 comes first, because it proves that the project works.
2. Open the lessons where your quiz score was 3 or less. Repeat only the practice task.
3. Say the results of Project 1 aloud: attacks found, false alarms, and the weak point with new attacks. Use the numbers from your README.
4. Look at your job tracker for ten minutes. Add a good opening if you see one.

If everything is done and clear, take a break, or start the next day's lesson.

## Weekly challenge

Your scan on Day 190 made 200 alerts. No analyst wants to read 200 lines about one event. Build a tool that groups similar alerts and writes a short daily list.

**1. Decide what “similar” means.** Take ten minutes with paper. A simple idea: alerts are similar when protocol, service and flag are the same. What do you gain? What could you lose?

**2. Write the tool yourself first.** Spend at least 45 minutes before you look at the answer. It should:

- read a CSV with the KDD columns, and give each record a score with your model
- keep the records with a score of at least `LIMIT`
- group them by protocol, service and flag
- show the number of alerts and the highest score for each group, with the largest group first
- say how many lines a person reads now

A help: Pandas can do the counting with `groupby(...)` and `agg(...)`, as in `lab_test.py`.

**3. Compare with one answer.**

```python file=~/Cybersecurity/Projects/project1-ids/daily_list.py
"""Group similar alerts, so that a person reads fewer lines."""
import sys

import joblib
import pandas as pd

from make_data import WORDS
from models import HERE, LIMIT

table = pd.read_csv(sys.argv[1])
model = joblib.load(HERE / "model.joblib")
table["score"] = model.predict_proba(table[list(model.feature_names_in_)])[:, 1]
alerts = table[table["score"] >= LIMIT]

if len(alerts) == 0:
    sys.exit("No alerts. This does not prove that the traffic is safe.")

groups = alerts.groupby(WORDS).agg(alerts=("score", "size"), highest_score=("score", "max"))
groups = groups.sort_values(["alerts", "highest_score"], ascending=False).reset_index()
print(groups.head(10).to_string(index=False))
print()
print(len(alerts), "alerts in", len(groups), "groups")
```
```bash
cd ~/Cybersecurity/Projects/project1-ids
source ~/Cybersecurity/venv/bin/activate
python3 daily_list.py sample.csv
```
```output
protocol_type  service flag  alerts  highest_score
          tcp  private   S0       5            1.0
          udp  private   SF       5            1.0
         icmp    eco_i   SF       3            1.0
          tcp  private  REJ       3            1.0
          tcp  private RSTR       3            1.0
          tcp      ftp   SF       2            1.0
          tcp ftp_data   SF       2            1.0
          tcp     http   SF       2            1.0
          tcp    other  REJ       2            1.0
          tcp   telnet RSTO       2            1.0

37 alerts in 16 groups
```

The largest groups come first. An analyst can now start with one group and not with one record.

**4. Try your own lab records.**

```bash
python3 daily_list.py lab_records.csv
```
```output varies
protocol_type service flag  alerts  highest_score
          tcp private  REJ     201           0.73
          tcp  telnet  REJ       1           0.73
          tcp     ftp  REJ       1           0.60
          tcp    smtp  REJ       1           0.48
          tcp    http  REJ       1           0.47

205 alerts in 5 groups
```

Now look at what was lost. The first group has 196 scan records **and** the five harmless tries on a closed port, because protocol, service and flag are the same. At the same time, one scan is split into five groups, because four of the ports have a service name of their own. A short list is easier to read, but it can hide a difference or cut one event into parts.

**5. Improve it.** Choose one idea, and test it with both files:

- Add the average of `count` to each group. A scan has many connections in 2 seconds, and a few single tries have only one or two.
- Add a column with the lowest score.
- Write the list into a file with today's date in the name.

**6. Write three lines** in your notes: what the tool does, what it can hide, and how a person can still find the hidden part.

**7. Save the tool in Git.** Without this step, your project has unsaved changes, and the check on Day 212 will tell you so.

```bash quiet
cd ~/Cybersecurity/Projects/project1-ids
git add daily_list.py
git commit -m "Add a daily list that groups similar alerts"
```

## Recall test

Close all lessons. Answer aloud, or write in a new file with `nano`. Then check.

1. Why did you test a fresh copy from Git on the first day and on the last day of this week?
2. What is the difference between removing repeated rows and removing repeated inputs?
3. Which data did you use to choose the model and the limit, and why not the test data?
4. What happened when you hid one attack type from the training?
5. Why would most alerts be false on a real network, although your test result is good?
6. Explain to a friend, in one minute, the five false alarms from your lab test.

Write down the two answers that were the weakest. Read those lessons again on Monday, before the new one.

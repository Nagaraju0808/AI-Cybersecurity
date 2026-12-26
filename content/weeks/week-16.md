---
week: 16
status: full
intro: "This week you searched for unusual traffic without labels. After the normal 2-hour lesson, use these 3 extra hours to turn a silent score into an alert that a person can read."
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

1. Finish any day this week that is not marked as done. Start with Day 112, because Day 113 needs your own capture.
2. Open the lessons where your quiz score was 3 or less. Repeat only the practice task.
3. Read your honest note from Day 113 aloud. Every number in it needs the name of the data that it comes from.

If everything is done and clear, take a break, or start the next day's lesson.

## Weekly challenge

An alert that says “score -0.65” helps nobody. On Day 111 you found the reasons by hand. Build a tool that gives the first hint by itself: **which two values are the strangest in this record?**

**1. Plan it on paper.** Your tool should:

- load `models/unusual_model.joblib` from Day 114
- find the alerts in the test records
- sort them, with the most unusual first
- print two reasons for the 3 strongest and the 5 weakest alerts

**2. Think about “strange”.** You need one number that you can compare between columns. On Day 108 you used the average and the standard deviation. So ask: how many standard deviations is this value away from the average of its column?

**3. Write the tool yourself first.** Spend at least 45 minutes before you look at the answer. This line sorts a row of distances and keeps the two largest. It is only a hint, not a complete program:

```python
top = distance.sort_values(ascending=False).head(2)
```

**4. Compare with one correct answer.**

```python file=~/Cybersecurity/AI/explain_alerts.py
import joblib
import pandas as pd
from split_data import get_split

X_train, X_test, y_train, y_test = get_split()
saved = joblib.load("models/unusual_model.joblib")
columns = saved["columns"]
X_train, X_test = X_train[columns], X_test[columns]

def reasons(row):
    """The two columns that are furthest from the average, in standard deviations."""
    distance = ((row - X_train.mean()) / X_train.std()).abs()
    top = distance.sort_values(ascending=False).head(2)
    return ", ".join(f"{name}={row[name]:g}" for name in top.index)

scores = saved["model"].score_samples(X_test)
alerts = X_test[saved["model"].predict(X_test) == -1]
print("Alerts:", len(alerts), "of", len(X_test), "records")

order = pd.Series(scores, index=X_test.index).loc[alerts.index].sort_values()
picked = pd.concat([order.head(3), order.tail(5)])
for number, score in picked.items():
    print(f"record {number:<5} score {score:.2f}  {reasons(X_test.loc[number])}")

names = pd.read_csv("data/traffic_clean.csv")["label"]
print("Labels, to check yourself:", names.loc[picked.index].to_list())
```
```bash
cd ~/Cybersecurity/AI
source ~/Cybersecurity/venv/bin/activate
python3 explain_alerts.py
```
```output
Alerts: 295 of 2216 records
record 177   score -0.65  srv_count=510, count=510
record 2171  score -0.65  srv_count=509, count=509
record 609   score -0.65  srv_count=508, count=508
record 4835  score -0.50  duration=12810, logged_in=0
record 6944  score -0.50  duration=12701, logged_in=0
record 1232  score -0.50  wrong_fragment=3, logged_in=0
record 3134  score -0.50  duration=6909, same_srv_rate=0.33
record 78    score -0.50  dst_host_count=255, logged_in=1
Labels, to check yourself: ['smurf', 'smurf', 'smurf', 'normal', 'normal', 'teardrop', 'normal', 'back']
```

**5. Read the result like an analyst.** Cover the last line first. For each of the 8 records, write “check now”, “check later” or “probably normal”. Then look at the labels.

- The three strongest alerts have more than 500 connections in 2 seconds. That is a clear reason, and all three are real attacks.
- Among the five weakest, three are normal. All three are very long connections, a kind of false alarm that you know from Day 111.
- The last one is a `back` attack. Its two reasons, `dst_host_count=255` and `logged_in=1`, are very common values. The hint does not help here.

So the tool gives a first hint, not the truth. Isolation Forest does not use this distance itself. We calculate it afterwards, so the two can disagree. Write this limit in your notes.

**6. One step more.** Add the `service` of each record to the line. You find it in `traffic_clean.csv`, with the same row number. Does it help you to decide?

You are finished when your tool prints two reasons for each alert, and you have found one alert where the reasons do not help.

## Recall test

Close all lessons. Answer aloud, or write in a new file with `nano`. Then check.

1. Why is an unusual record not always an attack? Give one example of each kind.
2. How does K-means make its groups, and what must you decide yourself?
3. What does `contamination` change, and what does it not change?
4. Name three everyday reasons for false alarms.
5. What is the difference between one row in `my_traffic.csv` and one row in `traffic_clean.csv`?
6. Explain to a friend, in one minute, why a model can be excellent on test data and weak on your own network.

Write down the two answers that were the weakest. Read those lessons again on Monday, before the new one.

---
week: 4
status: full
intro: "Month 1 is almost behind you. Use these 3 extra hours to finish your project and to find out what your model does not see."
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
3. Open your project on GitHub and read the README as a stranger. Repair one unclear sentence.

This week had nine lessons and many new words. If "precision" and "recall" are still mixed up, do Day 26 again before the challenge. You need both.

If everything is done and clear, take a break, or start the next day's lesson.

## Weekly challenge

On Day 26 you found that your model misses most attacks. But **which** attacks? One recall number for all of them hides this. Today you build a report card that shows recall for each attack name. Security teams need this, because a detector that is blind to one kind of attack is a known gap.

**1. Plan it.** The report card should:

- load `data/traffic.csv` and mark 20 percent of the rows with Isolation Forest
- calculate, for each attack name, how many rows exist and how many were found
- show the best and the worst five
- use only attack names with at least 50 rows

**2. Three hints.**

A column with True and False can be added up, because True counts as 1. So `sum()` counts the found rows, and `mean()` gives the share.

`groupby` and `agg` calculate several values for each group:

```python
import pandas as pd
table = pd.DataFrame({"kind": ["a", "a", "b"], "found": [True, False, True]})
print(table.groupby("kind")["found"].agg(["count", "sum", "mean"]))
```

`sort_values("mean")` puts the smallest share first.

**3. Write it yourself first.** Spend at least 45 minutes before you look at the answer. Test small parts with `print`.

**4. Compare with one correct answer.**

```python file=~/Cybersecurity/AI/report_card.py
import pandas as pd
from sklearn.ensemble import IsolationForest

table = pd.read_csv("data/traffic.csv")
features = table.drop(columns=["label"]).select_dtypes("number")

model = IsolationForest(contamination=0.20, random_state=42)
table["found"] = model.fit_predict(features) == -1

attacks = table[table["label"] != "normal"]
card = attacks.groupby("label")["found"].agg(["count", "sum", "mean"])
card.columns = ["rows", "found", "recall"]
card = card[card["rows"] >= 50].sort_values("recall").round(2)

print("Hardest to find:")
print(card.head(5))
print("\nEasiest to find:")
print(card.tail(5))

normal = table[table["label"] == "normal"]
print("\nFalse alarms:", normal["found"].sum(), "of", len(normal), "normal rows")
```

```bash
source ~/Cybersecurity/venv/bin/activate
cd ~/Cybersecurity/AI
python3 report_card.py
```
```output
Hardest to find:
             rows  found  recall
label
ipsweep       400      0    0.00
warezclient   400     32    0.08
nmap          231     25    0.11
back          400     87    0.22
pod           264     92    0.35

Easiest to find:
              rows  found  recall
label
satan          400    367    0.92
guess_passwd    53     52    0.98
teardrop       400    396    0.99
neptune        400    399    1.00
smurf          400    400    1.00

False alarms: 303 of 8000 normal rows
```

**5. Find a reason.** Compare the hardest attack with normal traffic. Change the name in the list if you want to look at another one:

```bash
python3 -c "
import pandas as pd
t = pd.read_csv('data/traffic.csv')
t = t[t['label'].isin(['normal', 'ipsweep'])]
print(t.groupby('label')[['src_bytes', 'count', 'srv_count', 'serror_rate', 'dst_host_count']].median())
"
```
```output
         src_bytes  count  srv_count  serror_rate  dst_host_count
label
ipsweep        8.0    1.0       12.5          0.0             1.0
normal       231.0    3.0        4.0          0.0           162.0
```

The two lines do not look very different in these columns. A method that searches for unusual rows has nothing to hold on to.

**6. Write three honest sentences** for your README under "Limits": which attack your tool finds well, which it misses, and what you would try next.

## Recall test

Close all lessons. Answer aloud, or write in a new file with `nano`. Then check.

1. Why do we use a virtual environment, and how do you activate it?
2. What is the difference between supervised and unsupervised learning? Give one security example of each.
3. What does one row stand for in the traffic dataset? Name two limits of this data.
4. How does Isolation Forest find unusual rows, and why is unusual not the same as harmful?
5. Explain precision and recall with one sentence each. When is recall more important?
6. What is prompt injection, and what is the strongest way to protect a secret?

Write down the two answers that were the weakest. Read those lessons again before you start Month 2.

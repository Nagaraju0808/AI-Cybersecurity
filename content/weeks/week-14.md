---
week: 14
status: full
intro: "This week you learned to clean, draw and question data. After the normal 2-hour lesson, use these 3 extra hours to build a tool that does the first check for you."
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

1. Finish any day this week that is not marked as done. Days 96 and 98 come first, because next week needs `traffic_clean.csv` and `traffic_model.csv`.
2. Open the lessons where your quiz score was 3 or less. Repeat only the practice task.
3. Read `cleaning-notes.md` and `data-problems.md`. Add one sentence to any part that is not clear.

If everything is done and clear, take a break, or start the next day's lesson.

## Weekly challenge

Build a tool that gives any CSV file a quick health check. It joins this week's filters, counts and data problems. It only reads files.

**1. Check that you have two test files.** The second one has gaps that you made on Day 96.

```bash
cd ~/Cybersecurity/AI
source ~/Cybersecurity/venv/bin/activate
ls -1 data/traffic.csv data/traffic_messy.csv
```
```output
data/traffic.csv
data/traffic_messy.csv
```

**2. Write the tool yourself first.** Spend at least 45 minutes before you look at the answer. It should:

- take the file name from the command line
- print the number of rows and columns
- print the number of repeated rows
- list each column that has empty cells
- list each text column with its number of different words
- list each column where one value fills more than 99% of the rows

Why the last point? A column that is almost always the same tells a model very little. But look before you delete it. The few different rows may be the attacks.

`sys.argv` holds the words from the command line. The first one, `sys.argv[0]`, is the script name:

```python
import sys

print("You gave me:", sys.argv[1])
```

This line gives the share of the most common value in one column:

```python
share = data[name].value_counts(normalize=True).iloc[0]
```

**3. Compare with one correct answer.**

```python file=~/Cybersecurity/AI/data_check.py
import sys
import pandas as pd

if len(sys.argv) != 2:
    sys.exit("Use: python3 data_check.py FILE.csv")

data = pd.read_csv(sys.argv[1])
print("Rows:", len(data), " Columns:", len(data.columns))
print("Repeated rows:", data.duplicated().sum())

print("Empty cells:")
gaps = data.isna().sum()
for name, number in gaps[gaps > 0].items():
    print("  " + name + ":", number)
if gaps.sum() == 0:
    print("  none")

print("Text columns:")
for name in data.columns:
    if not pd.api.types.is_numeric_dtype(data[name]):
        print("  " + name + ":", data[name].nunique(), "different words")

print("Almost always the same value:")
for name in data.columns:
    share = data[name].value_counts(normalize=True).iloc[0]
    if share > 0.99:
        print("  " + name + ":", round(share * 100, 1), "percent")
```
```bash
python3 data_check.py data/traffic.csv
```
```output
Rows: 11874  Columns: 16
Repeated rows: 3013
Empty cells:
  none
Text columns:
  protocol_type: 3 different words
  service: 48 different words
  flag: 10 different words
  label: 23 different words
Almost always the same value:
  num_failed_logins: 99.6 percent
```

**4. Run it on the messy file.**

```bash
python3 data_check.py data/traffic_messy.csv
```
```output
Rows: 11874  Columns: 16
Repeated rows: 3000
Empty cells:
  duration: 15
  service: 25
  src_bytes: 40
Text columns:
  protocol_type: 3 different words
  service: 48 different words
  flag: 10 different words
  label: 23 different words
Almost always the same value:
  num_failed_logins: 99.6 percent
```

The number of repeated rows is smaller here. Some copies now have a gap, so they are no longer equal to the others. This shows why the order of your cleaning steps matters.

**5. Look closer at one column.** The tool may say that `num_failed_logins` is almost always the same. Who are the other rows?

```bash
python3 -c "
import pandas as pd
data = pd.read_csv('data/traffic.csv')
print(data[data['num_failed_logins'] > 0]['label'].value_counts())"
```
```output
label
guess_passwd    52
rootkit          1
Name: count, dtype: int64
```

A careless person would delete this column. You now know why it should stay.

## Recall test

Close all lessons. Answer aloud, or write in a new file with `nano`. Then check.

1. What is a mask, and how do you use it to count something?
2. When do you use a filter, and when do you use `groupby`?
3. Name two ways to handle an empty cell. What is the danger of each?
4. Why is a log scale useful for `src_bytes`?
5. Why is tcp = 1, udp = 2, icmp = 3 a bad idea?
6. Explain data leakage to a friend in one minute. Give one example that is not in the lessons.

Write down the two answers that were the weakest. Read those lessons again on Monday, before the new one.

---
week: 15
status: full
intro: "This week you trained, compared and chose a model. After the normal 2-hour lesson, use these 3 extra hours to test it harder than any normal score does."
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

1. Finish any day this week that is not marked as done. Start with Day 101, because every other script uses `split_data.py`.
2. Open the lessons where your quiz score was 3 or less. Repeat only the practice task.
3. Read your `model-choice.md` aloud. If one reason sounds weak, write it again with a number.

If everything is done and clear, take a break, or start the next day's lesson.

## Weekly challenge

On Day 104 you hid one attack type from the forest, and it found none of them. Was this bad luck, or a pattern? Build a tool that hides **each** common attack type, one after another. This shows where a model is blind.

**1. Plan it on paper.** For each attack type with 20 or more rows in the test part:

- remove this type from the training rows
- train a new model
- count how many test rows of this type it still finds

**2. Make a guess.** Write down three types that you think are easy to find when they are new, and three that are hard. Use what you know about the attacks.

**3. Write the tool yourself first.** Spend at least 45 minutes before you look at the answer. Do it for two models: the forest and the tree with depth 3. Start from `hidden_attack.py`. You need one loop inside another loop.

This line gives the types with 20 or more test rows, without the normal ones:

```python
counts = test_names[y_test == 1].value_counts()
types = counts[counts >= 20].index
```

**4. Compare with one correct answer.** It trains 16 models, so give it up to a minute.

```python file=~/Cybersecurity/AI/blind_spots.py
import pandas as pd
from sklearn.ensemble import RandomForestClassifier
from sklearn.tree import DecisionTreeClassifier
from split_data import get_split

X_train, X_test, y_train, y_test = get_split()
names = pd.read_csv("data/traffic_clean.csv")["label"]
train_names = names.loc[X_train.index]
test_names = names.loc[X_test.index]

counts = test_names[y_test == 1].value_counts()
types = counts[counts >= 20].index

rows = []
for target in types:
    keep = train_names != target
    row = {"hidden": target, "in_test": counts[target]}
    models = {
        "tree": DecisionTreeClassifier(max_depth=3, random_state=42),
        "forest": RandomForestClassifier(n_estimators=100, random_state=42),
    }
    for name, model in models.items():
        model.fit(X_train[keep], y_train[keep])
        row[name] = model.predict(X_test[test_names == target]).sum()
    rows.append(row)

table = pd.DataFrame(rows)
table.to_csv("blind_spots.csv", index=False)
print(table.to_string(index=False))
print("All:", table[["in_test", "tree", "forest"]].sum().to_dict())
```
```bash
cd ~/Cybersecurity/AI
source ~/Cybersecurity/venv/bin/activate
python3 blind_spots.py
```
```output
     hidden  in_test  tree  forest
    neptune       93    93      93
   teardrop       73     0      73
      satan       59    58      58
warezclient       57     0       3
       back       41     0       0
  portsweep       37    37      31
       nmap       28    22      22
    ipsweep       23    23      21
All: {'in_test': 411, 'tree': 233, 'forest': 301}
```

**5. Read the result.** Answer these questions in your notes:

1. Which types does the forest still find, and which does it miss?
2. What do the missed types have in common?
3. Is the difference between the tree and the forest the same for each type?

Compare with these answers. The forest still finds the floods and scans (`neptune`, `teardrop`, `satan`, `portsweep`, `ipsweep` and most of `nmap`). They look strange even when their type is new. It misses `back` and nearly all of `warezclient`. These two hide in finished web visits and file downloads, so they look like normal use. The tree misses `teardrop` completely, but finds all `portsweep` rows. So no model is the best everywhere.

In total, the forest found 301 of 411 hidden attacks, about 73%. In the normal test it found 475 of 476. The same model, the same data, and a very different answer.

**6. Add one line to `model-choice.md`,** under “Limits”. Name the attack types that your model does not find when they are new.

## Recall test

Close all lessons. Answer aloud, or write in a new file with `nano`. Then check.

1. Why must the test data stay closed while you choose a model?
2. What does a Pipeline protect you from?
3. What is good about a small decision tree, even when its score is lower?
4. Explain precision and recall with the words “alarm” and “attack”.
5. Why does precision fall when attacks are rare?
6. A friend says: “My model has 99.9% accuracy, so it is ready.” Which three questions do you ask?

Write down the two answers that were the weakest. Read those lessons again on Monday, before the new one.

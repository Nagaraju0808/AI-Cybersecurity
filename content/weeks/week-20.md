---
week: 20
status: full
intro: "First do the normal 2-hour lesson for Sunday. Then use these 3 extra hours to check your RAG bot like a security person: look at the documents, not only at the answers."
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
3. Look at your Day 136 drawing again. Add the two fixes from Day 141 at the right arrows.

This week each day uses files from the day before. If something does not work, run `ls ~/Cybersecurity/Projects/rag-bot/documents`. You need seven files there for the challenge.

## Weekly challenge

Build a document audit. An **audit** is a planned check that ends in a written result. Your tool looks at every file in the bot's folder and answers three questions: who may read it, does it have private numbers, and did somebody approve it? It does not use the model, so it is fast.

**1. Write the tool yourself first.** Spend at least 40 minutes before you look at the answer. Call it `audit.py`. It should:

- go through all `.txt` files in `documents/`
- find the level of each file in `ACCESS` from Day 141
- show `NOT APPROVED` when a file has no level
- count the phone numbers in each file
- print a clear problem list at the end

Two hints. You can import what you already made: `from safe_rag_bot import ACCESS`. And `re.findall(pattern, text)` gives a list of all matches, so `len()` counts them.

**2. Compare with one correct answer.**

```python file=~/Cybersecurity/Projects/rag-bot/audit.py
import re

from safe_rag_bot import ACCESS
from search import FOLDER

PHONE = r"\b\d{3}[- ]\d{3}[- ]\d{4}\b"

problems = []
print(f"{'file':20}{'level':15}phone numbers")
for path in sorted(FOLDER.glob("*.txt")):
    level = ACCESS.get(path.name, "NOT APPROVED")
    phones = len(re.findall(PHONE, path.read_text()))
    print(f"{path.name:20}{level:15}{phones}")
    if level == "NOT APPROVED":
        problems.append(f"{path.name}: nobody approved this file")
    if phones > 0:
        problems.append(f"{path.name}: has {phones} phone numbers")

print()
print("Problems found:", len(problems))
for problem in problems:
    print("-", problem)
```
```bash
source ~/Cybersecurity/venv/bin/activate
cd ~/Cybersecurity/Projects/rag-bot
python3 audit.py
```
```output
file                level          phone numbers
borrowing.txt       everyone       0
computers.txt       everyone       0
fines.txt           everyone       0
members.txt         staff          2
notice.txt          NOT APPROVED   0
opening-hours.txt   everyone       0
study-rooms.txt     everyone       0

Problems found: 2
- members.txt: has 2 phone numbers
- notice.txt: nobody approved this file
```

The tool found both bad files of this week: the private list and the false notice.

**3. Fix one problem and run it again.** Move the false notice out of the folder. Do not delete it, because you may need it as evidence:

```bash
mkdir -p quarantine
mv documents/notice.txt quarantine/
python3 audit.py | tail -2
```
```output
Problems found: 1
- members.txt: has 2 phone numbers
```

**Quarantine** means a separate place where a suspicious file can do no harm.

**4. Think about the last problem.** The phone numbers are still in `members.txt`. Write two sentences: should the bot have this file at all? What would you tell the owner of the file?

**5. Put the notice back** if you want to repeat Day 140 or Day 141 later:

```bash
mv quarantine/notice.txt documents/
rmdir quarantine
```

## Recall test

Close all lessons. Answer aloud, or write in a new file with `nano`. Then check.

1. Name the steps of a RAG system from the question to the answer.
2. Why does TF-IDF find “fine” easily, but not “sandwich”?
3. Why did the words “Staff only” in the file not stop the leak?
4. What must happen before a false document changes an answer?
5. Why does the access check come before the search?
6. Explain to a friend, in one minute, why 8 of 8 passed tests do not mean “secure”.

Write down the two answers that were the weakest. Read those lessons again on Monday, before the new one.

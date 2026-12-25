---
week: 32
status: full
intro: "Sunday is your 5-hour day. First do the normal 2-hour lesson. Then use these 3 extra hours to build your own interview trainer and to practise with it."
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
2. Complete `answers.csv`. Each question of the week needs a score.
3. Repeat the ten weak answers that you did not reach today.

If everything is done, rest your voice. Next week you speak a lot.

## Weekly challenge

Build an interview trainer for the terminal. It chooses random questions, waits for your spoken answer, asks for a score and saves it. It joins this week's topics with files, functions and `random` from Python. Random questions matter, because real interviewers do not go in the order of your lessons.

**1. Make a question file.** The part before the `|` is the topic. Start with these, then add 15 of your weakest questions.

```text file=~/Cybersecurity/Jobs/questions.txt
networking|What does ARP do?
linux|What is SUID, and why does it matter?
web|What is the difference between 401 and 403?
ml|What are precision and recall?
ai|Why do simple word filters fail?
```

**2. Write the trainer yourself first.** Spend at least 40 minutes before you look at the answer. It should:

- read the questions and choose some of them at random
- show one question and wait until you press Enter
- show how many seconds you needed
- ask for a score from 0 to 3, and ask again when the input is wrong
- add each result to `trainer-log.csv`

`random.sample(items, 3)` picks three different items from a list. `time.time()` gives the time in seconds.

**3. Compare with one correct answer.**

```python file=~/Cybersecurity/Jobs/trainer.py
import random
import sys
import time
from datetime import date

def ask_score():
    while True:
        text = input("Score 0 to 3: ")
        if text in ("0", "1", "2", "3"):
            return int(text)
        print("Please type 0, 1, 2 or 3")

with open("questions.txt") as file:
    questions = [line.strip().split("|") for line in file if "|" in line]

amount = min(int(sys.argv[1]), len(questions))
total = 0
for topic, question in random.sample(questions, amount):
    print()
    print(f"[{topic}] {question}")
    start = time.time()
    input("Answer aloud, then press Enter ")
    print(round(time.time() - start), "seconds")
    score = ask_score()
    total = total + score
    with open("trainer-log.csv", "a") as log:
        log.write(f"{date.today()},{topic},{score}\n")

print()
print("Total", total, "of", amount * 3)
```

A test run with one question looks like this. The question is random, so yours can be different.

```bash
cd ~/Cybersecurity/Jobs
```
```bash stdin=\n3
python3 trainer.py 1
```
```output varies
[web] What is the difference between 401 and 403?
Answer aloud, then press Enter
24 seconds
Score 0 to 3: 3

Total 3 of 3
```

**4. Try to break it.** Type `5` or `yes` as a score. The program must ask again and not stop. Then ask for 100 questions. It should use only as many as the file has.

**5. Use it.** Do two rounds with five questions. Aim for 20 to 40 seconds for each answer. If you need more than a minute, your answer is too long.

## Recall test

Close all lessons. Answer aloud, or write in a new file with `nano`. Then check.

1. What happens when you open a website? Use DNS, TCP, TLS and HTTP in your answer.
2. What does `chmod 640` allow, and to whom?
3. Name one web attack, its effect and its fix, in under 40 seconds.
4. Why can a model with 97% accuracy still be bad for security?
5. What is indirect prompt injection? Give one example.
6. What do you say when you do not know an answer?

Write down the two answers that were the weakest. Read those lessons again on Monday, before the new one.

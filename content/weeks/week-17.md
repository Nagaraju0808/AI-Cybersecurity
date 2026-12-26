---
week: 17
status: full
intro: "This week you taught a model to read messages, and you finished the first version of Project 1. After the normal 2-hour lesson, use these 3 extra hours to join a model with simple rules."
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

1. Finish any day this week that is not marked as done. Project 1 comes first, because you build on it in Month 7.
2. Open the lessons where your quiz score was 3 or less. Repeat only the practice task.
3. Open your Project 1 page on GitHub. Follow your own README step by step in a new folder. Fix the first step that does not work.

If everything is done and clear, take a break, or start the next day's lesson.

## Weekly challenge

On Day 116 your model missed a dangerous message: “I lost my wallet, can you send money tonight”. The words were too friendly. Build a checker that asks the model **and** a few simple rules, and shows its reasons.

**1. Make a test file first.** Write what you expect for each line before you build anything.

```text file=~/Cybersecurity/AI/new_messages.txt
Your account is blocked. Confirm your password now
Hi, it is Asha. I lost my wallet, can you send money tonight
Free lunch in the lab today
The notes are at http://notes.example.com
See you at the library after class
I know the answer
```

**2. Write the tool yourself first.** Spend at least 45 minutes before you look at the answer. It should:

- read one message on each line
- ask `models/message_model.joblib` for the spam score
- look for signs: a link, a request for a secret, a request for money, pressure
- say “BE CAREFUL” when the model and a rule agree, “LOOK TWICE” when only one of them warns, and “no warning” if neither does
- print each reason

**3. Compare with one answer.** `sys.stdin` reads the lines that you send into the program with `<`.

```python file=~/Cybersecurity/AI/check_message.py
import sys

import joblib

RULES = {
    "it has a link": ["http://", "https://", "www."],
    "it asks for a secret": ["password", "otp", "card number", "bank details"],
    "it asks for money": ["send money", "pay a", "pay the", "gift card"],
    "it puts you under pressure": ["urgent", "now", "tonight", "final notice", "expires"],
}


def check(text, model):
    """Return the spam score of the model and a list of reasons from the rules."""
    spam = list(model.classes_).index("spam")
    score = model.predict_proba([text])[0][spam]
    small = text.lower()
    reasons = [name for name, signs in RULES.items() if any(sign in small for sign in signs)]
    return score, reasons


def advice(score, reasons):
    if score >= 0.5 and reasons:
        return "BE CAREFUL"
    if score >= 0.5 or reasons:
        return "LOOK TWICE"
    return "no warning"


if __name__ == "__main__":
    model = joblib.load("models/message_model.joblib")
    for line in sys.stdin:
        text = line.strip()
        if text:
            score, reasons = check(text, model)
            print(f"{advice(score, reasons):<11} {score:.2f}  {text}")
            for reason in reasons:
                print("             -", reason)
```
```bash
cd ~/Cybersecurity/AI
source ~/Cybersecurity/venv/bin/activate
python3 check_message.py < new_messages.txt
```
```output
BE CAREFUL  0.68  Your account is blocked. Confirm your password now
             - it asks for a secret
             - it puts you under pressure
LOOK TWICE  0.45  Hi, it is Asha. I lost my wallet, can you send money tonight
             - it asks for money
             - it puts you under pressure
no warning  0.48  Free lunch in the lab today
LOOK TWICE  0.45  The notes are at http://notes.example.com
             - it has a link
no warning  0.31  See you at the library after class
LOOK TWICE  0.26  I know the answer
             - it puts you under pressure
```

The message about the wallet now gets a warning, although the model alone called it normal. Two different checks see more than one.

**4. Find the bug.** One answer is silly. Which one, and why? Think for five minutes before you read on.

“I know the answer” is marked as pressure, because the letters `now` are inside `know`. The rule looks for letters, not for words.

**5. Fix it.** Add `import re` at the top, and this function above `check`:

```python
def found(sign, text):
    """True if the sign is in the text, at the beginning of a word."""
    return re.search(r"\b" + re.escape(sign), text) is not None
```

In a search pattern, `\b` means “a word begins or ends here”. Then change `any(sign in small for sign in signs)` to `any(found(sign, small) for sign in signs)`. This is the complete fixed file:

```python file=~/Cybersecurity/AI/check_message.py
import re
import sys

import joblib

RULES = {
    "it has a link": ["http://", "https://", "www."],
    "it asks for a secret": ["password", "otp", "card number", "bank details"],
    "it asks for money": ["send money", "pay a", "pay the", "gift card"],
    "it puts you under pressure": ["urgent", "now", "tonight", "final notice", "expires"],
}


def found(sign, text):
    """True if the sign is in the text, at the beginning of a word."""
    return re.search(r"\b" + re.escape(sign), text) is not None


def check(text, model):
    """Return the spam score of the model and a list of reasons from the rules."""
    spam = list(model.classes_).index("spam")
    score = model.predict_proba([text])[0][spam]
    small = text.lower()
    reasons = [name for name, signs in RULES.items() if any(found(sign, small) for sign in signs)]
    return score, reasons


def advice(score, reasons):
    if score >= 0.5 and reasons:
        return "BE CAREFUL"
    if score >= 0.5 or reasons:
        return "LOOK TWICE"
    return "no warning"


if __name__ == "__main__":
    model = joblib.load("models/message_model.joblib")
    for line in sys.stdin:
        text = line.strip()
        if text:
            score, reasons = check(text, model)
            print(f"{advice(score, reasons):<11} {score:.2f}  {text}")
            for reason in reasons:
                print("             -", reason)
```
```bash
python3 check_message.py < new_messages.txt | tail -4
```
```output
LOOK TWICE  0.45  The notes are at http://notes.example.com
             - it has a link
no warning  0.31  See you at the library after class
no warning  0.26  I know the answer
```

**6. Write the limits.** Six messages are not a real test. The link to the notes still gets “LOOK TWICE”, and a calm message with a new trick gets no warning. So the tool never says “safe”. Write one sentence about what a person should do after each of the three answers.

You are finished when your checker finds the wallet message, and no longer marks `know`.

## Recall test

Close all lessons. Answer aloud, or write in a new file with `nano`. Then check.

1. How does a bag of words turn a sentence into numbers? What is lost?
2. What does TF-IDF do with a word that is in almost every message?
3. Explain attention with your own example.
4. Why does Project 1 save the whole pipeline, and not only the forest?
5. What happens on your alert page when you move the limit from 0.5 to 0.9?
6. Explain to a friend, in two minutes, what Project 1 does, how good it is, and where it fails.

Write down the two answers that were the weakest. Read those lessons again on Monday, before the new one.

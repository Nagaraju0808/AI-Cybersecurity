---
week: 10
status: full
intro: "First do the normal 2-hour lesson. Then use these 3 extra hours to make SQL injection second nature, in both directions: attack and fix."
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

1. Finish any day this week that is not marked as done. The PortSwigger labs on Days 67 to 70 must be solved.
2. Open the lessons where your quiz score was 3 or less. Repeat only the practice task.
3. Read your notes for the week. Add one sentence to any note that is not clear.

This week had two Practitioner labs, on Day 69 and Day 70. If you needed the solution, that is fine. The goal is to understand each step, not to score points. If a step still feels like magic, repeat that lesson's local demo on your own shop.

## Weekly challenge

Build a small tool that tests one search endpoint for SQL injection, the way you tested by hand this week. It joins your Python, the `requests` module and the boolean true/false idea from Day 70. It only tests your own copies on `127.0.0.1:5001`.

The idea: send one request with a condition that is always true, and one with a condition that is always false. If the two replies are different, the input is changing the SQL, which is a sign of injection. If they are the same, the input is treated as plain text.

**1. Write the tool yourself first.** Spend at least 40 minutes before you look at the answer. Call it `sqli_check.py`. It should:

- take a URL
- send `q` with an always-true condition, then with an always-false one
- print the length of each reply
- say "maybe vulnerable" if the lengths differ, else "looks safe"

The two payloads comment out the rest of the query, so the `LIKE` wrapper does not get in the way:

```text
true:  pen' OR '1'='1'-- -
false: pen' AND '1'='2'-- -
```

**2. Compare with one correct answer.**

```python file=~/Cybersecurity/Projects/practice-site/sqli_check.py
import sys
import requests

URL = sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:5001/search"

true_reply = requests.get(URL, params={"q": "pen' OR '1'='1'-- -"}, timeout=5)
false_reply = requests.get(URL, params={"q": "pen' AND '1'='2'-- -"}, timeout=5)

print("always-true condition :", len(true_reply.text), "bytes")
print("always-false condition:", len(false_reply.text), "bytes")

if len(true_reply.text) != len(false_reply.text):
    print("RESULT: maybe vulnerable, the condition changed the reply")
else:
    print("RESULT: looks safe, the input did not change the SQL")
```

**3. Test it against your unsafe copy.** Start it in its own terminal.

```bash server=5001
cd ~/Cybersecurity/Projects/practice-site
source ~/Cybersecurity/venv/bin/activate
python unsafe_app.py
```

In a second terminal:

```bash
cd ~/Cybersecurity/Projects/practice-site
source ~/Cybersecurity/venv/bin/activate
python sqli_check.py
```
```output
always-true condition : 80 bytes
always-false condition: 10 bytes
RESULT: maybe vulnerable, the condition changed the reply
```

Stop the unsafe copy.

```bash stop
```

**4. Test it against your safe copy.** Start `safe_app.py` the same way, then run the tool again. It should say "looks safe". This is the real proof that your fix works.

```bash server=5001
cd ~/Cybersecurity/Projects/practice-site
source ~/Cybersecurity/venv/bin/activate
python safe_app.py
```

```bash
cd ~/Cybersecurity/Projects/practice-site
source ~/Cybersecurity/venv/bin/activate
python sqli_check.py
```
```output
always-true condition : 10 bytes
always-false condition: 10 bytes
RESULT: looks safe, the input did not change the SQL
```

```bash stop
```

**5. One step more.** The word "maybe" matters. A different length is only a hint, not proof. Add a line to your tool that reminds the reader to confirm by hand, as you learned on Day 48. A good tool never claims more than it knows.

**Important:** point this tool only at your own copies on `127.0.0.1:5001`. Never run it against a website you do not own. Even a simple test like this is an attack in the eyes of the law.

## Recall test

Close all lessons. Answer aloud, or write in a new file with `nano`. Then check.

1. What is the one root cause behind every SQL injection attack this week?
2. Write the payload that solves the login bypass lab, and explain each part.
3. In a UNION attack, what two things must you find before you can steal data?
4. What is blind SQL injection, and what signal did the Day 70 lab use?
5. Write the safe version of a search query in Python, with a `?`.
6. How do you prove that a fix for SQL injection really works?

Write down the two answers that were the weakest. Read those lessons again on Monday, before the new one.

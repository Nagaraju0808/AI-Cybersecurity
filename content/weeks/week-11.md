---
week: 11
status: full
intro: "Sunday is your 5-hour day. First do the normal 2-hour lesson. Then use these 3 extra hours to make your XSS fixes stick."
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

1. Finish any day this week that is not marked as done. Day 78 is the most important one, because it has the fix.
2. Open the lessons where your quiz score was 3 or less. Repeat only the practice task.
3. Read `xss-notes.md`. For each lab, check that you wrote what was unsafe, why, and how to fix it.

If everything is done and clear, take a break, or start the next day's lesson.

## Weekly challenge

Build a page checker for your own site. It joins the encoding check from Day 74 and the headers from Day 78. It sends one harmless text, and it works only with your own computer.

**1. Write the tool yourself first.** Spend at least 40 minutes before you look at the answer. It should:

- take a path such as `/after` and the name of a field such as `q`
- send the text `<b>check</b>` in that field to `http://127.0.0.1:5000`
- say if the page shows the text in its encoded form
- say if the reply has a policy without `unsafe-inline`, and the `nosniff` header

The address of the server is fixed in the code. So the tool cannot be used on another site by mistake.

**2. Compare with one correct answer.**

```python file=~/Cybersecurity/Projects/practice-site/page_check.py
import sys
import requests
from markupsafe import escape

SITE = "http://127.0.0.1:5000"
TEXT = "<b>check</b>"

path, field = sys.argv[1], sys.argv[2]
reply = requests.get(SITE + path, params={field: TEXT}, timeout=5)
policy = reply.headers.get("Content-Security-Policy", "")

checks = {
    "page answers": reply.status_code == 200,
    "text is encoded": str(escape(TEXT)) in reply.text and TEXT not in reply.text,
    "policy is set": "default-src" in policy or "script-src" in policy,
    "no unsafe-inline": policy != "" and "unsafe-inline" not in policy,
    "nosniff is set": reply.headers.get("X-Content-Type-Options") == "nosniff",
}
for name, good in checks.items():
    print("pass" if good else "FAIL", "-", name)
print(sum(checks.values()), "of", len(checks), "passed")
```

**3. Check the fixed page from Day 78.** Start it in a second terminal, with the `venv` active:

```bash
source ~/Cybersecurity/venv/bin/activate
cd ~/Cybersecurity/Projects/practice-site
```
```bash server=5000
python xss_fix.py
```
```bash
python page_check.py /after q
```
```output
pass - page answers
pass - text is encoded
pass - policy is set
pass - no unsafe-inline
pass - nosniff is set
5 of 5 passed
```

Stop the app with Ctrl + C.

```bash stop
# Ctrl + C in the second terminal
```

**4. Check your real practice site.** Start `python app.py`, and run `python page_check.py /search q`. If you did step 5 of Day 78, you see five passes. If not, three lines fail, because the headers are missing. Add them, and check again.

**5. Write down one limit of your tool.** For example, it does not run JavaScript, so it cannot find the problem from Day 76.

## Recall test

Close all lessons. Answer aloud, or write in a new file with `nano`. Then check.

1. Explain XSS in two sentences to a person who does not study computers.
2. What is the difference between reflected, stored and DOM XSS?
3. Why do you encode text when you show it, and not when you save it?
4. Why does a link need a check that a heading does not need?
5. What does `|safe` do in Jinja, and why is the name confusing?
6. If a site has a strict Content Security Policy, why must it still encode its output?

Write down the two answers that were the weakest. Read those lessons again on Monday, before the new one.

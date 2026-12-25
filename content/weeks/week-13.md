---
week: 13
status: full
intro: "You finished a complete security review. Use these 3 extra hours to close gaps and to build a tool that shows if a fix works."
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

1. Finish any day this week that is not marked as done. The report from Day 93 comes first, because other people will see it.
2. Open the lessons where your quiz score was 3 or less. Repeat only the practice task.
3. Read `findings.md` once more. Each finding needs a proof that another person can repeat.

If everything is done and clear, take a break, or start the next day's lesson.

## Weekly challenge

Build a retest tool. A developer says “it is fixed”, and your tool checks it. It joins your findings, your status codes and your Python. It sends only harmless requests to your own copy at `http://localhost:3000`.

Start Juice Shop as on Day 87. Then go to your folder:

```bash
source ~/Cybersecurity/venv/bin/activate
cd ~/Cybersecurity/Projects/juice-shop-test
```

**1. Plan the checks.** You can check four points with simple requests:

| Point | Request | Safe result |
| --- | --- | --- |
| F1 | search for `O'Brien` | 200 |
| F6 | order history, logged out | 401 |
| F4 | cards with an old token, after logout | 401 |
| Good result | wallet, logged out | 401 |

F2, F3 and F5 need the browser, so you check them by hand.

**2. Write the tool yourself first.** Spend at least 40 minutes before you look at the answer. It should:

- use `requests`, with a time limit for each request
- make a test account and log in
- compare each status code with the safe one
- print `ok` or `still open` for each point
- stop with a clear message if Juice Shop does not run

**3. Compare with one correct answer.**

```python file=~/Cybersecurity/Projects/juice-shop-test/retest.py
import requests

BASE = "http://localhost:3000"
USER = {"email": "retest@example.com", "password": "fake-pass-1"}

def status(path, **options):
    return requests.get(BASE + path, timeout=10, **options).status_code

def log_in():
    new = USER | {"passwordRepeat": USER["password"],
                  "securityQuestion": {"id": 1}, "securityAnswer": "made up"}
    requests.post(BASE + "/api/Users/", json=new, timeout=10)
    reply = requests.post(BASE + "/rest/user/login", json=USER, timeout=10)
    reply.raise_for_status()
    token = reply.json()["authentication"]["token"]
    return {"Authorization": "Bearer " + token}

try:
    login = log_in()
    status("/rest/saveLoginIp", headers=login)  # the app sends this at logout
    checks = [
        ("F1 search with apostrophe", 200,
         status("/rest/products/search", params={"q": "O'Brien"})),
        ("F6 orders, logged out", 401, status("/rest/order-history")),
        ("F4 old token after logout", 401, status("/api/Cards", headers=login)),
        ("Good: wallet, logged out", 401, status("/rest/wallet/balance")),
    ]
except requests.ConnectionError:
    raise SystemExit("Juice Shop does not answer. Start the container first.")

still_open = 0
for name, safe, seen in checks:
    result = "ok" if seen == safe else "still open"
    still_open += seen != safe
    print(f"{name:<27} safe {safe}  seen {seen}  {result}")
print(still_open, "of", len(checks), "points are still open")
```
```bash
python3 retest.py
```
```output varies
F1 search with apostrophe   safe 200  seen 500  still open
F6 orders, logged out       safe 401  seen 500  still open
F4 old token after logout   safe 401  seen 200  still open
Good: wallet, logged out    safe 401  seen 401  ok
3 of 4 points are still open
```

This is the result for version 20.5.0. Nobody fixed the training app, so three points stay open. That is correct.

**4. Think about the limits.** A status code is a small proof. For example, F1 would also show 200 if the app only hid the error. Write two sentences: what does your tool prove, and what must a person still check?

You are finished when the tool gives a result for all four points, and stops with a clear message when the container is off.

## Recall test

Close all lessons. Answer aloud, or write in a new file with `nano`. Then check.

1. Which questions does a test plan answer, and why does permission come first?
2. What are the four lists of an app map?
3. What does an error after the name `O'Brien` prove, and what does it not prove?
4. Why is it not enough when only the browser forgets a token at logout?
5. A fix hides an error message. Why may the weakness still be there?
6. Which parts does a report have, and who reads each one?

Write down the two answers that were the weakest. Read those lessons again on Monday, before the new one.

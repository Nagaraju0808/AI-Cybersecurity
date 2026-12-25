---
week: 12
status: full
intro: "Sunday is your 5-hour day. First do the normal 2-hour lesson. Then use these 3 extra hours to join your login, access and API work."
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

1. Finish any day this week that is not marked as done. Next week needs your notes from Days 82 and 85.
2. Open the lessons where your quiz score was 3 or less. Repeat only the practice task.
3. Read your three checklists: XSS, cookies and API. Make each unclear line into something that you can test.

If everything is done and clear, take a break, or start the next day's lesson.

## Weekly challenge

On Day 80 you built a guard that counts wrong tries. On Day 81 you built a login. They do not know each other yet. Join them, and prove it with a test.

**1. Plan it on paper.** Answer these questions first:

- When must the guard be asked: before or after the password check?
- Which reply shows that the login failed? Which one shows that it worked?
- Which status code tells a caller to wait? It is 429, “Too Many Requests”.

**2. Write it yourself first.** Spend at least 40 minutes. You do not need to change `login_app.py`. Import its `app`, and add one function before each request and one after it.

**3. Compare with one correct answer.**

```python file=~/Cybersecurity/Projects/practice-site/guarded_login.py
from flask import request
from login_app import app
from login_guard import LoginGuard

guard = LoginGuard(tries=5, wait=60)


def is_login():
    return request.path == "/login" and request.method == "POST"


def key():
    return request.form.get("username", "")[:50].lower()


@app.before_request
def ask_guard():
    if is_login() and not guard.allowed(key()):
        return "Too many tries. Wait one minute.\n", 429


@app.after_request
def tell_guard(response):
    if is_login() and response.status_code == 401:
        guard.failed(key())
    if is_login() and response.status_code == 302:
        guard.passed(key())
    return response


if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5000)
```

**4. Test it.** The test changes the guard's clock, so you do not wait for a real minute. Save it as `test_guarded.py`:

```python file=~/Cybersecurity/Projects/practice-site/test_guarded.py
from guarded_login import app, guard

now = 0
guard.clock = lambda: now


def login(password):
    form = {"username": "asha", "password": password}
    return app.test_client().post("/login", data=form)


print("5 wrong tries:  ", [login("wrong").status_code for _ in range(5)])
print("then correct:   ", login("fake-pass-1").status_code)
now = 61
reply = login("fake-pass-1")
print("after the wait: ", reply.status_code)
cookie = reply.headers["Set-Cookie"]
print("HttpOnly:", "HttpOnly" in cookie, " SameSite:", "SameSite=Lax" in cookie)
```
```bash
source ~/Cybersecurity/venv/bin/activate
cd ~/Cybersecurity/Projects/practice-site
python test_guarded.py
```
```output
5 wrong tries:   [401, 401, 401, 401, 401]
then correct:    429
after the wait:  302
HttpOnly: True  SameSite: True
```

Read the second line. During the wait, even the correct password gets 429. The guard is asked first, so a guess learns nothing.

**5. Think about the weak side.** A stranger can type wrong passwords for Asha again and again. Then Asha must wait too. Write two sentences: how would you make this better? Hint: look again at what Day 80 says about names and network addresses.

**6. Save your work in Git.** Commit the four files with a clear message. First check that no real password or token is in them.

## Recall test

Close all lessons. Answer aloud, or write in a new file with `nano`. Then check.

1. What is the difference between authentication and authorization?
2. Name the four cookie settings from Day 81, and what each one helps against.
3. Asha opens Ravi's order by changing a number. What is the name of this weakness, and which line of code fixes it?
4. How does a CSRF token work, and why can another site not use it?
5. When does an API answer with 400, 401, 403 and 404?
6. Name three risks from the OWASP API Security Top 10, with one example each.

Write down the two answers that were the weakest. Read those lessons again on Monday, before the new one.

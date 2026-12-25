---
week: 3
status: full
intro: "You have attacked training labs. Now use these 3 extra hours to defend: you find and fix three weaknesses in a small site of your own."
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
3. Solve one lab from this week again, without the solution. If you need a hint, write down which one.

If your report from Day 21 has empty parts, complete it now. It is the most useful result of this week.

If everything is done and clear, take a break, or start the next day's lesson.

## Weekly challenge

This guest book has three weaknesses from this week. Find them, fix them, and prove the fix with a test. It runs only on your own machine.

**1. Make the weak site** with `nano guestbook.py`:

```python file=~/Cybersecurity/Python/scripts/guestbook.py
from http.server import BaseHTTPRequestHandler, HTTPServer
from urllib.parse import parse_qs, urlparse

NOTES = []

class Site(BaseHTTPRequestHandler):
    def do_GET(self):
        url = urlparse(self.path)
        data = parse_qs(url.query)
        code, page = 200, ""
        if url.path == "/add":
            NOTES.append(data.get("text", [""])[0])
            page = "Saved"
        elif url.path == "/notes":
            for note in NOTES:
                page += "<p>" + note + "</p>"
        elif url.path == "/admin":
            page = "Admin page"
        else:
            code, page = 404, "No such page"
        self.send_response(code)
        self.send_header("Set-Cookie", "session=1")
        self.end_headers()
        self.wfile.write(page.encode())

HTTPServer(("127.0.0.1", 8000), Site).serve_forever()
```

**2. Make the test** with `nano test_guestbook.py`:

```python file=~/Cybersecurity/Python/scripts/test_guestbook.py
from urllib.error import HTTPError
from urllib.parse import quote
from urllib.request import urlopen

SITE = "http://127.0.0.1:8000"

def get(path):
    try:
        reply = urlopen(SITE + path, timeout=3)
    except HTTPError as error:
        reply = error
    return reply.status, reply.headers["Set-Cookie"], reply.read().decode()

def show(name, good):
    print("PASS" if good else "FAIL", name)

get("/add?text=" + quote("<script>alert(1)</script>"))
show("notes are encoded", "<script>" not in get("/notes")[2])
show("admin page is closed", get("/admin")[0] == 403)
cookie = get("/notes")[1]
show("cookie is safe", "HttpOnly" in cookie and "session=1;" not in cookie + ";")
```

**3. Run the site** in a second terminal, and the test in the first one:

```bash server=8000
cd ~/Cybersecurity/Python/scripts
python3 guestbook.py
```

```bash
cd ~/Cybersecurity/Python/scripts
python3 test_guestbook.py
```
```output
FAIL notes are encoded
FAIL admin page is closed
FAIL cookie is safe
```

```bash stop
# press Ctrl + C in the second terminal
```

**4. Fix the site yourself.** Copy it to `guestbook_fixed.py` and change only that copy. Hints: Day 19 has the function for the notes. Day 20 has the rule "deny by default" and the way to make a random value. Spend at least 45 minutes.

**5. Compare.** These are the four changed places in one correct answer:

| Place | Weak | Fixed |
| --- | --- | --- |
| Top of the file | nothing | `import html, secrets` |
| Notes | `note` | `html.escape(note)` |
| Admin | `page = "Admin page"` | `code, page = 403, "Not allowed"` |
| Cookie | `"session=1"` | `"session=" + secrets.token_hex(16) + "; HttpOnly; SameSite=Lax"` |

There is no login yet, so nobody can be an admin. Closing the page is the honest answer.

This command makes the same four changes in a copy, so that you can test our answer too:

```bash
python3 - <<'END'
text = open("guestbook.py").read()
text = "import html, secrets\n" + text
text = text.replace('"<p>" + note', '"<p>" + html.escape(note)')
text = text.replace('page = "Admin page"', 'code, page = 403, "Not allowed"')
text = text.replace('"session=1"', '"session=" + secrets.token_hex(16) + "; HttpOnly; SameSite=Lax"')
open("guestbook_answer.py", "w").write(text)
END
```

```bash server=8000
python3 guestbook_answer.py
```
```bash
python3 test_guestbook.py
```
```output
PASS notes are encoded
PASS admin page is closed
PASS cookie is safe
```

```bash stop
# press Ctrl + C in the second terminal
```

**6. One weakness is still there.** Adding a note with GET changes data through a simple link. Which method should it use, and why? Write two sentences.

## Recall test

Close all lessons. Answer aloud, or write in a new file with `nano`. Then check.

1. What must you have before you test any system? Name two things.
2. Name the four parts of an HTTP request.
3. Why can a tester change a request that the page would never send?
4. SQL injection and XSS have the same root. What is it?
5. What is the difference between authentication and access control? Give one example of each going wrong.
6. Which six parts belong to a good finding?

Write down the two answers that were the weakest. Read those lessons again on Monday, before the new one.

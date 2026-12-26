---
week: 30
status: outline
intro: "This week you made your work visible: a profile page, clean projects, three videos and a blog post. After the normal 2-hour lesson, use these 3 extra hours to build one start page for everything."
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

1. Finish any day this week that is not marked as done. The search for secrets on Day 207 comes first, because your projects are public now.
2. Do the README test with a real person, if nobody had time on Day 208.
3. Open the lessons where your quiz score was 3 or less. Repeat only the practice task.
4. Look at your job tracker for ten minutes. Add a good opening if you see one.

If everything is done and clear, take a break. You have finished seven of eight months.

## Weekly challenge

A recruiter gets one link from you. Build a small web page that shows your three projects, your main numbers and your links. A Python program makes the page from one data file. So when a number changes, you change it in one place.

**1. Draw the page first.** Ten minutes with paper. What does a visitor see without scrolling, on a phone?

**2. Write the program yourself first.** Spend at least 60 minutes before you look at the answer. It should:

- read the projects from a JSON file: name, one sentence, one result, one limit, and a link
- refuse a project without a limit, and a link that does not start with `https://`
- put every text through `escape`, as in your reports
- write one HTML file that is easy to read on a phone and needs no script

**3. Compare with one answer.** First the data. Put your own user name in the place of `YOUR-NAME`:

```json file=~/Cybersecurity/Projects/startpage/projects.json
{
  "name": "Asha",
  "goal": "I am looking for a first job in security analysis or AI security testing.",
  "projects": [
    {"name": "Network alert page",
     "about": "Shows which network connections a person should check first.",
     "result": "Found 466 of 467 attacks in the test data, with 10 false alarms in 1,739 normal records.",
     "limit": "Found only 1 of 41 attacks when the type was new for the model.",
     "link": "https://github.com/YOUR-NAME/project1-ids"},
    {"name": "AI red team testing tool",
     "about": "Tests my own local chatbots with 34 harmless prompts and writes a report.",
     "result": "Failed attack tests went from 19 of 22 to 0 after the secret was removed.",
     "limit": "One small model and my own prompts. A pass does not prove that a bot is safe.",
     "link": "https://github.com/YOUR-NAME/project2-redteam"},
    {"name": "AI helper for scan results",
     "about": "Explains Nmap and ZAP findings in simple English on my own computer.",
     "result": "9 of 18 checked AI sentences were right after I changed the prompt.",
     "limit": "A person must check each sentence.",
     "link": "https://github.com/YOUR-NAME/project3-scan-helper"}
  ]
}
```

Then the program:

```python file=~/Cybersecurity/Projects/startpage/make_page.py
"""Make one start page from projects.json."""
import json
import sys
from html import escape
from pathlib import Path

HERE = Path(__file__).resolve().parent
STYLE = """
body { font-family: sans-serif; max-width: 700px; margin: 2em auto; padding: 0 1em; line-height: 1.5; color: #222; }
section { border-top: 1px solid #bbb; padding: 0.5em 0; }
a { color: #0b57a4; }
"""


def check(project):
    """Stop if a part is missing or the link is not safe."""
    for part in ("name", "about", "result", "limit", "link"):
        if not project.get(part, "").strip():
            sys.exit(f"{project.get('name', 'A project')}: the part '{part}' is missing.")
    if not project["link"].startswith("https://"):
        sys.exit(f"{project['name']}: the link must start with https://")


def build(data):
    page = '<!doctype html>\n<html lang="en"><head><meta charset="utf-8">\n'
    page += '<meta name="viewport" content="width=device-width, initial-scale=1">\n'
    page += f"<title>{escape(data['name'])}: projects</title><style>{STYLE}</style></head><body>\n"
    page += f"<h1>{escape(data['name'])}</h1>\n<p>{escape(data['goal'])}</p>\n"
    for project in data["projects"]:
        check(project)
        safe = {part: escape(text) for part, text in project.items()}
        page += f"<section><h2><a href=\"{safe['link']}\">{safe['name']}</a></h2>\n<p>{safe['about']}</p>\n"
        page += f"<p><b>Result:</b> {safe['result']}</p>\n<p><b>Limit:</b> {safe['limit']}</p></section>\n"
    return page + "</body></html>\n"


if __name__ == "__main__":
    data = json.loads((HERE / "projects.json").read_text())
    (HERE / "index.html").write_text(build(data))
    print("Saved index.html with", len(data["projects"]), "projects")
```
```bash
cd ~/Cybersecurity/Projects/startpage
python3 make_page.py
grep -c "<section>" index.html
```
```output
Saved index.html with 3 projects
3
```

**4. Test the two rules.** A page without a limit, or with a dangerous link, must not be made:

```bash
python3 -c "
from make_page import check
check({'name': 'Test', 'about': 'a', 'result': 'r', 'limit': 'l', 'link': 'javascript:alert(1)'})"
```
```output
Test: the link must start with https://
```

**5. Look at it.** Open `index.html` in Firefox, and make the window as small as a phone. Can you read everything without moving the page to the side?

**6. Improve it.** Choose one idea: add the links to your videos, add your blog post, or put the page online with GitHub Pages. Check it with your secret scan before you publish it.

## Recall test

Close all lessons. Answer aloud, or write in a new file with `nano`. Then check.

1. Which three questions must a profile page answer in 30 seconds?
2. Why is a deleted key still in a Git project, and what do you do first?
3. Why do you not help the person who tests your README?
4. How many words fit into a video of 2 minutes, and why do you use fewer?
5. Where do you write the limits of a result in a blog post, and why there?
6. Explain to a friend, in two minutes, all three projects with one number and one limit each.

Write down the two answers that were the weakest. Read those lessons again on Monday, before the new one.

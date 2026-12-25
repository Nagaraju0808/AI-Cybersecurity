---
week: 9
status: full
intro: "First do the normal 2-hour lesson. Then use these 3 extra hours to make your web tools feel easy."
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
3. Read your notes for the week. Add one sentence to any note that is not clear.

This week, one thing matters more than the rest: you must be able to send a request to Repeater without looking at a guide. Weeks 10 to 12 need it almost every day. If you are slow, repeat Day 61.

## Weekly challenge

Build a tool that reads a ZAP result file and prints a short table for a busy reader. It joins the practice site, ZAP and Python. Scan only your own site on `127.0.0.1:5000`.

**1. Start the site.**

```bash server=5000
cd ~/Cybersecurity/Projects/practice-site
source ~/Cybersecurity/venv/bin/activate
python app.py
```

**2. Make a JSON report.** Use a second terminal. The ending `.json` tells ZAP which format to write. This takes about a minute.

```bash quiet
zaproxy -cmd -quickurl http://127.0.0.1:5000 -quickout ~/Cybersecurity/Lab/scans/zap-report.json
```

**3. Stop the site** with Ctrl + C.

```bash stop
```

**4. Write the tool yourself first.** Spend at least 40 minutes before you look at the answer. Call it `zap_table.py`. It should:

- read the JSON file
- print the risk and the name of each alert
- put the highest risk first
- print the total at the end

The file has this shape. `riskcode` is text: `"3"` is High, `"2"` Medium, `"1"` Low and `"0"` Informational.

```text
site  (a list)
  alerts  (a list)
    alert      the name
    riskcode   "0" to "3"
    count      how many places
```

**5. Compare with one correct answer.**

```python file=~/Cybersecurity/Projects/security-toolkit/zap_table.py
import json
import sys

RISKS = {"3": "High", "2": "Medium", "1": "Low", "0": "Informational"}

if len(sys.argv) != 2:
    sys.exit("Use: python zap_table.py report.json")

with open(sys.argv[1]) as file:
    report = json.load(file)

alerts = []
for site in report["site"]:
    for item in site["alerts"]:
        alerts.append((item["riskcode"], item["alert"], item["count"]))

alerts.sort(reverse=True)
for code, name, count in alerts:
    print(f"{RISKS[code]:<14} {name} ({count} places)")
print("Total alerts:", len(alerts))
```
```bash
cd ~/Cybersecurity/Projects/security-toolkit
python zap_table.py ~/Cybersecurity/Lab/scans/zap-report.json
```
```output varies
Medium         Missing Anti-clickjacking Header (2 places)
Medium         Content Security Policy (CSP) Header Not Set (4 places)
Low            X-Content-Type-Options Header Missing (3 places)
Low            Server Leaks Version Information via "Server" HTTP Response Header Field (5 places)
Total alerts: 4
```

The number of places can change a little from scan to scan. The names should be the ones you saw on Day 63.

**6. Test the mistake.** A good tool explains wrong use.

```bash
python zap_table.py
```
```output
Use: python zap_table.py report.json
```

**7. One step more.** Add an option to show only Medium and High. You used `argparse` on Day 56.

## Recall test

Close all lessons. Answer aloud, or write in a new file with `nano`. Then check.

1. Follow the word `pen` from the search box to the database and back. Name each step.
2. What is the difference between Intercept and HTTP history?
3. Why do you send a baseline request before you change anything?
4. A friend says “My cookie is safe, it is Base64”. What do you answer?
5. What does an active scan do that a passive scan does not? Why does it need permission?
6. Name five risks from the OWASP Top 10:2025, with one example each.

Write down the two answers that were the weakest. Read those lessons again on Monday, before the new one.

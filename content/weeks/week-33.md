---
week: 33
status: full
intro: "Sunday is your 5-hour day. First do the normal 2-hour lesson. Then use these 3 extra hours to build a tool that checks your security reports before a person reads them."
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
2. Finish the report from Day 231 if the clock stopped you. Write next to each new part that you added it after the 90 minutes.
3. Repair the feedback points that did not fit into Day 233.

If everything is done, take a real break today. Interviews need a rested head.

## Weekly challenge

In a practical test you write under time pressure, and it is easy to forget one line. Build a tool that reads a report and tells you what is missing. It joins your report from Day 231 with files, functions and loops in Python. It checks the form only. If a finding is true, only you can know.

**1. Make a small test report** with two mistakes in it. The second finding has no fix, and its proof is empty.

```text file=~/Cybersecurity/Lab/day231/example-report.md
# Security check of a lab machine
## Summary
One critical problem was found.
## Scope
Target: 192.168.56.101 (own lab machine)
## Findings
### 1. Root shell without a login
- Severity: Critical
- Place: TCP port 1524
- Proof: nc shows a root prompt
- Effect: full control
- Fix: remove the service
- Status: confirmed
### 2. Anonymous FTP
- Severity: Medium
- Place: TCP port 21
- Proof:
- Effect: strangers can read files
- Status: confirmed
```

**2. Write the checker yourself first.** Spend at least 40 minutes before you look at the answer. It should:

- take the file name from the command line
- check that the parts Summary, Scope and Findings are there
- for each finding, name every line that is missing or empty
- print a clear last line: ready, or how many problems

Plan: go through the lines one by one. A line that starts with `### ` begins a new finding. A line that starts with `- ` belongs to the current finding.

**3. Compare with one correct answer.**

```python file=~/Cybersecurity/Lab/day231/check_report.py
import sys

PARTS = ["Summary", "Scope", "Findings"]
FIELDS = ["Severity", "Place", "Proof", "Effect", "Fix", "Status"]

parts = []
findings = {}
current = None
with open(sys.argv[1]) as file:
    for line in file:
        line = line.strip()
        if line.startswith("### "):
            current = line[4:]
            findings[current] = {}
        elif line.startswith("## "):
            parts.append(line[3:])
            current = None
        elif line.startswith("- ") and ":" in line and current:
            name, value = line[2:].split(":", 1)
            findings[current][name.strip()] = value.strip()

problems = 0
for part in PARTS:
    if part not in parts:
        print("Missing part:", part)
        problems = problems + 1
for title, fields in findings.items():
    for field in FIELDS:
        if not fields.get(field):
            print(f"{title}: {field} is missing or empty")
            problems = problems + 1

print("Findings:", len(findings))
print("Ready to read once more" if problems == 0 else f"Problems: {problems}")
```
```bash
cd ~/Cybersecurity/Lab/day231
python3 check_report.py example-report.md
```
```output
2. Anonymous FTP: Proof is missing or empty
2. Anonymous FTP: Fix is missing or empty
Findings: 2
Problems: 2
```

**4. Run it on your own `report.md`.** Correct what it finds.

**5. Add one check of your own.** Two ideas: warn when a finding still contains `[`, or warn when the severity word is not Critical, High, Medium or Low.

## Recall test

Close all lessons. Answer aloud, or write in a new file with `nano`. Then check.

1. What are the four points of your 60-second introduction?
2. Explain Project 1 in 60 seconds, with one result and one limit.
3. What is the difference between “possible” and “confirmed” in a report?
4. What are the four steps for a scenario question?
5. What do you answer when HR asks for your expected salary?
6. Name three things to check before you accept an offer.

Write down the two answers that were the weakest. Read those lessons again on Monday, before the new one.

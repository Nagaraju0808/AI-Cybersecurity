---
week: 31
status: full
intro: "Sunday is your 5-hour day. First do the normal 2-hour lesson. Then use these 3 extra hours to finish your job papers and to build a small tool that compares a post with your resume."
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
2. Finish the three applications from Day 219, if you did not find enough good posts.
3. Open your resume, GitHub and LinkedIn side by side. Correct any fact that does not match.

If everything is done and clear, take a break. Rest helps you more than a fourth version of your resume.

## Weekly challenge

Build a tool that compares one job post with your resume. It joins your skill counter from Day 213 with your two resume versions. It shows which asked skills are already in your resume, and which are missing.

A missing skill has two possible meanings. Perhaps you have the skill and forgot to write it. Or you do not have it yet. The tool cannot know. **Add a skill only if you can explain it and show it.**

**1. Make a small made-up resume for the test.**

```text file=~/Cybersecurity/Jobs/example-resume.txt
Skills: Linux, Python, Nmap, Burp Suite, OWASP Top 10, Git
Projects: AI helper for scan results
```

**2. Write the tool yourself first.** Spend at least 40 minutes before you look at the answer. It should:

- take two file names: the post and the resume
- use the same skill search as `count_skills.py`
- print the skills that are in both, and the skills that are only in the post
- print how many of the asked skills are in the resume

A function helps, because you search two texts in the same way.

**3. Compare with one correct answer.**

```python file=~/Cybersecurity/Jobs/match.py
import re
import sys

SKILLS = ["Linux", "networking", "Python", "SQL", "Nmap", "Burp Suite",
          "OWASP", "SIEM", "log analysis", "report", "machine learning"]

def find_skills(path):
    with open(path) as file:
        text = file.read()
    found = []
    for skill in SKILLS:
        pattern = r"(?<!\w)" + re.escape(skill) + r"s?(?!\w)"
        if re.search(pattern, text, re.IGNORECASE):
            found.append(skill)
    return found

asked = find_skills(sys.argv[1])
have = find_skills(sys.argv[2])
both = [skill for skill in asked if skill in have]
missing = [skill for skill in asked if skill not in have]

print(f"In your resume: {len(both)} of {len(asked)} asked skills")
print("Match:  ", ", ".join(both) or "none")
print("Missing:", ", ".join(missing) or "none")
```
```bash
cd ~/Cybersecurity/Jobs
python3 match.py practice-posts/post-01.txt example-resume.txt
python3 match.py practice-posts/post-02.txt example-resume.txt
```
```output
In your resume: 5 of 6 asked skills
Match:   Linux, Python, Nmap, Burp Suite, OWASP
Missing: report
In your resume: 2 of 6 asked skills
Match:   Linux, Python
Missing: networking, SIEM, log analysis, report
```

**4. Use it on your real files.** Paste the text of your tester resume into `tester.txt`. Compare it with three posts. Do the same with your analyst version. For each missing skill write one word: `forgot` or `learn`.

**5. Think about the limit.** The tool looks for exact words. It does not know that “Wireshark” is part of networking. A post with a low score can still be a good job for you, so you make the final decision.

## Recall test

Close all lessons. Answer aloud, or write in a new file with `nano`. Then check.

1. What are the three parts of a strong project point?
2. Which personal details do not belong in a resume, and why?
3. What may change between your tester and analyst versions, and what may not?
4. What are the four steps of a cover note?
5. Name three signs that a job offer is a scam.
6. Say your best project point aloud. Which file shows that it is true?

Write down the two answers that were the weakest. Read those lessons again on Monday, before the new one.

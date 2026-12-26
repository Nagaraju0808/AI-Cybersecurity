---
week: 29
status: full
intro: "This week you built a tool that uses AI and does not trust it. After the normal 2-hour lesson, use these 3 extra hours to compare two scans with the reader that you wrote."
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

1. Finish any day this week that is not marked as done. The checks by hand from Day 202 come first, because your README needs those numbers.
2. Open the lessons where your quiz score was 3 or less. Repeat only the practice task.
3. Check three more findings from your scan by hand, and add them to your list.
4. Look at your job tracker for ten minutes. Add an opening if you see a good one, and close the ones that have ended.

If everything is done and clear, take a break, or start the next day's lesson.

## Weekly challenge

On Day 50 you closed services and scanned again. You compared the two scans by eye. Build a tool that does this: it reads two Nmap XML files and says what is new, what is gone and what changed. This job needs no AI. A normal program gives the same right answer each time.

**1. Make two small scan files.** They are made up, so you know the right answer before you start. The first is “before”:

```xml file=~/Cybersecurity/Projects/project3-scan-helper/tests/before.xml
<nmaprun><host><address addr="192.168.56.101" addrtype="ipv4"/><ports>
<port protocol="tcp" portid="22"><state state="open"/><service name="ssh" product="OpenSSH" version="4.7p1"/></port>
<port protocol="tcp" portid="23"><state state="open"/><service name="telnet" product="Linux telnetd"/></port>
<port protocol="tcp" portid="80"><state state="open"/><service name="http" product="Apache httpd" version="2.2.8"/></port>
</ports></host></nmaprun>
```

The second is “after”. Telnet is closed, Apache is newer, and a database is open that was not there before:

```xml file=~/Cybersecurity/Projects/project3-scan-helper/tests/after.xml
<nmaprun><host><address addr="192.168.56.101" addrtype="ipv4"/><ports>
<port protocol="tcp" portid="22"><state state="open"/><service name="ssh" product="OpenSSH" version="4.7p1"/></port>
<port protocol="tcp" portid="23"><state state="closed"/><service name="telnet"/></port>
<port protocol="tcp" portid="80"><state state="open"/><service name="http" product="Apache httpd" version="2.4.66"/></port>
<port protocol="tcp" portid="3306"><state state="open"/><service name="mysql" product="MySQL"/></port>
</ports></host></nmaprun>
```

**2. Write the tool yourself first.** Spend at least 45 minutes before you look at the answer. It should:

- use `read_nmap` from your `reader.py`
- make a dictionary for each scan: the key is host and port, the value is the program with its version
- print `NEW`, `GONE` and `CHANGED` lines, and count the ports that are the same

A help: `set(a) - set(b)` gives the keys that are only in `a`. `set(a) & set(b)` gives the keys that are in both.

**3. Compare with one answer.**

```python file=~/Cybersecurity/Projects/project3-scan-helper/compare.py
import sys

from reader import read_nmap


def ports(path):
    """Return a dictionary: (host, port) and what runs there."""
    return {(f["host"], f["place"]): f["name"] + ", " + f["detail"] for f in read_nmap(path)}


before = ports(sys.argv[1])
after = ports(sys.argv[2])

for key in sorted(set(after) - set(before)):
    print("NEW     ", key[1], after[key])
for key in sorted(set(before) - set(after)):
    print("GONE    ", key[1], before[key])

both = set(before) & set(after)
changed = [key for key in sorted(both) if before[key] != after[key]]
for key in changed:
    print("CHANGED ", key[1], before[key], "->", after[key])
print("Same:", len(both) - len(changed))
```
```bash
cd ~/Cybersecurity/Projects/project3-scan-helper
source ~/Cybersecurity/venv/bin/activate
python3 compare.py tests/before.xml tests/after.xml
```
```output
NEW      3306/tcp mysql, MySQL
GONE     23/tcp telnet, Linux telnetd
CHANGED  80/tcp http, Apache httpd 2.2.8 -> http, Apache httpd 2.4.66
Same: 1
```

The new database port is the most interesting line. Somebody repaired two things and opened a third one. A person who only looks at the repaired ports would miss it.

**4. Test it with a file against itself.** What must the answer be?

```bash
python3 compare.py scans/full.xml scans/full.xml
```
```output varies
Same: 25
```

**5. Use it on real scans.** If you still have the scans from before and after Day 50 as XML, compare them. “GONE” does not prove that a service was removed. A firewall can hide it, or the machine was off. Write how you would check this.

**6. Save the tool in Git.** Without this step, your project has unsaved changes, and the check on Day 212 will tell you so.

```bash quiet
cd ~/Cybersecurity/Projects/project3-scan-helper
git add compare.py tests/before.xml tests/after.xml
git commit -m "Add a tool that compares two scans"
```

## Recall test

Close all lessons. Answer aloud, or write in a new file with `nano`. Then check.

1. Which jobs does the AI have in Project 3, and which jobs does it never get?
2. Why can a scan file contain text that attacks your tool?
3. Name the five walls from Day 203. Which one can you trust the most, and why?
4. What is the difference between the right shape and the right content of a reply?
5. What makes a source “trusted” when you check an AI answer?
6. Explain to a friend, in one minute, why your report has a red box.

Write down the two answers that were the weakest. Read those lessons again on Monday, before the new one.

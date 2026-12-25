---
week: 6
status: full
intro: "Sunday is your 5-hour day. First do the normal 2-hour lesson. Then use these 3 extra hours to build a tool that shows what changed between two scans."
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
3. Check that `Lab/scans/full.nmap` and `Lab/scans/full.xml` exist. You need them today and in Weeks 7 and 8.

Then look at your lab once more. Metasploitable must be switched off when you do not use it, and its only adapter must be host-only.

## Weekly challenge

Companies scan their own networks again and again. The interesting part is what changed. A new open port can be a new program, a mistake or an attacker. Build a Python tool that compares two saved scans.

The tool reads files only. You do not need a new scan.

**1. Make a second scan file for the test.** You need an “after” file with some changes. `sed` makes a copy where Telnet is gone, and a made-up line for port 9999 is added. The new file is only test data. Its name says so.

```bash
cd ~/Cybersecurity/Lab
sed '/^23\/tcp/d' scans/full.nmap > scans/test-after.nmap
echo "9999/tcp  open  http        Test server 1.0" >> scans/test-after.nmap
```

**2. Write the tool yourself first.** Spend at least 40 minutes before you look at the answer. It should:

- have a function that reads one file and returns its open ports
- use only lines such as `21/tcp open ftp vsftpd 2.3.4`
- print the ports that are new and the ports that are gone
- print how many stayed the same

Two hints. `line.split(None, 3)` cuts a line at spaces, into 4 parts at most. And Python can compare the ports of two dictionaries: `new.keys() - old.keys()` gives the ports that are only in `new`.

**3. Compare with one correct answer.**

```python file=~/Cybersecurity/Lab/compare_scans.py
import sys

def read_ports(name):
    ports = {}
    with open(name) as file:
        for line in file:
            parts = line.split(None, 3)
            if len(parts) < 3 or parts[1] != "open":
                continue
            if not parts[0].endswith("/tcp"):
                continue
            number = int(parts[0].split("/")[0])
            ports[number] = " ".join(parts[2:]).strip()
    return ports

if len(sys.argv) != 3:
    print("Usage: python3 compare_scans.py BEFORE AFTER")
    sys.exit(1)

before = read_ports(sys.argv[1])
after = read_ports(sys.argv[2])

for port in sorted(after.keys() - before.keys()):
    print("NEW ", port, after[port])
for port in sorted(before.keys() - after.keys()):
    print("GONE", port, before[port])
print("Open in both:", len(before.keys() & after.keys()))
```

`sys.argv` is the list of words from the command line. The first one is the name of the script.

```bash
python3 compare_scans.py scans/full.nmap scans/test-after.nmap
```
```output varies
NEW  9999 http Test server 1.0
GONE 23 telnet Linux telnetd
Open in both: 24
```

Your last number may be different, because your machine can have other services.

**4. Test it in two more ways.**

- Compare a file with itself. You should see no new and no gone ports.
- Start it without file names. You should see the usage line.

**5. Make it better.** A service can stay on the same port and get a new version. Add a loop that prints `CHANGED` when the port is in both files but the text is different.

**6. Think about it.** Port 37747, or a similar high number, may be different after each restart of the practice machine. Your tool will report it as new and gone. Is this a problem on the network? Write two sentences. You will meet such false alarms again on Day 48.

Keep this tool. On Day 50, you will close services and compare real scans.

## Recall test

Close all lessons. Answer aloud, or write in a new file. Then check.

1. Why does Kali have two adapters and Metasploitable only one?
2. Give two examples of passive and two of active information gathering.
3. How does Nmap find machines on the local network, and why does this work even without ping?
4. What is the difference between `-sS` and `-sT`? Draw the packets.
5. Why can the version that `-sV` shows be misleading?
6. A friend wants to scan the college network “only to practise”. What do you say, and what do you offer?

Write down the two answers that were the weakest. Read those lessons again on Monday, before the new one.

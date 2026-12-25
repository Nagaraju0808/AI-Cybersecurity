---
week: 7
status: full
intro: "This week you turned raw scans into judgements: what is weak, how bad it is, what is proven, and how to fix it. Sunday is your longer day. First the normal lesson, then these three hours to make Week 7 stick."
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

1. Finish any day this week that is not marked as done. Days 45 and 46 need the NVD site and the CVSS calculator, so do them when you have internet.
2. Open the lessons where your quiz score was 3 or less. Repeat only the practice task.
3. Make sure these files exist in `~/Cybersecurity/Lab`: `cve-notes.md`, `scores.md`, `possible.md`, `checked.md`, `poc-vsftpd.md`, `fixes.md`, `weakness-list.md`. Each one is the result of one day. A missing file means that day is not finished.

If everything is done and clear, take a break, or start Week 8.

## Weekly challenge

Build a small tool that turns your Day 44 scan into a first weakness list on its own. It joins this week's thinking with the Linux commands from Week 5. It only reads files. It touches no network.

The idea: for every service line in your saved scan, the tool writes a row that you can later fill with a severity and a fix. It also runs `searchsploit --nmap` so you have the possible matches next to it.

**1. Write it yourself first.** Spend at least 40 minutes. It should read `scans/full.nmap`, keep only the open-port lines, and print a table header and one row per service.

This pattern pulls the open-port lines out of the scan:

```bash quiet
cd ~/Cybersecurity/Lab
grep -E '^[0-9]+/tcp +open' scans/full.nmap
```

**2. Compare with one correct answer.** Make `~/Cybersecurity/Lab/make_list.sh`:

```bash file=~/Cybersecurity/Lab/make_list.sh
#!/bin/bash
# Turn a saved Nmap scan into a blank weakness list.
scan="scans/full.nmap"
echo "| Port/Service | Weakness | Severity | Confirmed? | Fix |"
echo "| --- | --- | --- | --- | --- |"
grep -E '^[0-9]+/tcp +open' "$scan" | while read -r line; do
    service=$(echo "$line" | awk '{print $1, $3, $4, $5}')
    echo "| $service |  |  |  |  |"
done
```

**3. Run it and save the result.**

```bash
cd ~/Cybersecurity/Lab
bash make_list.sh | head -n 5
```
```output varies
| Port/Service | Weakness | Severity | Confirmed? | Fix |
| --- | --- | --- | --- | --- |
| 21/tcp ftp vsftpd 2.3.4 |  |  |  |  |
| 22/tcp ssh OpenSSH 4.7p1 |  |  |  |  |
| 23/tcp telnet Linux telnetd |  |  |  |  |
```

Your lines will match your own scan. Now you have an empty list, ready to fill.

**4. Fill three rows by hand** using what you learned this week: a severity with its CVSS version, a confirmed word, and a one-line fix. Save the finished table as `challenge-list.md`.

This is how real tools start: a small script does the boring part, and a person adds the judgement that a script cannot make.

## Recall test

Close all lessons. Answer aloud, or write in a new file. Then check.

1. A friend says "we have a CVE, so we are under attack". What is wrong with that sentence?
2. Two teams score one weakness as 7.5 and 9.1. What do you do, and what do you write down?
3. Why can `searchsploit` show a result that does not apply to your exact version?
4. You see an old version number. Name two reasons it might still be safe.
5. Describe, in order, how you would prove the vsftpd backdoor safely on your own lab.
6. Give the three fix types from Day 50, worst-to-best, and say why a firewall is last.

Write down the two answers that were weakest. Read those lessons again on Monday, before Week 8.

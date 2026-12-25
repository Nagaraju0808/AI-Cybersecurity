---
week: 5
status: full
intro: "Sunday is your 5-hour day. First do the normal 2-hour lesson. Then use these 3 extra hours to join your Week 5 commands into one real tool."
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
3. Check that `Linux/logs/auth.log` from Day 31 is saved. You need it today and on Day 52.

If a Bandit level is still open, give it 20 more minutes. Then move on. You can come back to it any day, because the next week does not need it.

## Weekly challenge

Build a login watcher in Bash. It reads a log, counts the failed logins for each address and marks the addresses with too many. It joins `grep`, pipes, variables, `if` and `for`. It only reads a file.

**1. Go to the folder and look at the log again.**

```bash
cd ~/Cybersecurity/Linux
grep -c "Failed password" logs/auth.log
```
```output
15
```

**2. Write the tool yourself first.** Spend at least 40 minutes before you look at the answer. It should:

- take the name of the log file as its first argument
- stop with a message and `exit 1` if the file does not exist
- find each address that has a failed login, once
- count the failed logins for each address
- print `CHECK` for 4 or more, and `ok` for fewer
- say if the address also had an accepted login

Here is one new idea. `$(...)` in a `for` line gives the loop a list of words that a command made:

```bash
for word in $(printf "b\na\nb\n" | sort | uniq); do echo "Found $word"; done
```
```output
Found a
Found b
```

**3. Compare with one correct answer.** Make it with `nano login_watch.sh`.

```bash file=~/Cybersecurity/Linux/login_watch.sh
#!/bin/bash
# Counts failed logins for each address in a log file.
log="$1"
limit=4

if [ ! -f "$log" ]; then
    echo "Usage: ./login_watch.sh LOGFILE"
    exit 1
fi

addresses=$(grep "Failed password" "$log" | grep -oE "from [0-9.]+" | cut -d ' ' -f 2 | sort | uniq)

for address in $addresses; do
    failed=$(grep "Failed password" "$log" | grep -cF "from $address ")
    accepted=$(grep "Accepted" "$log" | grep -cF "from $address ")
    if [ "$failed" -ge "$limit" ]; then
        mark="CHECK"
    else
        mark="ok"
    fi
    echo "$mark: $address failed $failed, accepted $accepted"
done
```

```bash
chmod u+x login_watch.sh
./login_watch.sh logs/auth.log
```
```output
ok: 192.168.56.21 failed 2, accepted 1
CHECK: 203.0.113.45 failed 9, accepted 0
CHECK: 203.0.113.80 failed 4, accepted 0
```

`-F` tells `grep` to read the dots as normal dots. The space after `$address` stops `203.0.113.4` from matching `203.0.113.45`.

**4. Test the error message.**

```bash
./login_watch.sh nothing.log
echo $?
```
```output
Usage: ./login_watch.sh LOGFILE
1
```

**5. Think about it.** An address with 9 failed logins and then 1 accepted login would be the worst case. Why? Add an `if` that prints `URGENT` for it. To test it, copy the log to a new file, and add one made-up “Accepted” line for 203.0.113.45 there. Do not change `auth.log`.

## Recall test

Close all lessons. Answer aloud, or write in a new file. Then check.

1. What is the difference between `grep` and `find`?
2. Why must `sort` come before `uniq`?
3. Name the three packets of the TCP handshake. What comes back from a closed port?
4. How many devices fit in a /27? What are the first and the last address for?
5. Which of the two SSH key files stays with you, and why?
6. Explain to a friend, in one minute, what your `login_watch.sh` script does and what it can miss.

Write down the two answers that were the weakest. Read those lessons again on Monday, before the new one.

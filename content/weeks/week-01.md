---
week: 1
status: full
intro: "Sunday is your 5-hour day. First do the normal 2-hour lesson. Then use these 3 extra hours to make Week 1 stick."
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

If everything is done and clear, take a break, or start the next day's lesson.

## Weekly challenge

Build a tool that checks a list of addresses from a file. It joins your Linux files and your Python from this week. It only reads text. It does not touch any network.

**1. Make the list.** These addresses are only examples in a file.

```bash
cd ~/Cybersecurity/Python/scripts
echo "192.168.1.10" > addresses.txt
echo "10.0.0.999" >> addresses.txt
echo "172.16.5.4" >> addresses.txt
echo "not-an-address" >> addresses.txt
cat addresses.txt
```
```output
192.168.1.10
10.0.0.999
172.16.5.4
not-an-address
```

**2. Write the tool yourself first.** Spend at least 40 minutes before you look at the answer. It should:

- read each line of `addresses.txt`
- use your `looks_like_ip` function from Day 6
- print `valid` or `not valid` for each line
- print how many were valid at the end

This is how Python reads a file, line by line. `strip()` removes the invisible line end:

```python
with open("addresses.txt") as file:
    for line in file:
        address = line.strip()
        print(address)
```

**3. Compare with one correct answer.**

```python file=~/Cybersecurity/Python/scripts/check_list.py
def looks_like_ip(text):
    parts = text.split(".")
    if len(parts) != 4:
        return False
    for part in parts:
        if not part.isdecimal() or int(part) > 255:
            return False
    return True

valid = 0
total = 0
with open("addresses.txt") as file:
    for line in file:
        address = line.strip()
        total = total + 1
        if looks_like_ip(address):
            valid = valid + 1
            print(address, "- valid")
        else:
            print(address, "- not valid")

print(valid, "of", total, "are valid")
```
```bash
python3 check_list.py
```
```output
192.168.1.10 - valid
10.0.0.999 - not valid
172.16.5.4 - valid
not-an-address - not valid
2 of 4 are valid
```

**4. Make it private.** Give only yourself permission to read and change `addresses.txt`. Then check it with `ls -l`.

```bash
chmod go-rwx addresses.txt
```

## Recall test

Close all lessons. Answer aloud, or write in a new file with `nano`. Then check.

1. What is the difference between a full path and a short path?
2. Why does `rm` need care? Name two safe habits.
3. What does each letter in `rwx` mean, for a file and for a folder?
4. When should you use `sudo`, and when should you not?
5. What is the difference between a program and a process?
6. Explain to a friend, in one minute, what your `system_info.py` script does.

Write down the two answers that were the weakest. Read those lessons again on Monday, before the new one.

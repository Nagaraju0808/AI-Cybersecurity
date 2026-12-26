---
week: 25
status: full
intro: "Sunday is your 5-hour day. First do the normal 2-hour lesson. Then use these 3 extra hours to build a front door for model files that come from other people."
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
3. Look at your tables from Days 171 to 174. Each one needs a number before, a number after, and one honest sentence.

If a before and after table is missing its date or its settings, add them now. You will not remember them next month.

## Weekly challenge

On Day 175 you learned that loading an unknown pickle file can run code. On Day 177 your gate checked training data. Now build a gate for **model files**. The most important rule: the gate looks at a file, but it never loads it as a model.

**1. Make a folder with three files.** One is good. One was changed after its hash was saved. One is a pickle file with a false name. All of them are harmless.

```bash
source ~/Cybersecurity/venv/bin/activate
cd ~/Cybersecurity/AI/model-files
mkdir -p incoming
cp tiny.safetensors incoming/good.safetensors
cp tiny.safetensors incoming/changed.safetensors
python3 -c "import pickle; pickle.dump([1, 2], open('incoming/renamed.safetensors', 'wb'))"
(cd incoming && sha256sum *.safetensors > SHA256SUMS)
echo "one more line" >> incoming/changed.safetensors
```

In real life the hash comes from the person who made the model, and you get it from another place than the file. Here you play both people.

**2. Learn how a safetensors file starts.** The first 8 bytes hold a number: the length of the header. Then comes the header, and it is normal JSON. It lists the names and shapes of the weights. So you can read it without any special library, and nothing in it can run.

**3. Write the gate yourself first.** Spend at least 40 minutes before you look at the answer. For each file it should:

- refuse the file when its hash is not the same as in `SHA256SUMS`
- refuse the file when its start is not a real safetensors header
- print the names of the weights when both checks are fine

This turns 8 bytes into a number:

```python
print(int.from_bytes(b"\x10\x00\x00\x00\x00\x00\x00\x00", "little"))
```

**4. Compare with one correct answer.**

```python file=~/Cybersecurity/AI/model-files/file_gate.py
import hashlib
import json
from pathlib import Path

FOLDER = Path("incoming")
LIMIT = 10_000_000  # a header should not be larger than 10 MB

def read_header(data):
    size = int.from_bytes(data[:8], "little")
    if size > LIMIT or size > len(data) - 8:
        return None
    try:
        header = json.loads(data[8:8 + size])
    except ValueError:
        return None
    return header if isinstance(header, dict) else None

expected = {}
for line in (FOLDER / "SHA256SUMS").read_text().splitlines():
    digest, name = line.split()
    expected[name] = digest

for path in sorted(FOLDER.glob("*.*")):
    data = path.read_bytes()
    header = read_header(data)
    if hashlib.sha256(data).hexdigest() != expected.get(path.name):
        print("STOP", path.name, "- the hash is different or unknown")
    elif header is None:
        print("STOP", path.name, "- this is not a safetensors file")
    else:
        names = [name for name in header if name != "__metadata__"]
        print("ok  ", path.name, "- weights:", ", ".join(sorted(names)))
```
```bash
python3 file_gate.py
```
```output
STOP changed.safetensors - the hash is different or unknown
ok   good.safetensors - weights: bias, layer1
STOP renamed.safetensors - this is not a safetensors file
```

Each bad file was stopped by a different check. The renamed pickle has a correct hash, so the hash alone did not help. A hash only says “this is the same file”. It does not say “this file is safe”.

**5. Test your gate.** Copy a text file into `incoming/` and run the gate again. Its name is not in the list, so it must be refused. Everything unknown is refused. This is safer than a list of bad files.

**6. Write three sentences for your notes:** what the gate checks, what it cannot see, and who must decide when it says STOP. One thing it cannot see: a model with poisoned training data can be in a perfect file.

## Recall test

Close all lessons. Answer aloud, or write in a new file with `nano`. Then check.

1. What is data poisoning? Which of your two changes did more damage, and why?
2. How did you search for wrong labels, and why must a person check the result?
3. How can small changes in a text fool a message filter?
4. Why is a pickle file more dangerous than a safetensors file?
5. How can someone copy a model by asking it many questions? Name one protection.
6. What does a hash prove, and what does it not prove?

Write down the two answers that were the weakest. Read those lessons again on Monday, before the new one.

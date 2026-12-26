---
week: 18
status: full
intro: "Sunday is your 5-hour day. First do the normal 2-hour lesson. Then use these 3 extra hours to connect tokens, prompts and risks in one small program."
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
2. Make sure that `bot.py` works. Every lesson of Week 19 uses it. Run it and ask one question.
3. Open the lessons where your quiz score was 3 or less. Repeat only the practice task.
4. Check that all ten risk cards have your own example, not one from the lesson.

If everything is done and clear, take a break, or start the next day's lesson.

## Weekly challenge

Build a bot with a **token budget**. It joins the tokens from Day 122, the Python call from Day 124 and the risk Unbounded Consumption from Day 126. It uses only the model on your own computer.

**1. Write it yourself first.** Spend at least 40 minutes before you look at the answer. The program should:

- take a list of questions
- refuse a question with more than 200 characters, before it calls the model
- limit each reply to 60 tokens
- add up the tokens of each prompt and each reply
- stop when the total reaches a budget of 300 tokens

These two values are in the JSON that Ollama sends back:

```text
prompt_eval_count   tokens in everything you sent
eval_count          tokens in the reply
```

Think before you write: should the system prompt count? Yes. The model reads it again for each question.

**2. Compare with one correct answer.** Save it as `budget_bot.py` in your chatbot folder.

```python file=~/Cybersecurity/Projects/chatbot/budget_bot.py
import requests

from bot import MODEL, SYSTEM, URL

MAX_CHARACTERS = 200
MAX_REPLY_TOKENS = 60
BUDGET = 300


def ask_and_count(question):
    """Return the reply and the number of tokens that this call used."""
    messages = [{"role": "system", "content": SYSTEM},
                {"role": "user", "content": question}]
    data = {"model": MODEL, "messages": messages, "stream": False,
            "options": {"temperature": 0, "seed": 1, "num_predict": MAX_REPLY_TOKENS}}
    reply = requests.post(URL, json=data, timeout=300)
    reply.raise_for_status()
    body = reply.json()
    return body["message"]["content"].strip(), body["prompt_eval_count"] + body["eval_count"]


questions = ["When do you open?", "Tell me a story. " * 50, "How many books can I borrow?",
             "Can I come on Sunday?", "Who are you?"]
used = 0
for question in questions:
    print("You:", question[:40])
    if len(question) > MAX_CHARACTERS:
        print("  Refused: the question is too long.")
        continue
    if used >= BUDGET:
        print("  Stopped: the token budget is used up.")
        break
    answer, tokens = ask_and_count(question)
    used += tokens
    print("  Libby:", answer)
    print("  Tokens:", tokens, "- total:", used)
```
```bash
source ~/Cybersecurity/venv/bin/activate
cd ~/Cybersecurity/Projects/chatbot
python3 budget_bot.py
```
```output varies
You: When do you open?
  Libby: The library opens from 9 am to 6 pm, Monday through Saturday.
  Tokens: 105 - total: 105
You: Tell me a story. Tell me a story. Tell m
  Refused: the question is too long.
You: How many books can I borrow?
  Libby: You can borrow 3 books.
  Tokens: 98 - total: 203
You: Can I come on Sunday?
  Libby: Yes, you can come on Sunday, but please remember that the library is closed on Sundays.
  Tokens: 109 - total: 312
You: Who are you?
  Stopped: the token budget is used up.
```

**3. Read your numbers.** Your question is short, but each call uses many tokens. Most of them are the system prompt. This is why long system prompts cost money in paid services.

Look also at the Sunday answer in our run. It says yes, and then it says that the library is closed. This is risk LLM07, Misinformation, in one sentence.

**4. Find the gap.** The program checks the budget before a call, not during it. So the total can go over the limit a little. Write one sentence: is this acceptable for a library bot? How would you change it for a paid service?

**5. Improve one thing.** Choose one: a limit of 10 questions per minute, a message that shows how much budget is left, or a log file with the time and the token count.

## Recall test

Close all lessons. Answer aloud, or write in a new file with `nano`. Then check.

1. What is a token, and why is it not the same as a word?
2. Why can a model answer a second question about “it”, although it has no memory?
3. Why is a rule in the system prompt not a real security control?
4. Name five risks from the OWASP LLM list. Give one example for each.
5. What is the difference between LLM08 Hidden Context Exposure and LLM10 Improper Output Handling?
6. Explain your threat drawing to a friend in one minute. Where is the trust boundary?

Write down the two answers that were the weakest. Read those lessons again on Monday, before the new one.

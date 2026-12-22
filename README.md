# AI + Cybersecurity course

A learning website for a 240-day plan, with a study tracker that follows the learner on phone and laptop.

- **Lessons:** `content/days/`, one file per day. `status: full` is a finished lesson. `status: outline` shows “Full lesson coming soon”.
- **Sunday extra (3 hours):** `content/weeks/`, one file per week.
- **Site code:** `src/`. **Database tables and security rules:** `supabase/migrations/`.

## Commands

| Command | What it does |
| --- | --- |
| `npm install` | Install what the site needs |
| `npm run dev` | Open the site on your computer |
| `npm test` | Check the saving, syncing, backup and lesson files |
| `npm run build` | Build the site. A mistake in a lesson stops the build |
| `python3 scripts/test-lessons.py` | Run every lesson command in a Kali Linux container called `kali` and compare the output |

## Keys

The Supabase address and publishable key in `src/lib/supabase.ts` are public by design. Row Level Security protects the data.
Never add a secret or service key to this repository.

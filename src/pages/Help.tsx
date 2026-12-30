import { Link } from 'react-router-dom'

const TOPICS = [
  ['start', 'Start on a phone and a laptop'], ['day', 'A normal study day'], ['sunday', 'Sunday'], ['stop', 'Stop or take a break'],
  ['track', 'See your progress'], ['offline', 'Study without internet'], ['backup', 'Keep your work safe'], ['kali', 'Before you use a command'], ['problems', 'Fix a problem'],
] as const

/** How to use the website, in the order a learner needs it. */
export function Help() {
  return (
    <div className="page narrow help">
      <h1>Help</h1>
      <p className="intro">How to use this website. A normal day needs only the Home page and one lesson.</p>
      <nav className="panel" aria-label="Help topics"><ul>{TOPICS.map(([id, title]) => <li key={id}><a href={`#${id}`}>{title}</a></li>)}</ul></nav>

      <Topic id="start">
        <ol>
          <li>Open the website in your browser and sign in with your email and password.</li>
          <li>Open <Link to="/settings">Settings</Link>. Write your name and your start date. They save by themselves.</li>
          <li>Do the same sign-in on your other device. Your progress is the same on both.</li>
        </ol>
        <p>To open it faster on a phone, open the browser menu and look for “Add to Home screen” or “Install app”. The words are different in each browser.</p>
      </Topic>

      <Topic id="day">
        <ol>
          <li>Open <Link to="/">Home</Link> and press the main button. It opens your next day, or the place where you stopped.</li>
          <li>Read the goal and the explanation.</li>
          <li>Run the commands on your Kali machine. Press <b>Copy</b> to copy a command. The box under it shows what you should see.</li>
          <li>Do the practice task. Do not skip it, because later days use the files that you make.</li>
          <li>If something fails, read “Common errors” in the lesson.</li>
          <li>Take the quiz. After each answer you see the reason. You can take it again.</li>
          <li>Write a short note in your own words. It saves by itself.</li>
          <li>Press <b>Mark as done</b>. If that was a mistake, press <b>Undo</b>.</li>
        </ol>
        <p>Every day is open, and missed days never count against you. But follow the order, because the days build on each other.</p>
      </Topic>

      <Topic id="sunday">
        <p>Sunday is your 5-hour day. First do the normal 2-hour lesson. Then open the Sunday plan from Home or from the <Link to="/roadmap">Roadmap</Link>:</p>
        <ul>
          <li>1 hour to catch up. The page lists your open days and weak quizzes.</li>
          <li>1½ hours for the weekly challenge.</li>
          <li>½ hour for a recall test, without looking.</li>
        </ul>
        <p>If you are tired, do only the normal lesson. The challenge can wait.</p>
      </Topic>

      <Topic id="stop">
        <p>Press <b>Stop learning</b> on Home or in a lesson. You have three choices:</p>
        <ul>
          <li><b>Stop for today:</b> your place is saved.</li>
          <li><b>Take a break:</b> for exams, illness or any other reason. You can add a date to come back.</li>
          <li><b>Stop the course:</b> your progress and notes stay saved.</li>
        </ul>
        <p>To begin again, press <b>Start again</b> on Home. Nothing is ever deleted.</p>
      </Topic>

      <Topic id="track">
        <ul>
          <li><Link to="/">Home</Link> shows the days done, this week, this month and your last quiz.</li>
          <li><b>Your badges</b> on Home: finish every day of a week or a month to get its badge. There is no time limit, and a break never takes a badge away. If you press Undo on a day, its badge goes until you finish that day again.</li>
          <li><Link to="/roadmap">Roadmap</Link> shows every week and month.</li>
          <li><Link to="/projects">Projects</Link> has the steps of your three projects. Tick each step and save your GitHub link.</li>
          <li><Link to="/notes">Notes</Link> shows and searches all your notes.</li>
          <li><Link to="/resources">Resources</Link> helps you find a command again.</li>
          <li><Link to="/jobs">Jobs</Link> keeps your applications, your resume checklist and interview questions.</li>
        </ul>
      </Topic>

      <Topic id="offline">
        <ol>
          <li>Open the website once with internet and wait about a minute. The lessons are saved in the browser.</li>
          <li>Without internet, keep reading, writing notes and marking days. The menu shows “Offline”.</li>
          <li>When the internet is back, open the website again. Wait until the menu says <b>All changes saved</b>.</li>
        </ol>
        <p>Do not sign out or clear the browser data while changes are waiting. If you changed the same note on two devices, both versions stay. The second one is called “Copy from another device”.</p>
      </Topic>

      <Topic id="backup">
        <ol>
          <li>Once a month, open <Link to="/settings">Settings</Link> and press <b>Download backup</b>.</li>
          <li>Keep the file in a second place, such as your cloud drive. It has your private notes, so do not share it.</li>
          <li>To use it, press <b>Restore from a file</b>. Read the message first, because the file replaces everything that you have now.</li>
        </ol>
        <p>The backup holds your work on this website. It does not hold the files in your Kali machine. Days 33 and 240 show how to back up those.</p>
      </Topic>

      <Topic id="kali">
        <ul>
          <li>Test only your own machine, your own practice machines, or a training site that allows it.</li>
          <li>Never test college, company or other people’s systems without written permission.</li>
          <li>Read a command before you run it. If you do not know what it does, read the explanation again.</li>
          <li>Names, dates, addresses and AI answers on your screen can be different from the examples. That is normal.</li>
          <li>Take a snapshot of your virtual machine before a big change.</li>
        </ul>
      </Topic>

      <Topic id="problems">
        <dl>
          <dt>The page looks old, or a new lesson is missing</dt>
          <dd>Connect to the internet and reload the page. On a laptop, Ctrl + Shift + R skips the old copy.</dd>
          <dt>The email or password is not correct</dt>
          <dd>Check for a space at the end and for capital letters. If you forgot the password, ask the person who manages the website. Do not delete the account in Supabase, because that also deletes all your progress.</dd>
          <dt>The website cannot reach the server</dt>
          <dd>First check your internet. The free database can also go to sleep when nobody uses it for about a week. Open the Supabase dashboard, choose the project and restore it. Your progress comes back with it.</dd>
          <dt>The menu says “Not saved online yet”</dt>
          <dd>Your work is still in this browser. Press <b>Try again</b>. Do not sign out until it says “All changes saved”.</dd>
          <dt>A command gives a different result</dt>
          <dd>Check that you are in the right folder with <code>pwd</code>. Check that the Python environment is on. Then read “Common errors” in the lesson.</dd>
        </dl>
      </Topic>
    </div>
  )
}

function Topic({ id, children }: { id: (typeof TOPICS)[number][0]; children: React.ReactNode }) {
  return <section id={id} className="part"><h2>{TOPICS.find((t) => t[0] === id)![1]}</h2><div className="prose">{children}</div></section>
}

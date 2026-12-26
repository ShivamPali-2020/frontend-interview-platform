import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { useAccount } from '@/lib/account'

/** What the site knows about you. Every sentence here is true today, so change it together with the code. */
export default function Privacy() {
  const { logins } = useAccount()
  return (
    <div className="mx-auto max-w-3xl px-5 py-14">
      <h1 className="title text-5xl">What this site knows about you</h1>
      <p className="mt-4 text-lg text-muted">No ads and no tracking. You can practise without telling anybody who you are.</p>
      <div className="mt-12 space-y-10">
        <Part title="Without signing in">
          <p>Your code, notes and progress stay in this browser. The site never gets them.</p>
        </Part>
        <Part title="After you sign in">
          {logins.length === 0 && <p>This site has no login yet. When it has one, this is how it works.</p>}
          <p>Google or GitHub tells the site your <b>name, email address and picture</b>. GitHub also names your other addresses. The site only looks whether one of them has an account here, and does not save them. It cannot do anything in your account at Google or GitHub.</p>
          <p>With a <b>code by email</b>, the site knows your address, and the name that you type. It also counts how many codes went to an address on one day, in a form that does not show the address. The counts of a day are deleted when somebody asks for a code on a later day, and not with your account.</p>
          <p>Everybody gets a <b>username</b>. If you change it, the site keeps the old one, too, so that nobody else can use it to look like you. Both are gone with your account.</p>
          <p>If you choose a <b>password</b>, your browser turns it into a long code first, and only that code leaves it. The database has only a signature of it, which does not show your password. The site also counts wrong passwords for one username or address on one day, in the same form as the codes.</p>
          <p>A cookie keeps you signed in for about two months after your last visit, and the site uses cookies for nothing else.</p>
          <p>Your <b>progress</b> is saved in a database, so that it is on all your devices: code, runs, reviews, notes, answers, the reports of your interviews and what came up in them, what you train for, and the steps that you skipped.</p>
          <p>Your <b>résumé</b>, the job description, and the conversation, code and whiteboard of an interview stay in the browser where you had it.</p>
          <p>The people who run this site see your name, username, picture and email address, when you were here last, and how much you solved. As on any site, they could also look into the rest of the database.</p>
        </Part>
        <Part title="Messages">
          <p>What you write on the page <Link to="/support#write" className="font-semibold underline hover:text-accent">Support</Link> is saved in the database, with the name that you type and the page that it is about. If you are signed in, it belongs to your account. Whoever helps with this site can read it. A thank-you is shown to everybody only if you allowed that.</p>
          <p>The site does not see payments. If you put what you gave <Link to="/support#wall" className="font-semibold underline hover:text-accent">on the wall</Link>, everybody can see your name, what it was and your words there, as soon as the team has found the payment.</p>
          <p>Your browser remembers which messages are yours, so that you find the answers. If one of them should be deleted, write to us again.</p>
        </Part>
        <Part title="Partners">
          <p>If you practise with somebody, they see your name, your username, your picture, your days in a row, and which problems you solved and when. They can open your code for a problem after they have solved it, too, or have given up. Notes, answers, failed runs and reports stay private.</p>
          <p>Whoever has a link that you made to invite somebody sees your name and picture. Somebody whom you ask by username sees your name, username and picture, and you see nothing of them until they say yes. Whoever has an account can find out whether a username exists. Nobody else sees yours.</p>
        </Part>
        <Part title="AI">
          <p>An AI gets something only when you ask it, or while an interviewer watches you work. Then your words, your code and, in an interview, your résumé and the job description go from your browser straight to the AI that you use, and <b>not through this site</b>. If you switch to another one in the middle of a conversation, that one gets all of it, too. Like every website that you open, that service sees your internet address. What it does with all this is in its own rules.</p>
          <p>The <b>key</b> of that service is saved in this browser, and nowhere else. The site never gets it, so nobody here can see or use it. Your browser sends it only to the service itself: with every question, and to find out whether it works. “Disconnect” removes it, for example on your <Link to="/profile#ai" className="font-semibold underline hover:text-accent">profile</Link>, and so does “No, remove it from here” when you sign out.</p>
          <p>The <b>free answers</b> of this site and your first interview come from Cloudflare, and they do go through the site, which does not keep them. Cloudflare does not train on them, and does not keep them either. The site counts them, and remembers on which day you had this interview.</p>
        </Part>
        <Part title="Other companies">
          <p>The site runs at <b>Cloudflare</b>, which sees your internet address, as every host does. When something fails, a note about that request stays there for up to 7 days.</p>
          <p>If you sign in with a code, <b>Resend</b> in the USA sends the email. It gets your address and the code, and keeps a record of the email for 30 days.</p>
          <p>If you answer an interviewer by <b>voice</b>, your browser turns it into text. Chrome sends the sound to Google for that. The browser also reads the words of the interviewer aloud. Voices that are called “Google” or “Online” are made at Google or Microsoft, which get these words.</p>
          <p>The picture of your <b>camera</b> stays on the page in front of you. Nobody gets it, not even the AI, and nothing is recorded.</p>
          <p><b>Videos</b> and their small pictures come from YouTube, and pages of the <b>documentation</b> from their own sites. Such a site sees your visit when a page here shows something of it.</p>
        </Part>
        <Part title="Take it with you, or delete it">
          <p>On your <Link to="/profile" className="font-semibold underline hover:text-accent">profile</Link>, “Export” gives you a file with everything in this browser, except for the keys of your AI. “Delete my account” removes everything about you from the database at once. Cloudflare’s safety copies are gone after 7 days.</p>
          <p>What is in this browser stays, unless you remove it when you sign out, or delete the data of this site in the settings of the browser.</p>
        </Part>
        <Part title="Questions?">
          <p>Write to <a href="https://www.linkedin.com/in/shivam-pali/" target="_blank" rel="noreferrer" className="font-semibold underline hover:text-accent">Shivam Pali</a>, who made this site.</p>
        </Part>
      </div>
    </div>
  )
}

const Part = ({ title, children }: { title: string; children: ReactNode }) => (
  <section>
    <h2 className="title text-2xl">{title}</h2>
    <div className="mt-2 space-y-2.5 leading-relaxed">{children}</div>
  </section>
)

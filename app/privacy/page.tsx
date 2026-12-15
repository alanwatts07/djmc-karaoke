import Link from "next/link";
import type { Metadata } from "next";
import Footer from "../footer";

export const metadata: Metadata = {
  title: "Privacy · DJ MC Karaoke",
  description: "What the karaoke sign-up app keeps, who can see it, and how to get your songs removed.",
};

const INSTAGRAM = process.env.NEXT_PUBLIC_INSTAGRAM_HANDLE ?? "your-instagram";
const EMAIL = process.env.NEXT_PUBLIC_BOOKING_EMAIL;

export default function PrivacyPage() {
  return (
    <main className="flex-1 flex flex-col items-center p-6 pt-12 bg-gradient-to-b from-purple-950 via-fuchsia-900 to-black text-white">
      <div className="w-full max-w-md">
        <Link href="/" className="text-sm text-purple-200 hover:text-white">
          ← Back
        </Link>
        <h1 className="mt-6 text-4xl font-extrabold tracking-tight">Privacy</h1>
        <p className="mt-1 text-purple-200">The short version (it&apos;s a karaoke app, not a bank).</p>

        <div className="mt-8 space-y-7 text-[15px] leading-relaxed text-white/85 [&_h2]:mb-2 [&_h2]:text-lg [&_h2]:font-bold [&_h2]:text-white [&_li]:ml-5 [&_li]:list-disc [&_li]:pl-1 [&_ul]:space-y-1.5">
          <section>
            <h2>What gets saved</h2>
            <ul>
              <li>The stage name and songs you sign up with, and which night it was.</li>
              <li>Whether you got called up (that&apos;s how the leaderboards work).</li>
              <li>A cookie on your phone that remembers it&apos;s you, so your setlist is there next time. No login, no password, no email.</li>
              <li>If you tap Tip, a note that you opened Venmo for that song, so the DJ can match tips to songs. The money happens in Venmo; this app never sees your payment or your Venmo account.</li>
            </ul>
          </section>

          <section>
            <h2>Who can see it</h2>
            <ul>
              <li>Your stage name and the songs you&apos;ve sung are public. Anyone can look them up on Find your songs, and popular songs show up on Most requested.</li>
              <li>Anyone can pick a name and tap &quot;This is me&quot; to load those songs on their phone (that&apos;s how you get your history back on a new phone). The DJ keeps an eye on the list... if someone&apos;s pretending to be you, say something.</li>
              <li>Use a stage name, not your full real name, if you&apos;d rather not be findable.</li>
            </ul>
          </section>

          <section>
            <h2>Visit counts</h2>
            <p>
              Vercel Analytics counts visits (which pages, roughly what country, phone or computer). It doesn&apos;t use cookies, doesn&apos;t track you across other sites, and doesn&apos;t know who you are.
            </p>
          </section>

          <section>
            <h2>What we don&apos;t do</h2>
            <ul>
              <li>No selling or sharing your info. No ads.</li>
              <li>The Venmo, Spotify and Instagram buttons take you to those apps, and their own privacy rules apply there.</li>
            </ul>
          </section>

          <section>
            <h2>Want your songs gone?</h2>
            <p>
              Tell the DJ at the next night, DM{" "}
              <a href={`https://instagram.com/${INSTAGRAM}`} target="_blank" rel="noreferrer" className="text-fuchsia-300 underline">
                @{INSTAGRAM}
              </a>{" "}
              on Instagram
              {EMAIL && (
                <>
                  , or email{" "}
                  <a href={`mailto:${EMAIL}`} className="text-fuchsia-300 underline">
                    {EMAIL}
                  </a>
                </>
              )}
              . Your name and songs come off everything, leaderboards included.
            </p>
          </section>

          <p className="text-sm text-white/50">
            The app runs on Vercel and Supabase, built by Web by Matt. Last updated December 14, 2026.
          </p>
        </div>

        <Footer />
      </div>
    </main>
  );
}

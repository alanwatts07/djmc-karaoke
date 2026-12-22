import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { db, type Singer } from "@/lib/supabase";
import { ensureSingerToken, getSingerToken } from "@/lib/singer-token";
import { bumpToFront, fairInterleave } from "@/lib/queue-ops";
import { getSessionState, isSessionOpen } from "@/lib/session";
import {
  getUpcomingEvents,
  formatEventDate,
  formatEventStart,
  KIND_META,
  FLASH_META,
  THEME_META,
} from "@/lib/schedule";
import { getFlyerStats } from "@/lib/flyer-stats";
import SubmitButton from "./submit-button";
import Footer, { VENMO } from "./footer";
import TipOption from "./tip-option";
import TopSongsLink, { ChristmasLink, DuetLink, FindSingerLink } from "./top-songs-link";
import { christmasSoon } from "@/lib/christmas";
import { Butterfly } from "./butterfly";
import { fastPassNote, tipAmountFrom } from "@/lib/fast-pass";
import LiveReel from "./live-reel";

// Booking phone shown on the promo splash (override via env).
const BOOKING_PHONE = process.env.NEXT_PUBLIC_BOOKING_PHONE ?? "(978) 801-1106";
const BOOKING_TEL = "+1" + BOOKING_PHONE.replace(/[^0-9]/g, "");

// Per-device limits. The 3-active cap is the primary defense against flooding
// (one phone can't pile up the queue); the hourly window is belt-and-suspenders
// for delete-and-resubmit cycling.
const MAX_ACTIVE_SONGS = 3;
const MAX_SUBMISSIONS_PER_HOUR = 6;

async function submit(formData: FormData) {
  "use server";

  // Hard gate: if the host hasn't opened the night yet, refuse the submission
  // entirely. Singers can still scan/visit the link — they just see the
  // "not open yet" screen.
  if (!(await isSessionOpen())) {
    redirect("/?error=closed");
  }

  const stage_name = String(formData.get("stage_name") ?? "").trim();
  const song = String(formData.get("song") ?? "").trim();
  const fastPass = formData.get("tip") === "on";
  const fastPassAmount = tipAmountFrom(formData.get("tip_amount"), formData.get("tip_custom"));

  if (!stage_name || stage_name.length > 60) {
    redirect("/?error=name");
  }
  if (!song || song.length > 120) {
    redirect("/?error=song");
  }

  const token = await ensureSingerToken();

  const { count: activeCount } = await db
    .from("singers")
    .select("id", { count: "exact", head: true })
    .eq("singer_token", token)
    .neq("status", "done");
  if ((activeCount ?? 0) >= MAX_ACTIVE_SONGS) {
    redirect("/?error=cap");
  }

  const hourAgo = new Date(Date.now() - 60 * 60 * 1000).toISOString();
  const { count: hourCount } = await db
    .from("singers")
    .select("id", { count: "exact", head: true })
    .eq("singer_token", token)
    .gte("submitted_at", hourAgo);
  if ((hourCount ?? 0) >= MAX_SUBMISSIONS_PER_HOUR) {
    redirect("/?error=rate");
  }

  const { data: inserted, error } = await db
    .from("singers")
    .insert({
      stage_name,
      song,
      singer_token: token,
      ...(fastPass ? { notes: fastPassNote(fastPassAmount) } : {}),
    })
    .select("id")
    .single();

  if (error) {
    console.error("submit failed", error);
    redirect("/?error=server");
  }

  await fairInterleave();
  // Fast pass jumps the line on sign-up (behind any earlier fast passes). The
  // host hits "Not paid" on the dashboard if the Venmo never shows up.
  if (fastPass && inserted) await bumpToFront(inserted.id, { afterFastPass: true });
  redirect("/me");
}

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; rename?: string; add?: string; song?: string; duet?: string }>;
}) {
  const { error, rename, add, song: againSong, duet } = await searchParams;

  // Look up the cookie FIRST — we need knownName for both the closed-state
  // setlist link and the open-state form pre-fill.
  let knownName = "";
  const token = await getSingerToken();
  if (token && !rename) {
    const { data } = await db
      .from("singers")
      .select("stage_name")
      .eq("singer_token", token)
      .order("submitted_at", { ascending: false })
      .limit(1)
      .maybeSingle<Pick<Singer, "stage_name">>();
    if (data) knownName = data.stage_name;
  }

  const { open: sessionOpen, venue } = await getSessionState();

  // Closed: render the promo splash. If the visitor is a returning singer,
  // give them a button into their setlist so they don't think we forgot them.
  if (!sessionOpen) {
    const stats = await getFlyerStats();
    return (
      <main className="flex-1 flex flex-col items-center p-6 pt-12 bg-gradient-to-b from-purple-950 via-fuchsia-900 to-black text-white">
        <Butterfly tour="[data-tour]" follow />
        <div className="w-full max-w-md text-center">
          <Image
            src="/djmc-logo.png"
            alt="DJ MC Karaoke"
            width={240}
            height={240}
            priority
            data-perch
            className="mx-auto mb-6 h-56 w-56 drop-shadow-[0_10px_30px_rgba(236,72,153,0.45)]"
          />

          <p className="text-xs uppercase tracking-[0.35em] text-fuchsia-300 mb-1">
            Karaoke Night
          </p>
          <h1 data-perch className="text-5xl font-extrabold tracking-tight mb-3">
            with <span className="text-fuchsia-400">DJ MC</span>
          </h1>

          <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-xs font-medium text-purple-100 mb-6 border border-white/15">
            <span className="size-2 rounded-full bg-amber-400 animate-pulse" />
            Sign-ups open when the night kicks off
          </div>

          {knownName ? (
            <>
              <p className="text-purple-200 text-base leading-relaxed mb-4 max-w-xs mx-auto">
                Hey {knownName} — your setlist from previous nights is still
                here. Tap below to see it.
              </p>
              <Link
                href="/me"
                className="block w-full rounded-lg bg-white text-purple-900 hover:bg-purple-100 font-semibold py-3 mb-8"
              >
                View your setlist
              </Link>
            </>
          ) : (
            <p className="text-purple-200 text-base leading-relaxed mb-8 max-w-xs mx-auto">
              You're early — or it's a different night. Catch the next show:
            </p>
          )}

          {(() => {
            const events = getUpcomingEvents(3);
            return (
              <div className="text-left space-y-2 mb-8">
                <p className="text-xs uppercase tracking-[0.2em] text-fuchsia-300 text-center mb-3">
                  Upcoming shows
                </p>
                {events.map((e, i) =>
                  e.postponed ? (
                    <details
                      key={i}
                      className="rounded-lg bg-white/5 border border-amber-400/40 px-4 py-2.5 [&_summary]:list-none"
                    >
                      <summary className="cursor-pointer min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <p className="text-sm font-semibold text-white/70 line-through decoration-amber-400/70">
                            {formatEventDate(e.start)}
                          </p>
                          {e.flash && (
                            <span
                              className="shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide"
                              style={{
                                color: FLASH_META.accent,
                                borderColor: `${FLASH_META.accent}66`,
                                backgroundColor: `${FLASH_META.accent}1a`,
                              }}
                            >
                              {FLASH_META.label}
                            </span>
                          )}
                          <span
                            className="shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide"
                            style={{
                              color: KIND_META[e.kind].accent,
                              borderColor: `${KIND_META[e.kind].accent}66`,
                              backgroundColor: `${KIND_META[e.kind].accent}1a`,
                            }}
                          >
                            {KIND_META[e.kind].label}
                          </span>
                          <span className="shrink-0 rounded-full border border-amber-400/50 bg-amber-400/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-amber-300">
                            Postponed ⓘ
                          </span>
                        </div>
                        {e.title && (
                          <p className="mt-1 text-xs font-semibold text-fuchsia-300 truncate">
                            {e.title}
                          </p>
                        )}
                        <p className="text-xs text-purple-300 truncate">
                          {e.venue} · {e.city}
                        </p>
                      </summary>
                      <p className="mt-2 text-xs text-amber-100/90 leading-relaxed">
                        {e.note}
                      </p>
                      {/nerve/i.test(e.venue) && (
                        <a
                          href="https://thenervehaverhill.com"
                          className="mt-2 inline-block text-xs font-semibold text-fuchsia-300 underline underline-offset-2"
                        >
                          The Nerve&apos;s lineup, hours and parties →
                        </a>
                      )}
                    </details>
                  ) : (
                    <div
                      key={i}
                      className={`flex items-baseline justify-between gap-3 rounded-lg border px-4 py-2.5 ${
                        e.theme === "christmas"
                          ? "border-red-400/50 bg-gradient-to-r from-red-700/50 via-red-800/25 to-emerald-700/40"
                          : "bg-white/5 border-white/10"
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="text-sm font-semibold text-white">
                            {formatEventDate(e.start)}
                          </p>
                          {e.flash && (
                            <span
                              className="shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide"
                              style={{
                                color: FLASH_META.accent,
                                borderColor: `${FLASH_META.accent}66`,
                                backgroundColor: `${FLASH_META.accent}1a`,
                              }}
                            >
                              {FLASH_META.label}
                            </span>
                          )}
                          <span
                            className="shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide"
                            style={{
                              color: KIND_META[e.kind].accent,
                              borderColor: `${KIND_META[e.kind].accent}66`,
                              backgroundColor: `${KIND_META[e.kind].accent}1a`,
                            }}
                          >
                            {KIND_META[e.kind].label}
                          </span>
                        </div>
                        {e.title && (
                          <p
                            className={`font-semibold ${
                              e.theme ? "text-sm text-amber-200" : "text-xs text-fuchsia-300"
                            }`}
                          >
                            {e.theme ? `${THEME_META[e.theme].emoji} ` : ""}
                            {e.title}
                          </p>
                        )}
                        {e.tagline && (
                          <p className="text-xs text-green-200">{e.tagline}</p>
                        )}
                        <p className="text-xs text-purple-300 truncate">
                          {e.venue} · {e.city}
                        </p>
                      </div>
                      <p className="shrink-0 text-xs text-white/80">
                        {formatEventStart(e.start)}–{e.endLabel}
                      </p>
                    </div>
                  ),
                )}
              </div>
            );
          })()}

          {christmasSoon() && <ChristmasLink className="mb-3" />}
          <TopSongsLink className="mb-3" />
          <DuetLink className="mb-3" />
          <FindSingerLink className="mb-8" />

          {/* By the numbers — real, from archived nights */}
          {stats.nights > 0 && (
            <div className="mb-8">
              <p className="text-xs uppercase tracking-[0.2em] text-fuchsia-300 text-center mb-3">
                By the numbers
              </p>
              <div className="grid grid-cols-3 gap-2">
                <Stat n={stats.performances} label="songs sung" />
                <Stat n={stats.uniqueSingers} label="singers" />
                <Stat n={stats.regulars} label="regulars" />
                <Stat n={stats.avgSignups} label="avg / night" />
                <Stat n={stats.bestNight} label="best night" />
                <Stat n={`${stats.avgHours}h`} label="per night" />
              </div>
              {stats.since && (
                <p className="mt-2 text-center text-[11px] text-white/40">
                  Live since {stats.since}
                </p>
              )}
            </div>
          )}

          {/* What I bring */}
          <div className="mb-8">
            <p className="text-xs uppercase tracking-[0.2em] text-fuchsia-300 text-center mb-3">
              What I bring
            </p>
            <div className="grid grid-cols-2 gap-2">
              <Service icon="🎤" title="Karaoke" desc="Self-serve sign-up, fair rotation — no paper slips." />
              <Service icon="🎧" title="DJ sets" desc="Dance floors, parties, theme nights." />
              <Service icon="🧠" title="Trivia" desc="Live multiplayer trivia, right on their phones." />
              <Service icon="🎉" title="Private events" desc="Birthdays, weddings, corporate & more." />
            </div>
          </div>

          {/* Live reel (Poeme, Dec 12 2026, she said yes to being in it) */}
          <div className="mb-8">
            <p className="text-xs uppercase tracking-[0.2em] text-fuchsia-300 text-center mb-3">
              Live reel
            </p>
            <LiveReel />
            <p className="mt-3 text-center text-[11px] text-white/40">
              A packed night. Nothing beats being there.
            </p>
          </div>

          {/* Booking CTA */}
          <div className="mb-8 rounded-xl border border-amber-400/30 bg-amber-500/10 p-4 text-center">
            <p className="text-base font-bold">Want this at your spot?</p>
            <p className="mt-1 text-xs text-white/60">
              Now booking weeknights, weekends &amp; private events.
            </p>
            <div className="mt-3 flex flex-col gap-2">
              <a
                href={`tel:${BOOKING_TEL}`}
                className="rounded-lg bg-amber-500 hover:bg-amber-400 text-zinc-900 font-semibold py-2.5 no-underline"
              >
                📞 Call / Text {BOOKING_PHONE}
              </a>
              <a
                href="https://trivia.mattcorwin.dev"
                target="_blank"
                rel="noreferrer"
                className="rounded-lg bg-white/10 hover:bg-white/20 py-2.5 text-sm font-medium no-underline"
              >
                🧠 Check out the Trivia app ↗
              </a>
            </div>
          </div>

          <Footer />
        </div>
      </main>
    );
  }

  // Open + returning singer: bounce them to /me so they see their setlist
  // (with history across past nights) by default. Bypass with ?add=1.
  if (knownName && add === undefined && error === undefined) {
    redirect("/me");
  }

  const errorMessage =
    error === "name"
      ? "Stage name is required (max 60 chars)."
      : error === "song"
        ? "Song is required (max 120 chars)."
        : error === "cap"
          ? `You already have ${MAX_ACTIVE_SONGS} songs in your setlist. Wait for one to finish before adding another.`
          : error === "rate"
            ? "Whoa — that's a lot of submissions. Take a breather and try again in a bit."
            : error === "closed"
              ? "Sign-ups just closed. Catch you next time."
              : error === "server"
                ? "Couldn't submit. Try again."
                : null;

  return (
    <main className="flex-1 flex flex-col items-center justify-center p-6 bg-gradient-to-b from-purple-950 via-fuchsia-900 to-black text-white">
      <Butterfly tour="[data-tour]" follow />
      <div className="w-full max-w-sm">
        {knownName && (
          <a
            href="/me"
            className="block text-center text-sm text-purple-200 hover:text-white underline mb-4"
          >
            ← Back to your setlist
          </a>
        )}

        <Image
          src="/djmc-logo.png"
          alt="DJ MC Karaoke"
          width={180}
          height={180}
          priority
          data-perch
          className="mx-auto mb-4 h-40 w-40 drop-shadow-[0_8px_24px_rgba(236,72,153,0.35)]"
        />

        <div className="flex justify-center mb-4">
          <span
            className="inline-flex items-center gap-2 rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-medium text-emerald-300 border border-emerald-500/30"
            title="Sign-ups are open"
          >
            <span className="size-2 rounded-full bg-emerald-400 animate-pulse" />
            Live{venue ? ` at ${venue}` : ""}
          </span>
        </div>

        <h1 data-perch className="text-4xl font-bold tracking-tight text-center mb-2">
          {knownName ? `Hey, ${knownName}` : "Get on the mic"}
        </h1>
        <p data-perch className={`text-center text-purple-200 ${knownName ? "mb-3" : "mb-8"}`}>
          {knownName
            ? "Queue up another song."
            : "Drop your name and song. We'll call you up."}
        </p>
        {knownName && (
          <div className="mb-8 text-center">
            <Link
              href="/?rename=1"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-4 py-1.5 text-sm font-medium text-white no-underline hover:bg-white/20"
            >
              ✏️ Duet or different name?
            </Link>
          </div>
        )}

        <form action={submit} className="space-y-4">
          {knownName ? (
            <input type="hidden" name="stage_name" value={knownName} />
          ) : (
            <label className="block">
              <span className="block text-sm font-medium mb-1 text-purple-100">
                Stage name
              </span>
              <input
                name="stage_name"
                required
                maxLength={60}
                autoComplete="off"
                autoCapitalize="words"
                className="w-full rounded-lg bg-white/10 border border-white/20 px-4 py-3 text-lg focus:outline-none focus:ring-2 focus:ring-fuchsia-400"
                placeholder={duet ? "Both names, like Sam & Alex" : "What should we call you?"}
              />
            </label>
          )}

          <label className="block">
            <span className="block text-sm font-medium mb-1 text-purple-100">
              Song
            </span>
            <input
              name="song"
              required
              maxLength={120}
              // "↻ Again" on the setlist page fills in an old song
              defaultValue={againSong?.slice(0, 120)}
              autoComplete="off"
              className="w-full rounded-lg bg-white/10 border border-white/20 px-4 py-3 text-lg focus:outline-none focus:ring-2 focus:ring-fuchsia-400"
              placeholder="Artist - Song title"
            />
          </label>

          {errorMessage && (
            <p className="text-sm text-rose-300 bg-rose-950/50 rounded p-2">
              {errorMessage}
            </p>
          )}

          <TipOption venmoHandle={VENMO} knownName={knownName || undefined} />

          <SubmitButton />
        </form>

        {christmasSoon() && <ChristmasLink className="mt-6" />}
        <DuetLink className={christmasSoon() ? "mt-3" : "mt-6"} />
        <TopSongsLink className="mt-3" />
        <FindSingerLink className="mt-3" />

        <p className="text-center text-xs text-purple-300/70 mt-8">
          Tips appreciated, never required.
        </p>

        <Footer
          singerName={knownName || undefined}
          promptForName={!knownName}
        />
      </div>
    </main>
  );
}

function Stat({ n, label }: { n: number | string; label: string }) {
  return (
    <div className="rounded-lg border border-white/10 bg-white/5 py-2.5">
      <div className="text-2xl font-extrabold leading-none tabular-nums text-white">
        {n}
      </div>
      <div className="mt-1 text-[11px] text-white/55">{label}</div>
    </div>
  );
}

function Service({ icon, title, desc }: { icon: string; title: string; desc: string }) {
  return (
    <div className="rounded-lg border border-white/10 bg-white/5 p-3 text-left">
      <div className="text-xl leading-none">{icon}</div>
      <div className="mt-1.5 text-sm font-semibold">{title}</div>
      <div className="mt-0.5 text-[11px] leading-snug text-white/55">{desc}</div>
    </div>
  );
}

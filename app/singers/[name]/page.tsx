import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import type { Metadata } from "next";
import { allRows, isSung, nightsById, peopleIn, tokenFor, type Row } from "@/lib/singer-history";
import { getSingerToken, setSingerToken } from "@/lib/singer-token";
import { isSessionOpen } from "@/lib/session";
import Footer from "../../footer";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ name: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const name = decodeURIComponent((await params).name);
  return { title: `${name} · DJ MC Karaoke`, description: `Every song ${name} has sung at DJ MC Karaoke.` };
}

// "This is me": load this singer onto the phone, then show their setlist.
async function claim(formData: FormData) {
  "use server";
  const name = String(formData.get("name") ?? "");
  const token = tokenFor(name, await allRows());
  if (token) await setSingerToken(token);
  redirect(token ? "/me" : `/singers/${encodeURIComponent(name)}`);
}

const fmtDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: new Date(iso).getFullYear() === new Date().getFullYear() ? undefined : "numeric",
    timeZone: "America/New_York",
  });

export default async function SingerPage({ params }: Props) {
  const name = decodeURIComponent((await params).name);
  const rows = await allRows();
  const mine = rows.filter((r) => peopleIn(r).includes(name));
  if (!mine.length) notFound();

  const [nights, sessionOpen, myToken] = await Promise.all([
    nightsById([...new Set(mine.map((r) => r.night_id).filter(Boolean))] as string[]),
    isSessionOpen(),
    getSingerToken(),
  ]);
  const token = tokenFor(name, rows);
  const alreadyMe = !!token && token === myToken;

  const sung = mine.filter(isSung);
  const groups = new Map<string, Row[]>();
  for (const r of mine) groups.set(r.night_id ?? "tonight", [...(groups.get(r.night_id ?? "tonight") ?? []), r]);
  const order = [...groups.keys()].sort((a, b) => {
    if (a === "tonight") return -1;
    if (b === "tonight") return 1;
    return (nights.get(b)?.ended_at ?? "").localeCompare(nights.get(a)?.ended_at ?? "");
  });

  const counts = new Map<string, { song: string; n: number }>();
  for (const r of sung) {
    const k = r.song.trim().toLowerCase();
    const c = counts.get(k) ?? { song: r.song.trim(), n: 0 };
    c.n++;
    counts.set(k, c);
  }
  const goTo = [...counts.values()].filter((c) => c.n > 1).sort((a, b) => b.n - a.n)[0];

  return (
    <main className="flex-1 flex flex-col items-center p-6 pt-12 bg-gradient-to-b from-purple-950 via-fuchsia-900 to-black text-white">
      <div className="w-full max-w-md">
        <Link href="/singers" className="text-sm text-purple-200 hover:text-white">
          ← All singers
        </Link>
        <h1 className="mt-6 text-4xl font-extrabold tracking-tight break-words">{name}</h1>

        <div className="mt-5 grid grid-cols-2 gap-2 text-center">
          <div className="rounded-lg bg-black/30 py-3">
            <p className="text-2xl font-bold">{sung.length}</p>
            <p className="text-[11px] uppercase tracking-wider text-white/50">song{sung.length === 1 ? "" : "s"} sung</p>
          </div>
          <div className="rounded-lg bg-black/30 py-3">
            <p className="text-2xl font-bold">{groups.size}</p>
            <p className="text-[11px] uppercase tracking-wider text-white/50">night{groups.size === 1 ? "" : "s"} out</p>
          </div>
        </div>
        {goTo && (
          <p className="mt-2 rounded-lg bg-black/30 px-3 py-2.5 text-sm text-white/80">
            Go-to: <span className="italic text-white">{goTo.song}</span> <span className="text-white/50">({goTo.n} times)</span>
          </p>
        )}

        {token &&
          (alreadyMe ? (
            <Link href="/me" className="mt-4 block w-full rounded-lg bg-white text-purple-900 hover:bg-purple-100 py-3 text-center font-semibold no-underline">
              This is you · open your setlist
            </Link>
          ) : (
            <form action={claim} className="mt-4">
              <input type="hidden" name="name" value={name} />
              <button className="w-full rounded-lg bg-white text-purple-900 hover:bg-purple-100 py-3 font-semibold">
                This is me · load my songs on this phone
              </button>
            </form>
          ))}

        {order.map((key) => {
          const list = groups.get(key)!;
          const n = nights.get(key);
          const label = key === "tonight" ? "Tonight" : n ? (n.name ? (/\d{4}/.test(n.name) ? n.name : `${n.name} · ${fmtDate(n.ended_at)}`) : fmtDate(n.ended_at)) : "Earlier";
          return (
            <section key={key} className="mt-7">
              <div className="mb-2 flex items-baseline justify-between gap-3">
                <p className="truncate text-xs uppercase tracking-widest text-white/60">{label}</p>
                <p className="shrink-0 text-xs text-white/40">{list.filter(isSung).length} sung</p>
              </div>
              <ul className="space-y-1.5">
                {list.map((r) => {
                  const ok = isSung(r);
                  const others = peopleIn(r).filter((p) => p !== name);
                  return (
                    <li key={r.id} className={`flex items-center gap-3 rounded-lg px-3 py-2.5 ${ok ? "bg-black/30 text-white/90" : "bg-black/15 text-white/55"}`}>
                      <span className={`inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-sm font-bold ${ok ? "bg-emerald-500/30 text-emerald-300" : "border border-white/20 text-white/40"}`} aria-hidden>
                        {ok ? "✓" : "–"}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate italic">{r.song}</span>
                        {(others.length > 0 || (!ok && key !== "tonight")) && (
                          <span className="block truncate text-xs text-white/50">
                            {others.length > 0 && `with ${others.join(" & ")}`}
                            {others.length > 0 && !ok && key !== "tonight" && " · "}
                            {!ok && key !== "tonight" && "Didn't get called"}
                          </span>
                        )}
                      </span>
                      {sessionOpen && (
                        <Link
                          href={`/?add=1&song=${encodeURIComponent(r.song)}`}
                          className="shrink-0 rounded-full border border-white/25 bg-white/10 px-2.5 py-1 text-xs font-semibold text-white no-underline hover:bg-white/20"
                        >
                          ↻ Again
                        </Link>
                      )}
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })}
        <div className="mt-10" />
        <Footer />
      </div>
    </main>
  );
}

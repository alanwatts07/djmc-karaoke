import Link from "next/link";
import { db, type Night } from "@/lib/supabase";
import { computeStats } from "@/lib/stats/aggregate";
import NightsTable from "./nights-table";
import Leaderboards from "./leaderboards";
import { tipStats, type TipStats } from "@/lib/fast-pass";

// Tip figures per archived night, from the singers rows (notes carry the fast-pass tick, tip_total the
// tips the host logged). Paged because Supabase returns at most 1,000 rows per request.
async function tipsByNight(): Promise<{ byNight: Record<string, TipStats>; allTime: TipStats }> {
  const rows: { night_id: string; notes: string | null; tip_total: number }[] = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await db
      .from("singers")
      .select("night_id, notes, tip_total")
      .not("night_id", "is", null)
      .order("id")
      .range(from, from + 999);
    if (error || !data) break;
    rows.push(...(data as typeof rows));
    if (data.length < 1000) break;
  }
  const grouped = new Map<string, typeof rows>();
  for (const r of rows) grouped.set(r.night_id, [...(grouped.get(r.night_id) ?? []), r]);
  const byNight: Record<string, TipStats> = {};
  for (const [id, rs] of grouped) byNight[id] = tipStats(rs);
  return { byNight, allTime: tipStats(rows) };
}

export const dynamic = "force-dynamic";

export default async function StatsPage() {
  const [{ data, error }, stats, tips] = await Promise.all([
    db
      .from("nights")
      .select("*")
      .order("ended_at", { ascending: false })
      .returns<Night[]>(),
    computeStats(),
    tipsByNight(),
  ]);

  if (error) {
    return (
      <main className="flex-1 p-6 bg-zinc-950 text-zinc-100">
        <p className="text-rose-400">Failed to load stats: {error.message}</p>
      </main>
    );
  }

  const nights = data ?? [];
  const totalAllTimeSignups = nights.reduce(
    (sum, n) => sum + n.total_signups,
    0,
  );
  const totalAllTimeSung = nights.reduce((sum, n) => sum + n.total_sung, 0);

  return (
    <main className="flex-1 bg-zinc-950 text-zinc-100">
      <header className="border-b border-zinc-800 px-4 md:px-6 py-3 flex items-center justify-between gap-3 sticky top-0 bg-zinc-950/95 backdrop-blur z-10">
        <div>
          <h1 className="text-lg md:text-xl font-semibold">Night stats</h1>
          <p className="text-xs text-zinc-500 mt-0.5">
            {nights.length} night{nights.length === 1 ? "" : "s"} archived &middot;{" "}
            {totalAllTimeSignups} total signups &middot; {totalAllTimeSung} sung &middot;{" "}
            <span className="text-amber-400">
              ${tips.allTime.fastPassDollars + tips.allTime.otherDollars} tips logged
            </span>
          </p>
        </div>
        <Link
          href="/host"
          className="text-xs px-2.5 py-1.5 rounded bg-zinc-800 hover:bg-zinc-700"
        >
          ← Dashboard
        </Link>
      </header>

      <div className="p-4 md:p-6 max-w-4xl mx-auto">
        {nights.length === 0 ? (
          <p className="text-zinc-500 text-center py-12">
            No archived nights yet. Hit{" "}
            <span className="text-emerald-400">End the night</span> on the
            dashboard to lock in tonight's stats.
          </p>
        ) : (
          <>
            <TipsSummary t={tips.allTime} />
            <NightsTable initial={nights} tips={tips.byNight} />
          </>
        )}

        {stats.singers.length > 0 && (
          <Leaderboards
            singers={stats.singers}
            songs={stats.songs}
            totalPerformances={stats.totalPerformances}
          />
        )}
      </div>
    </main>
  );
}

// All-time fast-pass picture: how many ticked the box, how many of those you logged a tip for, and the money.
function TipsSummary({ t }: { t: TipStats }) {
  const rate = t.ticked ? Math.round((t.tickedAndLogged / t.ticked) * 100) : null;
  const cards: [string, string, string][] = [
    ["⚡ Fast pass ticks", String(t.ticked), t.ticked ? `$${t.promised} chosen in the box` : "No ticks yet"],
    ["Ticks that paid", rate === null ? "—" : `${rate}%`, `${t.tickedAndLogged} of ${t.ticked} have a tip logged`],
    ["Fast pass tips", `$${t.fastPassDollars}`, "Logged on ticked songs"],
    ["Other tips", `$${t.otherDollars}`, "Cash, footer Venmo, anything else logged"],
  ];
  return (
    <div className="mb-6">
      <h2 className="text-sm font-semibold text-zinc-300 mb-2">Tips, all nights</h2>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {cards.map(([label, value, sub]) => (
          <div key={label} className="rounded-lg border border-zinc-800 bg-zinc-900 p-3">
            <p className="text-xs text-zinc-400">{label}</p>
            <p className="text-2xl font-bold text-amber-400">{value}</p>
            <p className="text-[11px] text-zinc-500 mt-1">{sub}</p>
          </div>
        ))}
      </div>
      <p className="text-[11px] text-zinc-500 mt-2">
        Only tips you enter with the Tip button count. When a fast-pass Venmo arrives, hit Tip on that singer and
        enter the amount; do the same for cash.
      </p>
    </div>
  );
}

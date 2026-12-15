import { db, toPublicSinger, type Night, type PublicNight, type PublicSinger, type Singer } from "@/lib/supabase";
import { canonicalSingers } from "@/lib/stats/normalize";

// Public singer pages (/singers, /singers/[name]): everyone's history by stage name,
// whether or not sign-ups are open. Names go through the same cleanup as the
// leaderboards, so "lils" and "Lils" are one person and duets count for both.

export type Row = Pick<Singer, "id" | "stage_name" | "song" | "status" | "submitted_at" | "started_singing_at" | "night_id" | "singer_token">;

export const isSung = (r: Pick<Row, "status" | "started_singing_at">) =>
  r.started_singing_at !== null || r.status === "done" || r.status === "singing";

export async function allRows(): Promise<Row[]> {
  const out: Row[] = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await db
      .from("singers")
      .select("id, stage_name, song, status, submitted_at, started_singing_at, night_id, singer_token")
      .order("submitted_at", { ascending: true })
      .range(from, from + 999)
      .returns<Row[]>();
    if (error) throw new Error("Failed to load songs");
    out.push(...(data ?? []));
    if (!data || data.length < 1000) break;
  }
  return out;
}

export const peopleIn = (r: Row) => canonicalSingers(r.stage_name, r.singer_token);

export type SingerSummary = { name: string; sung: number; nights: number; last: string };

export function summarize(rows: Row[]): SingerSummary[] {
  const map = new Map<string, { sung: number; nights: Set<string>; last: string }>();
  for (const r of rows) {
    for (const p of peopleIn(r)) {
      if (p === "(unknown)") continue;
      const m = map.get(p) ?? { sung: 0, nights: new Set<string>(), last: "" };
      if (isSung(r)) m.sung++;
      m.nights.add(r.night_id ?? "tonight");
      if (r.submitted_at > m.last) m.last = r.submitted_at;
      map.set(p, m);
    }
  }
  return [...map.entries()]
    .map(([name, m]) => ({ name, sung: m.sung, nights: m.nights.size, last: m.last }))
    .sort((a, b) => b.sung - a.sung || a.name.localeCompare(b.name));
}

export async function nightsById(ids: string[]): Promise<Map<string, Pick<Night, "id" | "name" | "ended_at">>> {
  const m = new Map<string, Pick<Night, "id" | "name" | "ended_at">>();
  if (!ids.length) return m;
  const { data } = await db.from("nights").select("id, name, ended_at").in("id", ids).returns<Pick<Night, "id" | "name" | "ended_at">[]>();
  for (const n of data ?? []) m.set(n.id, n);
  return m;
}

// The phone this singer used most recently on their own (not a duet), for "This is me".
export function tokenFor(name: string, rows: Row[]): string | null {
  let best: Row | null = null;
  for (const r of rows) {
    if (!r.singer_token) continue;
    const p = peopleIn(r);
    if (p.length !== 1 || p[0] !== name) continue;
    if (!best || r.submitted_at > best.submitted_at) best = r;
  }
  return best?.singer_token ?? null;
}

// The setlist page (/me and /api/me): this phone's own songs, plus every past-night song
// sung under the same stage name from other phones (new phone, "This is me", songs the host
// added later). Those extra rows are read-only: edits still need the phone that made them.
export async function loadSetlist(token: string): Promise<{ songs: PublicSinger[]; nights: PublicNight[] }> {
  const { data, error } = await db
    .from("singers")
    .select("*")
    .eq("singer_token", token)
    .order("submitted_at", { ascending: true })
    .returns<Singer[]>();
  if (error) throw new Error("Failed to load your songs");
  const own = data ?? [];

  // their usual solo name on this phone
  const counts = new Map<string, number>();
  for (const r of own) {
    const p = canonicalSingers(r.stage_name, r.singer_token);
    if (p.length === 1 && p[0] !== "(unknown)") counts.set(p[0], (counts.get(p[0]) ?? 0) + 1);
  }
  const name = [...counts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0];

  let extra: Singer[] = [];
  if (name) {
    const have = new Set(own.map((r) => r.id));
    const like = `%${name.replace(/[%_\\]/g, (c) => `\\${c}`)}%`;
    const { data: same } = await db
      .from("singers")
      .select("*")
      .not("night_id", "is", null)
      .ilike("stage_name", like)
      .limit(1000)
      .returns<Singer[]>();
    extra = (same ?? []).filter((r) => !have.has(r.id) && canonicalSingers(r.stage_name, r.singer_token).includes(name));
  }

  const songs = [...own, ...extra].sort((a, b) => a.submitted_at.localeCompare(b.submitted_at)).map(toPublicSinger);
  const nightIds = [...new Set(songs.map((s) => s.night_id).filter(Boolean))] as string[];
  const map = await nightsById(nightIds);
  return { songs, nights: [...map.values()] };
}

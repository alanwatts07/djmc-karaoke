import { NextResponse } from "next/server";
import { db, type Night, type Singer } from "@/lib/supabase";
import { isHostAuthed } from "@/lib/host-auth";

// Host fixes to songs on a night that's already over (Stats page):
//   add    - log a song someone sang that never got entered (counts on the leaderboard)
//   edit   - fix the name or song on a past row
//   sung   - mark a past row as sung / not sung
//   delete - remove a past row
// Only touches rows that belong to an archived night, never tonight's queue.
// The night's total_signups / total_sung are nudged by the change (not recomputed),
// so totals the host set by hand on old nights stay as they were.

type Body =
  | { action: "add"; night_id?: string; stage_name?: string; song?: string; sung?: boolean }
  | { action: "edit"; id?: string; stage_name?: string; song?: string }
  | { action: "sung"; id?: string; sung?: boolean }
  | { action: "delete"; id?: string };

const bad = (error = "bad_request", status = 400) => NextResponse.json({ error }, { status });

async function nudgeNight(nightId: string, signups: number, sung: number) {
  if (!signups && !sung) return;
  const { data: n } = await db.from("nights").select("total_signups, total_sung").eq("id", nightId).maybeSingle<Pick<Night, "total_signups" | "total_sung">>();
  if (!n) return;
  await db
    .from("nights")
    .update({
      total_signups: Math.max(0, n.total_signups + signups),
      total_sung: Math.max(0, n.total_sung + sung),
    })
    .eq("id", nightId);
}

// When a song is marked sung after the fact, stamp it with a time inside that night.
async function nightTime(nightId: string): Promise<string | null> {
  const { data: n } = await db.from("nights").select("started_at, ended_at").eq("id", nightId).maybeSingle<Pick<Night, "started_at" | "ended_at">>();
  return n ? (n.started_at ?? n.ended_at) : null;
}

const clean = (v: string | undefined, max: number) => {
  const t = (v ?? "").trim();
  return t && t.length <= max ? t : null;
};

// Stage names already used on past nights, most-used first, for the "add a missed song" name box.
export async function GET() {
  if (!(await isHostAuthed())) return bad("unauthorized", 401);
  const { data } = await db.from("singers").select("stage_name").not("night_id", "is", null).limit(5000);
  const counts = new Map<string, number>();
  for (const r of data ?? []) {
    const t = (r.stage_name as string).trim();
    if (t) counts.set(t, (counts.get(t) ?? 0) + 1);
  }
  const names = [...counts.entries()].sort((a, b) => b[1] - a[1]).map(([n]) => n);
  return NextResponse.json({ names }, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(req: Request) {
  if (!(await isHostAuthed())) return bad("unauthorized", 401);
  const body = (await req.json().catch(() => ({}))) as Body;

  if (body.action === "add") {
    const name = clean(body.stage_name, 60);
    const song = clean(body.song, 120);
    if (!body.night_id || !name || !song) return bad();
    const when = await nightTime(body.night_id);
    if (!when) return bad("not_found", 404);
    const sung = body.sung !== false;

    // Use the exact spelling they've sung under before ("matt " -> "Matt"), so it lands on
    // the same leaderboard entry instead of starting a new one.
    const { data: prior } = await db.from("singers").select("stage_name").ilike("stage_name", name).not("night_id", "is", null).limit(50);
    const spellings = new Map<string, number>();
    for (const r of prior ?? []) {
      const t = (r.stage_name as string).trim();
      if (t.toLowerCase() === name.toLowerCase()) spellings.set(t, (spellings.get(t) ?? 0) + 1);
    }
    const stageName = [...spellings.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? name;

    // If exactly one phone has used this stage name, link the song to it so it shows
    // in that singer's own history too. Past rows are locked, so they can't edit it.
    const { data: same } = await db.from("singers").select("singer_token").ilike("stage_name", stageName).not("singer_token", "is", null).limit(50);
    const tokens = [...new Set((same ?? []).map((r) => r.singer_token as string))];

    const { data: row, error } = await db
      .from("singers")
      .insert({
        stage_name: stageName,
        song,
        singer_token: tokens.length === 1 ? tokens[0] : null,
        night_id: body.night_id,
        status: sung ? "done" : "queued",
        submitted_at: when,
        started_singing_at: sung ? when : null,
        finished_singing_at: sung ? when : null,
        archived_at: new Date().toISOString(),
        notes: "Added after the night by the host",
      })
      .select("id")
      .single();
    if (error) {
      console.error("past-song add failed", error);
      return bad("server", 500);
    }
    await nudgeNight(body.night_id, 1, sung ? 1 : 0);
    return NextResponse.json({ ok: true, id: row.id, stage_name: stageName, linked: tokens.length === 1 });
  }

  const id = "id" in body ? body.id : undefined;
  if (!id) return bad();
  const { data: row } = await db.from("singers").select("id, night_id, started_singing_at").eq("id", id).maybeSingle<Pick<Singer, "id" | "night_id" | "started_singing_at">>();
  if (!row) return bad("not_found", 404);
  if (!row.night_id) return bad("not_past"); // tonight's songs are edited from the dashboard
  const wasSung = row.started_singing_at !== null;

  if (body.action === "edit") {
    const update: { stage_name?: string; song?: string } = {};
    if (body.stage_name !== undefined) {
      const n = clean(body.stage_name, 60);
      if (!n) return bad("bad_name");
      update.stage_name = n;
    }
    if (body.song !== undefined) {
      const s = clean(body.song, 120);
      if (!s) return bad("bad_song");
      update.song = s;
    }
    if (!Object.keys(update).length) return bad("nothing_to_update");
    const { error } = await db.from("singers").update(update).eq("id", id);
    if (error) return bad("server", 500);
    return NextResponse.json({ ok: true });
  }

  if (body.action === "sung") {
    const sung = body.sung === true;
    if (sung === wasSung) return NextResponse.json({ ok: true });
    const when = sung ? await nightTime(row.night_id) : null;
    const { error } = await db
      .from("singers")
      .update({
        status: sung ? "done" : "queued",
        started_singing_at: when,
        finished_singing_at: when,
      })
      .eq("id", id);
    if (error) return bad("server", 500);
    await nudgeNight(row.night_id, 0, sung ? 1 : -1);
    return NextResponse.json({ ok: true });
  }

  if (body.action === "delete") {
    const { error } = await db.from("singers").delete().eq("id", id);
    if (error) return bad("server", 500);
    await nudgeNight(row.night_id, -1, wasSung ? -1 : 0);
    return NextResponse.json({ ok: true });
  }

  return bad();
}

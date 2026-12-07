import { NextResponse } from "next/server";
import { db, type Singer } from "@/lib/supabase";
import { getSingerToken } from "@/lib/singer-token";
import { addTipTap } from "@/lib/fast-pass";

// A singer tapped 💸 Tip on one of their waiting songs. Tags the row so the
// host sees it on the dashboard; it doesn't move the song (Venmo can't tell us
// they actually paid). Only the row's owner, and only while it's still waiting.
export async function POST(req: Request) {
  const token = await getSingerToken();
  if (!token) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const { id } = (await req.json().catch(() => ({}))) as { id?: string };
  if (!id) {
    return NextResponse.json({ error: "bad_request" }, { status: 400 });
  }

  const { data: row } = await db
    .from("singers")
    .select("status, singer_token, notes")
    .eq("id", id)
    .maybeSingle<Pick<Singer, "status" | "singer_token" | "notes">>();
  if (!row || row.singer_token !== token) {
    return NextResponse.json({ error: "not_found" }, { status: 404 });
  }
  if (row.status === "singing" || row.status === "done") {
    return NextResponse.json({ ok: true }); // too late to matter; nothing to flag
  }

  const notes = addTipTap(row.notes);
  if (notes !== (row.notes ?? "")) {
    const { error } = await db.from("singers").update({ notes: notes.slice(0, 500) }).eq("id", id);
    if (error) {
      console.error("tip tap failed", error);
      return NextResponse.json({ error: "server" }, { status: 500 });
    }
  }
  return NextResponse.json({ ok: true });
}

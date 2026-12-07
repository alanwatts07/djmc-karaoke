import { NextResponse } from "next/server";
import { db, type Singer } from "@/lib/supabase";
import { isHostAuthed } from "@/lib/host-auth";
import { sendToBack } from "@/lib/queue-ops";
import { stripFastPass } from "@/lib/fast-pass";

// "Not paid": the singer ticked the fast-pass box but no Venmo showed up.
// Takes the fast-pass line off their notes and sends the song to the back of
// the line, where it would have gone without the fast pass. Also used from
// Stats on past nights: there sendToBack finds no live row and leaves the
// queue alone, so only the note changes.
export async function POST(req: Request) {
  if (!(await isHostAuthed())) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const { id } = (await req.json().catch(() => ({}))) as { id?: string };
  if (!id) {
    return NextResponse.json({ error: "bad_request" }, { status: 400 });
  }

  const { data: row, error: readErr } = await db
    .from("singers")
    .select("notes")
    .eq("id", id)
    .maybeSingle<Pick<Singer, "notes">>();
  if (readErr || !row) {
    return NextResponse.json({ error: "not_found" }, { status: 404 });
  }

  const { error } = await db
    .from("singers")
    .update({ notes: stripFastPass(row.notes) })
    .eq("id", id);
  if (error) {
    return NextResponse.json({ error: "server" }, { status: 500 });
  }

  try {
    await sendToBack(id);
  } catch {
    return NextResponse.json({ error: "server" }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}

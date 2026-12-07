import { NextResponse } from "next/server";
import { db, type Singer } from "@/lib/supabase";
import { isHostAuthed } from "@/lib/host-auth";
import { bumpToFront } from "@/lib/queue-ops";
import { fastPassNote, stripTipTap } from "@/lib/fast-pass";

// Host's answer to a "💸 Tapped tip" tag:
//   paid    → the Venmo came in: log the tip total, turn the row into a fast
//             pass and move it to the front (behind earlier fast passes)
//   dismiss → no money: just drop the tag
export async function POST(req: Request) {
  if (!(await isHostAuthed())) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const { id, action, total } = (await req.json().catch(() => ({}))) as {
    id?: string;
    action?: "paid" | "dismiss";
    total?: number;
  };
  const paid = action === "paid";
  if (
    !id ||
    (!paid && action !== "dismiss") ||
    (paid && (typeof total !== "number" || !Number.isFinite(total) || total < 1))
  ) {
    return NextResponse.json({ error: "bad_request" }, { status: 400 });
  }

  const { data: row } = await db
    .from("singers")
    .select("notes")
    .eq("id", id)
    .maybeSingle<Pick<Singer, "notes">>();
  if (!row) {
    return NextResponse.json({ error: "not_found" }, { status: 404 });
  }

  const rest = stripTipTap(row.notes);
  const amount = Math.round(total ?? 0);
  const update = paid
    ? { notes: [fastPassNote(amount), rest].filter(Boolean).join(" ").slice(0, 500), tip_total: amount }
    : { notes: rest };
  const { error } = await db.from("singers").update(update).eq("id", id);
  if (error) {
    return NextResponse.json({ error: "server" }, { status: 500 });
  }

  if (paid) {
    try {
      await bumpToFront(id, { afterFastPass: true });
    } catch {
      return NextResponse.json({ error: "server" }, { status: 500 });
    }
  }
  return NextResponse.json({ ok: true });
}

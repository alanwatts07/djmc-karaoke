import { NextResponse } from "next/server";
import { db } from "@/lib/supabase";
import { isHostAuthed } from "@/lib/host-auth";

// Set a singer's tip_total (whole dollars). It's a set, not an add, so the
// host can fix a typo by entering the right number again.
export async function POST(req: Request) {
  if (!(await isHostAuthed())) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const { id, total } = (await req.json().catch(() => ({}))) as {
    id?: string;
    total?: number;
  };
  if (!id || typeof total !== "number" || !Number.isFinite(total)) {
    return NextResponse.json({ error: "bad_request" }, { status: 400 });
  }

  const newTotal = Math.max(0, Math.round(total));
  const { data, error } = await db
    .from("singers")
    .update({ tip_total: newTotal })
    .eq("id", id)
    .select("id");
  if (error) {
    return NextResponse.json({ error: "server" }, { status: 500 });
  }
  if (!data?.length) {
    return NextResponse.json({ error: "not_found" }, { status: 404 });
  }
  return NextResponse.json({ ok: true, tip_total: newTotal });
}

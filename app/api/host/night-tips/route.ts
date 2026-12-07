import { NextResponse } from "next/server";
import { db, type Singer } from "@/lib/supabase";
import { isHostAuthed } from "@/lib/host-auth";

export const dynamic = "force-dynamic";

// Every song from one archived night, with what the Stats tip figures are built
// from (tip_total + the fast-pass note), so the host can correct past tips.
export async function GET(req: Request) {
  if (!(await isHostAuthed())) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const nightId = new URL(req.url).searchParams.get("night_id");
  if (!nightId) {
    return NextResponse.json({ error: "bad_request" }, { status: 400 });
  }

  const { data, error } = await db
    .from("singers")
    .select("id, stage_name, song, notes, tip_total, started_singing_at")
    .eq("night_id", nightId)
    .order("submitted_at", { ascending: true })
    .returns<
      Pick<Singer, "id" | "stage_name" | "song" | "notes" | "tip_total" | "started_singing_at">[]
    >();
  if (error) {
    return NextResponse.json({ error: "server" }, { status: 500 });
  }

  return NextResponse.json(
    { songs: data ?? [] },
    { headers: { "Cache-Control": "no-store" } },
  );
}

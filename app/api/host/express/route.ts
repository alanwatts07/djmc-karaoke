import { NextResponse } from "next/server";
import { isHostAuthed } from "@/lib/host-auth";
import { bumpToFront } from "@/lib/queue-ops";

// Bump a singer to the slot right after the currently-singing person (or to
// the top if nobody is singing). Other rotation singers slide down by one.
export async function POST(req: Request) {
  if (!(await isHostAuthed())) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const { id } = (await req.json().catch(() => ({}))) as { id?: string };
  if (!id) {
    return NextResponse.json({ error: "bad_request" }, { status: 400 });
  }

  try {
    if (!(await bumpToFront(id))) {
      return NextResponse.json({ error: "not_found" }, { status: 404 });
    }
  } catch {
    return NextResponse.json({ error: "server" }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}

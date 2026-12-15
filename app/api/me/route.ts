import { NextResponse } from "next/server";
import { loadSetlist } from "@/lib/singer-history";
import { getSingerToken } from "@/lib/singer-token";
import { isSessionOpen } from "@/lib/session";

export const dynamic = "force-dynamic";

export async function GET() {
  const token = await getSingerToken();
  const sessionOpen = await isSessionOpen();

  if (!token) {
    return NextResponse.json(
      { songs: [], nights: [], sessionOpen },
      { headers: { "Cache-Control": "no-store" } },
    );
  }

  let songs, nights;
  try {
    ({ songs, nights } = await loadSetlist(token));
  } catch (e) {
    console.error("me fetch failed", e);
    return NextResponse.json({ error: "server" }, { status: 500 });
  }

  return NextResponse.json(
    { songs, nights, sessionOpen },
    { headers: { "Cache-Control": "no-store" } },
  );
}

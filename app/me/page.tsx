import { redirect } from "next/navigation";
import { loadSetlist } from "@/lib/singer-history";
import { getSingerToken } from "@/lib/singer-token";
import { isSessionOpen } from "@/lib/session";
import SongsView from "./songs-view";

export const dynamic = "force-dynamic";

export default async function MePage() {
  const token = await getSingerToken();
  if (!token) {
    redirect("/");
  }

  const { songs, nights } = await loadSetlist(token);
  if (songs.length === 0) {
    redirect("/");
  }

  const sessionOpen = await isSessionOpen();

  return (
    <SongsView
      initialSongs={songs}
      initialNights={nights}
      initialSessionOpen={sessionOpen}
    />
  );
}

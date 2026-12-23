// Christmas song ideas for themed nights (/christmas). The button only shows in the week before a
// Christmas-themed night (theme: "christmas" in lib/schedule.ts) and during it. Edit the lists freely.
import { getUpcomingEvents } from "@/lib/schedule";

export type Song = { title: string; artist: string };

export const PARTY_SONGS: Song[] = [
  { title: "All I Want for Christmas Is You", artist: "Mariah Carey" },
  { title: "Last Christmas", artist: "Wham!" },
  { title: "Jingle Bell Rock", artist: "Bobby Helms" },
  { title: "Rockin' Around the Christmas Tree", artist: "Brenda Lee" },
  { title: "Feliz Navidad", artist: "José Feliciano" },
  { title: "A Holly Jolly Christmas", artist: "Burl Ives" },
  { title: "Run Rudolph Run", artist: "Chuck Berry" },
  { title: "Santa Tell Me", artist: "Ariana Grande" },
  { title: "Underneath the Tree", artist: "Kelly Clarkson" },
  { title: "Wonderful Christmastime", artist: "Paul McCartney" },
  { title: "Step Into Christmas", artist: "Elton John" },
  { title: "Christmas Wrapping", artist: "The Waitresses" },
  { title: "Grandma Got Run Over by a Reindeer", artist: "Elmo & Patsy" },
  { title: "Christmas in Hollis", artist: "Run-DMC" },
  { title: "You're a Mean One, Mr. Grinch", artist: "Thurl Ravenscroft" },
  { title: "Mistletoe", artist: "Justin Bieber" },
];

export const CLASSIC_SONGS: Song[] = [
  { title: "Blue Christmas", artist: "Elvis Presley" },
  { title: "Santa Baby", artist: "Eartha Kitt" },
  { title: "It's Beginning to Look a Lot Like Christmas", artist: "Michael Bublé" },
  { title: "Let It Snow! Let It Snow! Let It Snow!", artist: "Dean Martin" },
  { title: "White Christmas", artist: "Bing Crosby" },
  { title: "The Christmas Song", artist: "Nat King Cole" },
  { title: "Have Yourself a Merry Little Christmas", artist: "Judy Garland" },
  { title: "Christmas (Baby Please Come Home)", artist: "Darlene Love" },
  { title: "Happy Xmas (War Is Over)", artist: "John Lennon & Yoko Ono" },
  { title: "Fairytale of New York", artist: "The Pogues ft. Kirsty MacColl" },
  { title: "Little Saint Nick", artist: "The Beach Boys" },
  { title: "Sleigh Ride", artist: "The Ronettes" },
  { title: "Rudolph the Red-Nosed Reindeer", artist: "Gene Autry" },
  { title: "O Holy Night", artist: "for the big voices" },
];

export const christmasSongText = (s: Song) => (s.artist.startsWith("for ") ? s.title : `${s.title} - ${s.artist}`);

const WEEK = 7 * 24 * 60 * 60 * 1000;

/** True from a week before a Christmas-themed night until it's over (getUpcomingEvents keeps it ~6h past its start). */
export function christmasSoon(now = new Date()): boolean {
  // Keep the button up through Christmas Day (Eastern), whatever the schedule says.
  const [m, d] = new Intl.DateTimeFormat("en-US", { timeZone: "America/New_York", month: "numeric", day: "numeric" })
    .format(now).split("/").map(Number);
  if (m === 12 && d >= 15 && d <= 25) return true;
  return getUpcomingEvents(10, now).some((e) => e.theme === "christmas" && e.start.getTime() - now.getTime() <= WEEK);
}

// Songs DJ MC will duet with anyone ("Duet with DJ MC" button, /duet).
// Edit this list to add or drop songs. Started from the duets DJ MC has actually sung
// at past nights (from the sign-up history), plus In the End.
export type Duet = { title: string; artist: string };

export const DUETS: Duet[] = [
  { title: "In the End", artist: "Linkin Park" },
  { title: "American Boy", artist: "Estelle ft. Kanye West" },
  { title: "All of the Lights", artist: "Kanye West" },
  { title: "Smack That", artist: "Akon ft. Eminem" },
  { title: "Colt 45", artist: "Afroman" },
  { title: "My Humps", artist: "Black Eyed Peas" },
  { title: "Dance Monkey", artist: "Tones and I" },
  { title: "Roll in Peace", artist: "Kodak Black ft. XXXTentacion" },
];

export const duetSongText = (d: Duet) => `${d.title} - ${d.artist} (duet with DJ MC)`;

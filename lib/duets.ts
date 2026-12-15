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

// Classic duets for two friends who can't think of one (/duet, second list).
// Well-known karaoke duets; edit freely.
export const FRIEND_DUETS: Duet[] = [
  { title: "Islands in the Stream", artist: "Kenny Rogers & Dolly Parton" },
  { title: "Don't Go Breaking My Heart", artist: "Elton John & Kiki Dee" },
  { title: "(I've Had) The Time of My Life", artist: "Bill Medley & Jennifer Warnes" },
  { title: "Summer Nights", artist: "Grease" },
  { title: "You're the One That I Want", artist: "Grease" },
  { title: "Shallow", artist: "Lady Gaga & Bradley Cooper" },
  { title: "Picture", artist: "Kid Rock ft. Sheryl Crow" },
  { title: "Under Pressure", artist: "Queen & David Bowie" },
  { title: "Ain't No Mountain High Enough", artist: "Marvin Gaye & Tammi Terrell" },
  { title: "Don't You Want Me", artist: "The Human League" },
  { title: "Love Shack", artist: "The B-52's" },
  { title: "My Boo", artist: "Usher & Alicia Keys" },
  { title: "Empire State of Mind", artist: "Jay-Z & Alicia Keys" },
  { title: "Need You Now", artist: "Lady A" },
  { title: "Jackson", artist: "Johnny Cash & June Carter" },
  { title: "Stop Draggin' My Heart Around", artist: "Stevie Nicks & Tom Petty" },
  { title: "Endless Love", artist: "Diana Ross & Lionel Richie" },
  { title: "I Got You Babe", artist: "Sonny & Cher" },
  { title: "Señorita", artist: "Shawn Mendes & Camila Cabello" },
  { title: "It Takes Two", artist: "Rob Base & DJ E-Z Rock" },
  { title: "Baby, It's Cold Outside", artist: "Dean Martin version (holiday)" },
  { title: "Fairytale of New York", artist: "The Pogues ft. Kirsty MacColl (holiday)" },
];

export const friendSongText = (d: Duet) => `${d.title} - ${d.artist.replace(/ \((holiday)\)$/, "").replace(/ version$/, "")}`;

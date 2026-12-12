// Canonical name/song resolution for karaoke stats.
//
// This is HAND-BUILT, not regex. Every mapping was reviewed by eye against the
// real sign-up data. The goal: know who has sung what, and how many times,
// across nights — even though people type their name and song differently each
// visit ("Matt" / "Matthew", "Don't stop believing" / "...- journey.").
//
// How it works:
//   - SINGER_ALIASES maps a raw stage_name (exactly as stored) to one or more
//     canonical singers. Duets/groups credit EACH member (per product decision),
//     so "Lils + Jenna" -> ["Lils", "Jenna"].
//   - SONG_ALIASES maps a raw song to a canonical "Title — Artist".
//   - Anything NOT in a map falls back to a trimmed copy of itself AND is
//     reported by `bun run scripts/normalize-review.ts` so it can be added.
//
// Post-night workflow: run the review script, hand the unmapped list to Claude,
// confirm the uncertain ones, append here, commit. See scripts/normalize-review.ts.
//
// Lines tagged `UNSURE:` are best guesses awaiting confirmation from the host.

// ── Singers ────────────────────────────────────────────────────────────────
// raw stage_name -> canonical singer name(s)
export const SINGER_ALIASES: Record<string, string[]> = {
  // Poeme is a person in their own right (confirmed by host). Combined names
  // are duets that credit both members.
  Poeme: ["Poeme"],
  "Matt poeme": ["Matt", "Poeme"],
  "Poeme Matt": ["Poeme", "Matt"],
  "Poeme erin": ["Poeme", "Erin"],

  // Matt and Matthew are DIFFERENT people (confirmed).
  Matt: ["Matt"],
  Matthew: ["Matthew"],

  Lils: ["Lils"],
  lils: ["Lils"],
  "Lils + jena": ["Lils", "Jenna"],
  "lils & Jenna": ["Lils", "Jenna"],
  Jenna: ["Jenna"],

  Jordan: ["Jordan"],
  caitlin: ["Caitlin"],

  Belle: ["Belle"],
  "Belle Katey": ["Belle", "Katy"],

  Ryn: ["Ryn"],
  Dennis: ["Dennis"],

  // Two different Marias (confirmed).
  Maria: ["Maria"],
  "Maria G": ["Maria G"],
  "Maria G.": ["Maria G"],

  Stephanie: ["Stephanie"],
  Charlie: ["Charlie"],
  Kelso: ["Kelso"],
  "Joey Bonez": ["Joey Bonez"],

  // Two different Kyles (confirmed).
  "Wild Kyle": ["Wild Kyle"],
  Kyle: ["Kyle"],

  Shane: ["Shane"],

  // Sam S., Sam Mac, and Sammie are three DIFFERENT people (confirmed).
  "Sam s.": ["Sam S."],
  "Sam Mac": ["Sam Mac"], // shares device token with "Sami And Matty" -> Sami = Sam Mac
  "Sami And Matty": ["Sam Mac", "Matty"],
  Sammie: ["Sammie"],

  Dana: ["Dana"],
  Amber: ["Amber"],

  // David and David Little are the same person (confirmed) -> "David".
  David: ["David"],
  "David Little (like Chicken Or Stewart)": ["David"],

  Hgonit: ["Hgonit"], // real person (confirmed)
  Lala: ["Lala"],
  Vanessa: ["Vanessa"],
  Elian: ["Elian"],
  Seth: ["Seth"],
  sofia: ["Sofia"],
  Bailey: ["Bailey"],

  Deann: ["Deann"],
  "Deann and lee": ["Deann", "Lee"],

  // Mike + Brian duo, spelled three ways
  "Mike Brian": ["Mike", "Brian"],
  "Mike and Brian": ["Mike", "Brian"],
  "Brian mike": ["Mike", "Brian"],

  Johnny: ["Johnny"],
  Brad: ["Brad"],
  Justin: ["Justin"],
  Ashley: ["Ashley"],
  Nathan: ["Nathan"],
  Tyler: ["Tyler"],
  Hector: ["Hector"],
  Jillian: ["Jillian"],

  // Katie / Katey are the same person, actually spelled "Katy" (confirmed).
  Katie: ["Katy"],
  Katey: ["Katy"],

  Kids: ["Kids"], // not a real singer (a group of kids)
  Chris: ["Chris"],
  Hunter: ["Hunter"],
  "The Reunions": ["The Reunions"],
  Amalia: ["Amalia"],
  X: ["X"], // real singer (confirmed)
  Jeff: ["Jeff"],
  "Ben Dover": ["Ben Dover"], // joke name
  "White girls": ["White girls"],
  "Nata Liza and ida": ["Nata", "Liza", "Ida"],
  Travis: ["Travis"],
  Serge: ["Serge"], // shares a phone token with Courtney (a couple), NOT the same person
  Jenny: ["Jenny"], // distinct from Jenna
  "Jacob Hooper": ["Jacob Hooper"],
  Evan: ["Evan"],
  SLOTH: ["SLOTH"],
  Mar: ["Mar"], // real singer (confirmed)
  Ali: ["Ali"],

  // Katelyn + Lea duo, two spellings
  "Katelyn And Lea": ["Katelyn", "Lea"],
  "Lea & Katelyn": ["Katelyn", "Lea"],

  Lindsey: ["Lindsey"],
  Joyous: ["Joyous"],
  Courtney: ["Courtney"],
  sydney: ["Sydney"],

  // Becca / Becka / Rebecca all the same person (confirmed).
  Becka: ["Becca"],
  Becca: ["Becca"],
  Rebecca: ["Becca"],

  Alex: ["Alex"],
  Peter: ["Peter"],
  Gino: ["Gino"],
  Lisa: ["Lisa"],
  Christina: ["Christina"],
  Sherry: ["Sherry"],

  "Emma, Olivia, Isabelle": ["Emma", "Olivia", "Isabelle"],
  "is and liv": ["Isabelle", "Olivia"], // confirmed

  // Shaun / shawn are the same person (confirmed).
  Shaun: ["Shawn"],
  shawn: ["Shawn"],
  Kristle: ["Kristle"],
  Elizabeth: ["Elizabeth"],
  Connor: ["Connor"],

  // ── Added from the Jul 19, 2026 night ──
  Liz: ["Liz"],
  // Song title got typed into the name field; this row is Matt singing "Without Me".
  "Without me": ["Matt"],

  // ── Added from the Jul 24–25, 2026 nights ──
  Sloth: ["SLOTH"], // same person as SLOTH, just lowercased
  brassie: ["Brassie"],
  Julia: ["Julia"],
  Luke: ["Luke"],
  Devin: ["Devin"],
  Angel: ["Angel"],
  Bill: ["Bill"],
  Sweetpea: ["Sweetpea"],
  // "Lisa and Big T" duo, entered two garbled ways (one with the song title in
  // the name field). Credit both members, per the duet convention.
  "List and big t": ["Lisa", "Big T"],
  "Drunk in love": ["Lisa", "Big T"],
  // Distinct from the earlier "Liz" — host confirms this one has only sung Macarena.
  Lizzy: ["Lizzy"],
};

// ── Songs ──────────────────────────────────────────────────────────────────
// raw song -> "Title — Artist"
export const SONG_ALIASES: Record<string, string> = {
  "Beat it": "Beat It — Michael Jackson",
  "Sometimes when we touch": "Sometimes When We Touch — Dan Hill",
  "Love lockdown": "Love Lockdown — Kanye West",
  "Mr brightside": "Mr. Brightside — The Killers",
  "American boy": "American Boy — Estelle",
  "You outta know": "You Oughta Know — Alanis Morissette",
  "Like a virgin": "Like a Virgin — Madonna",
  "My way": "My Way — Frank Sinatra",
  "Frank Sinatra-My way": "My Way — Frank Sinatra",
  "Modern baseball- tears over beers": "Tears Over Beers — Modern Baseball",
  "Modern baseball - tears over beers": "Tears Over Beers — Modern Baseball",
  "Take me to church": "Take Me to Church — Hozier",
  Dragula: "Dragula — Rob Zombie",
  "Rob zombie dragula": "Dragula — Rob Zombie",
  "Dragula rob zombie": "Dragula — Rob Zombie",
  "It's my life bon jovi": "It's My Life — Bon Jovi",
  "Hotel california": "Hotel California — Eagles",
  "Shoop salt pepper": "Shoop — Salt-N-Pepa",
  "What's up four non": "What's Up? — 4 Non Blondes",
  "Im not the only one (Sam smith)": "I'm Not the Only One — Sam Smith",
  "Johnny Went Down to Hell - Thomas Mac": "Johnny Went Down to Hell — Thomas Mac", // UNSURE
  "Just a girl": "Just a Girl — No Doubt",
  "No Doubt - Just a Girl": "Just a Girl — No Doubt",
  "Harry Styles - Falling": "Falling — Harry Styles",
  Barricuda: "Barracuda — Heart",
  "the way i am - eminem": "The Way I Am — Eminem",
  "Before I forget": "Before I Forget — Slipknot",
  "Turn the page bob seger": "Turn the Page — Bob Seger",
  "Hate myself for loving": "I Hate Myself for Loving You — Joan Jett",
  "Meet me halfway": "Meet Me Halfway — Black Eyed Peas",
  "I forget": "I Forget — (unknown)", // UNSURE
  "I can't get no": "(I Can't Get No) Satisfaction — The Rolling Stones",
  "Toxic Britney Spears": "Toxic — Britney Spears",
  Toxic: "Toxic — Britney Spears",
  "December 1963": "December, 1963 (Oh What a Night) — The Four Seasons",
  "Man that I need olivia": "Man I Need — Olivia Dean",
  "Man I need olivia": "Man I Need — Olivia Dean",
  "Man olivia": "Man I Need — Olivia Dean",
  "Man I need": "Man I Need — Olivia Dean",
  "Smooth santana": "Smooth — Santana",
  "Santana smooth": "Smooth — Santana",
  Stronger: "Stronger — Kanye West", // UNSURE: Kanye or Kelly Clarkson?
  "Evanescence My Immortal": "My Immortal — Evanescence",
  "Cooper Alan plead the fifth": "Plead the Fifth — Cooper Alan",
  "Party in use": "Party in the U.S.A. — Miley Cyrus",
  "Greatest love of all whitney": "Greatest Love of All — Whitney Houston",
  "I have nothing whitney": "I Have Nothing — Whitney Houston",
  "I wanna be like you did bader": "I Wanna Be Like You — (unknown)", // UNSURE
  "A boy named sue Johnny": "A Boy Named Sue — Johnny Cash",
  "Colt 45": "Colt 45 — Afroman",
  "Don't stop believing": "Don't Stop Believin' — Journey",
  "Don't stop believing- journey.": "Don't Stop Believin' — Journey",
  "What's my name": "What's My Name? — Rihanna",
  "Too sweet hozier": "Too Sweet — Hozier",
  "Valerie - Amy Winehouse": "Valerie — Amy Winehouse",
  "Problem igggy": "Problem — Ariana Grande",
  "The pretenders stand by me": "I'll Stand by You — The Pretenders",
  "Singwagon Dixie chicks": "Sin Wagon — Dixie Chicks",
  "Xo tour": "XO Tour Llif3 — Lil Uzi Vert",
  "Nickelbakc this is how": "How You Remind Me — Nickelback",
  "Coheed and Cambria - the suffering": "The Suffering — Coheed and Cambria",
  Saltwater: "Saltwater — (unknown)", // UNSURE
  Poison: "Poison — Bell Biv DeVoe", // UNSURE: BBD or Alice Cooper?
  "You and I lady gaga": "You and I — Lady Gaga",
  "Exs and ohs": "Ex's & Oh's — Elle King",
  "He loves me by Jill Scott": "He Loves Me (Lyzel in E Flat) — Jill Scott",
  "Friends in low places": "Friends in Low Places — Garth Brooks",
  "Finger eleven paralyzer": "Paralyzer — Finger Eleven",
  "One step at a time jordyn sparks": "One Step at a Time — Jordin Sparks",
  "Charlie devil went down to": "The Devil Went Down to Georgia — Charlie Daniels Band",
  "So what pinj": "So What — P!nk",
  "Dreams and nightmares": "Dreams and Nightmares — Meek Mill",
  "Save a horse (ride a cowboy)": "Save a Horse (Ride a Cowboy) — Big & Rich",
  "Big and rich - save a horse ride a cowboy":
    "Save a Horse (Ride a Cowboy) — Big & Rich",
  "Heartless kanye": "Heartless — Kanye West",
  "Just dance": "Just Dance — Lady Gaga",
  "Fly away Lenny": "Fly Away — Lenny Kravitz",
  "Sweet Caroline": "Sweet Caroline — Neil Diamond",
  "Mercy by Duffy": "Mercy — Duffy",
  "I'll be there": "I'll Be There — Jackson 5", // UNSURE: Jackson 5 or Mariah?
  "Fuck you- celo green": "Fuck You (Forget You) — CeeLo Green",
  "Celo green- fuck you": "Fuck You (Forget You) — CeeLo Green",
  "The foundations - Build me up buttercup":
    "Build Me Up Buttercup — The Foundations",
  "Tquilaa Ella langley": "Tequila — Ella Langley", // UNSURE
  "Blame Brett - the beaches": "Blame Brett — The Beaches",
  "Angel of mine": "Angel of Mine — Monica", // UNSURE: Monica or Eternal?
  "You and I by Ingrid Michaelson": "You and I — Ingrid Michaelson",
  Crazy: "Crazy — (unknown)", // UNSURE: Gnarls Barkley / Patsy Cline / Aerosmith?
  "Locked outta heaven": "Locked Out of Heaven — Bruno Mars",
  "Sleeping with sirens - If you can't hang":
    "If You Can't Hang — Sleeping with Sirens",
  Somethifn: "Something — (unknown)", // UNSURE: garbled
  "Tennessee whiskey": "Tennessee Whiskey — Chris Stapleton",
  "Ricky Montgomery- line without a hook":
    "Line Without a Hook — Ricky Montgomery",
  "Seven nation army": "Seven Nation Army — The White Stripes",
  "Say hey (i love you) - michael franti & spearhead":
    "Say Hey (I Love You) — Michael Franti & Spearhead",
  "Kiss me thru phone": "Kiss Me thru the Phone — Soulja Boy",
  "Blind melon no rain": "No Rain — Blind Melon",
  "When it rains.": "When It Rains — (unknown)", // UNSURE
  "Summer romance": "Summer Romance — (unknown)", // UNSURE
  "Bruno Mars grenade": "Grenade — Bruno Mars",
  "Bruno mars grenade": "Grenade — Bruno Mars",
  "Hooked on a feeling - blue suede": "Hooked on a Feeling — Blue Swede",
  "Passion fruit by Drake": "Passionfruit — Drake",
  "gives you hell-the all american rejects":
    "Gives You Hell — The All-American Rejects",
  "Redneck woman": "Redneck Woman — Gretchen Wilson",
  "All the lights": "All of the Lights — Kanye West",
  "Baby got back": "Baby Got Back — Sir Mix-a-Lot",
  "Symphony of destruction": "Symphony of Destruction — Megadeth",
  "The chain - Fleetwood Mac": "The Chain — Fleetwood Mac",
  "The chain": "The Chain — Fleetwood Mac",
  "Mamas broken heart": "Mama's Broken Heart — Miranda Lambert",
  "Teenage Dirtbag": "Teenage Dirtbag — Wheatus",
  "Britney Spears": "Toxic — Britney Spears", // UNSURE: artist only, guessed song
  "Rihanna Love on the brain": "Love on the Brain — Rihanna",
  "Love on the brain": "Love on the Brain — Rihanna",
  "Love in the brain": "Love on the Brain — Rihanna",
  "Love in the brain ": "Love on the Brain — Rihanna",
  "Love in": "Love on the Brain — Rihanna", // UNSURE: fragment
  "You pick this song or the other one if you have time lol —-love on the brain by Rihanna":
    "Love on the Brain — Rihanna",
  "dream a little dream of me- the mamas and papas":
    "Dream a Little Dream of Me — The Mamas & the Papas",
  "Dream a little dream of me- the mamas and papas":
    "Dream a Little Dream of Me — The Mamas & the Papas",
  "dream a little dream of me- the mamas and the papas":
    "Dream a Little Dream of Me — The Mamas & the Papas",
  "Love on top -Beyonce": "Love on Top — Beyoncé",
  "cumbersome - seven mary three": "Cumbersome — Seven Mary Three",
  "In too deep - sum 41": "In Too Deep — Sum 41",
  "Devil Always Made Me Think Twice": "Devil Always Made Me Think Twice — (unknown)", // UNSURE
  "Bring my to life": "Bring Me to Life — Evanescence",
  Something: "Something — The Beatles", // UNSURE: The Beatles?
  "My boo usher and Alicia keys": "My Boo — Usher & Alicia Keys",
  "rebel yell": "Rebel Yell — Billy Idol",
  "Just like jess James": "Just Like Jesse James — Cher",
  "Joan Jett-I love rock n roll": "I Love Rock 'n' Roll — Joan Jett",
  "It will rain Bruno mars": "It Will Rain — Bruno Mars",
  "Ain't no sunshine": "Ain't No Sunshine — Bill Withers",
  "Fast car Tracy chapman": "Fast Car — Tracy Chapman",
  "ride the storm-goldford": "Ride the Storm — Goldford", // UNSURE
  "Young Mc - bust a move": "Bust a Move — Young MC",
  "Final countdown": "The Final Countdown — Europe",
  Popular: "Popular — (unknown)", // UNSURE: Wicked / The Weeknd / Nada Surf?
  Amaze: "Amaze — (unknown)", // UNSURE
  "Monster lady gaga": "Monster — Lady Gaga",
  "Creep radiohead": "Creep — Radiohead",
  "Creep - radiohead": "Creep — Radiohead",
  "Killing me softly": "Killing Me Softly — Fugees",
  "Kill me softly": "Killing Me Softly — Fugees",
  Wonderwall: "Wonderwall — Oasis",
  "____": "(unknown)", // blank entry
  "Tears don't cry bullet for my Valentine":
    "Tears Don't Fall — Bullet for My Valentine",
  "Tracy Chapman one reason": "Give Me One Reason — Tracy Chapman",
  Pronises: "Promises — (unknown)", // UNSURE: garbled "Promises"
  "Die on this hill": "Die on This Hill — (unknown)", // UNSURE
  "Drake find your love": "Find Your Love — Drake",
  "man in the box - alice in chains": "Man in the Box — Alice in Chains",
  "My own worst enemy -lit": "My Own Worst Enemy — Lit",
  "regulate - warren g": "Regulate — Warren G",
  "Cooler than": "Cooler Than Me — Mike Posner",
  "Begging you": "Beggin' — Måneskin", // UNSURE
  "I'm made of wax Larry a day to remember":
    "I'm Made of Wax, Larry, What Are You Made Of? — A Day to Remember",
  "Counting crows round here": "Round Here — Counting Crows",
  "Living room tegan and sara": "Living Room — Tegan and Sara", // UNSURE
  "The weekend wicked games": "Wicked Games — The Weeknd",
  otherside: "Otherside — Red Hot Chili Peppers",
  nookie: "Nookie — Limp Bizkit",
  "Rocket man": "Rocket Man — Elton John",
  "Flowers- Miley": "Flowers — Miley Cyrus",
  "Long time day": "Long Time — (unknown)", // UNSURE
  "Lose control- teddy swims": "Lose Control — Teddy Swims",
  "White wedding": "White Wedding — Billy Idol",
  "Ja rule jlo I'm real": "I'm Real — Jennifer Lopez & Ja Rule",
  "Billie Jean - Michael Jackson": "Billie Jean — Michael Jackson",
  "That's life frank": "That's Life — Frank Sinatra",
  "Fame ryn Carrie": "Fame — Irene Cara", // UNSURE
  "Rich girl": "Rich Girl — Gwen Stefani", // UNSURE: Gwen Stefani or Hall & Oates?
  "Fiona apple bad girl": "Fiona Apple — (unknown song)", // UNSURE
  "Weezer- go away": "Go Away — Weezer", // UNSURE
  "aerials - system of a down": "Aerials — System of a Down",
  "Boom boom pow": "Boom Boom Pow — Black Eyed Peas",
  "Cafune-tek it": "Tek It — Cafuné",
  "Ozzy close my eyes forever":
    "Close My Eyes Forever — Ozzy Osbourne & Lita Ford",
  "Genie in a bottle": "Genie in a Bottle — Christina Aguilera",
  "Little big town Pontoon": "Pontoon — Little Big Town",
  "black sheep - metric or brie larson/scott pilgrim": "Black Sheep — Metric",
  "Weezer-island in the sun": "Island in the Sun — Weezer",
  "Jelly roll somebody save me": "Save Me — Jelly Roll",
  "Behind blue eyes": "Behind Blue Eyes — The Who",
  "Silent lucidity queens right": "Silent Lucidity — Queensrÿche",
  "Faith- George Michael": "Faith — George Michael",
  "Higher - Rihanna": "Higher — Rihanna",
  "dont do me like that": "Don't Do Me Like That — Tom Petty",
  "jumper by third eye blind": "Jumper — Third Eye Blind",
  "whats my age again": "What's My Age Again? — Blink-182",
  "What's going on": "What's Going On — Marvin Gaye", // UNSURE
  Radiohead: "Creep — Radiohead", // UNSURE: artist only, guessed song
  "Sweet but psycho": "Sweet but Psycho — Ava Max",

  // ── Added from the Jul 19, 2026 night ──
  "Finger eleven - paralyzer": "Paralyzer — Finger Eleven",
  "Dandelion- Ella Langley": "Dandelion — Ella Langley",
  "Nothing Compares To You - Chris Cornell Version":
    "Nothing Compares 2 U — Chris Cornell",
  "Strawberry wine": "Strawberry Wine — Deana Carter",
  "Dream a little dream mamas and papas":
    "Dream a Little Dream of Me — The Mamas & the Papas",
  "What I want- Morgan wallen": "What I Want — Morgan Wallen",
  "Stand by me - Ben E. King": "Stand by Me — Ben E. King",
  Valerie: "Valerie — Amy Winehouse",
  // Song title accidentally entered in the name field; Matt sang Eminem's "Without Me".
  Eminem: "Without Me — Eminem",
  "Rob zombie-dragula with lily": "Dragula — Rob Zombie",
  Nutshell: "Nutshell — Alice in Chains",
  "Before he cheats": "Before He Cheats — Carrie Underwood",
  "I can't get no satisfaction": "(I Can't Get No) Satisfaction — The Rolling Stones",
  "Suds in the bucket": "Suds in the Bucket — Sara Evans",
  "A day to remember - I'm made of wax larry":
    "I'm Made of Wax, Larry, What Are You Made Of? — A Day to Remember",
  "Without me - Halsey": "Without Me — Halsey",
  "John #1 (NOT KATIE) - Freeebird": "Free Bird — Lynyrd Skynyrd",
  "Fuck you cee lo": "Fuck You (Forget You) — CeeLo Green",
  "Neil young old man": "Old Man — Neil Young",
  "Don't stop the music": "Don't Stop the Music — Rihanna",
  "No Hands": "No Hands — Waka Flocka Flame",
  "Tennessee Whiskey": "Tennessee Whiskey — Chris Stapleton",
  Smooth: "Smooth — Santana",
  "Never say never": "Never Say Never — Justin Bieber",
  // Liz picked this but it was never marked done — kept out of the leaderboard.
  "Oliver tree anything by him": "Oliver Tree — (unsung)",

  // ── Added from the Jul 24–25, 2026 nights ──
  "Crazy - gnarls barkley": "Crazy — Gnarls Barkley",
  "Pan!c at the disco- 9 in the afternoon":
    "Nine in the Afternoon — Panic! at the Disco",
  Rehab: "Rehab — Amy Winehouse",
  "Teenage dritbag": "Teenage Dirtbag — Wheatus",
  "Choosing Texas": "Choosin' Texas — Ella Langley",
  "Vianna Billy joel": "Vienna — Billy Joel",
  "Drunken love": "Drunk in Love — Beyoncé",
  Yay: "Drunk in Love — Beyoncé", // filler entry; the singer actually did Drunk in Love
  "Lisa Lisa all cried out": "All Cried Out — Lisa Lisa and Cult Jam",
  "Loser beck": "Loser — Beck",
  "Beck loser": "Loser — Beck",
  "Dirty work- steely dan": "Dirty Work — Steely Dan",
  "Me and your mama - childish gambino": "Me and Your Mama — Childish Gambino",
  Twisted: "Twisted — Keith Sweat", // "girl you got me twisted over you"
  "orbiter by noah kahan": "Orbiter — Noah Kahan",
  "Green river credence clear water revival":
    "Green River — Creedence Clearwater Revival",
  "Money for nothing": "Money for Nothing — Dire Straits",
  "Whenever Wherever by Shakira": "Whenever, Wherever — Shakira",
  "Heaven can wait": "Heaven Can Wait — Meat Loaf",
  "Hey jealousy": "Hey Jealousy — Gin Blossoms",
  "Skid row 18 to lige": "18 and Life — Skid Row",
  "Skid row": "18 and Life — Skid Row", // best guess from the companion entry
  "Proud Mary by Tina Turner": "Proud Mary — Tina Turner",
  "Lump presidents of the USA":
    "Lump — The Presidents of the United States of America",
  "Earth wind and fire- cant hide love": "Can't Hide Love — Earth, Wind & Fire",
  "Doing time- sublime": "Doin' Time — Sublime",
  "Son of a preacher man": "Son of a Preacher Man — Dusty Springfield",
  "Amy winehouse - valerie": "Valerie — Amy Winehouse",
  "Inside out": "Inside Out — Spoon",
  "Gimme the loot": "Gimme the Loot — The Notorious B.I.G.",
  "Bust a move": "Bust a Move — Young MC",
  Brandy: "Brandy (You're a Fine Girl) — Looking Glass",
  "Valerie Amy whine house": "Valerie — Amy Winehouse",
  "Man I need Olivia dean": "Man I Need — Olivia Dean",
  "Bad romance": "Bad Romance — Lady Gaga",
  "Freestyle lil baby": "Freestyle — Lil Baby",
  Macarena: "Macarena — Los del Río",
  September: "September — Earth, Wind & Fire",
  "Back to black": "Back to Black — Amy Winehouse",
  "Went for the wind": "Weren't for the Wind — Ella Langley", // misheard title
  // ── Bulk pass 2026-12-12: shorthand from all archived nights (Claude, reviewed by eye).
  //    UNSURE lines are best guesses; confirm or fix. Junk like "Song" / "Idk" / names stays unmapped on purpose.
  "Simple man": "Simple Man — Lynyrd Skynyrd",
  "You got it bad": "U Got It Bad — Usher",
  "You got it bad ushed": "U Got It Bad — Usher",
  "Mutt": "Mutt — Blink-182",
  "My own worst enemy": "My Own Worst Enemy — Lit",
  "My own worst enemy- Litt": "My Own Worst Enemy — Lit",
  "What I got": "What I Got — Sublime",
  "Badfish": "Badfish — Sublime",
  "Badfosh": "Badfish — Sublime",
  "Burning house": "Burning House — Cam",
  "Burning house cam": "Burning House — Cam",
  "Made of wax": "I'm Made of Wax, Larry, What Are You Made Of? — A Day to Remember",
  "A day to remember made of wax": "I'm Made of Wax, Larry, What Are You Made Of? — A Day to Remember",
  "A day to wax": "I'm Made of Wax, Larry, What Are You Made Of? — A Day to Remember",
  "If it means a lot to you": "If It Means a Lot to You — A Day to Remember",
  "If it means a lot day to": "If It Means a Lot to You — A Day to Remember",
  "That's life": "That's Life — Frank Sinatra",
  "Frank Sinatra - that's life": "That's Life — Frank Sinatra",
  "Purple rain": "Purple Rain — Prince",
  "Trojans": "Trojans — Atlas Genius",
  "Trap queen": "Trap Queen — Fetty Wap",
  "Fetty wap trap queen": "Trap Queen — Fetty Wap",
  "Something in the orange": "Something in the Orange — Zach Bryan",
  "Something. In the orange (last)": "Something in the Orange — Zach Bryan",
  "Fuck you": "Fuck You (Forget You) — CeeLo Green",
  "Unwritten": "Unwritten — Natasha Bedingfield",
  "Kryptonite": "Kryptonite — 3 Doors Down",
  "Cryptonite 3 doors down": "Kryptonite — 3 Doors Down",
  "It's ok I'm ok- Tate McRae": "It's ok I'm ok — Tate McRae",
  "It's ok I'm ok - Tate mcrae": "It's ok I'm ok — Tate McRae",
  "Can't tell me nothing": "Can't Tell Me Nothing — Kanye West",
  "Love the way you lie": "Love the Way You Lie — Eminem ft. Rihanna",
  "Interstate love song": "Interstate Love Song — Stone Temple Pilots",
  "Decode - Paramore": "Decode — Paramore",
  "I write sins not tragedies": "I Write Sins Not Tragedies — Panic! at the Disco",
  "I write sins not tragadies": "I Write Sins Not Tragedies — Panic! at the Disco",
  "Rein me in by Olivia dean": "Rein Me In — Olivia Dean",
  "rein me in by olivia dean": "Rein Me In — Olivia Dean",
  "Roadhouse blues": "Roadhouse Blues — The Doors",
  "Come together": "Come Together — The Beatles",
  "Paralyzer": "Paralyzer — Finger Eleven",
  "Freak on a leash": "Freak on a Leash — Korn",
  "Canción del mariachi": "Canción del Mariachi — Los Lobos & Antonio Banderas",
  "Dreams": "Dreams — Fleetwood Mac",
  "Dreams fleetwood": "Dreams — Fleetwood Mac",
  "Dreams  fleetwood": "Dreams — Fleetwood Mac",
  "dreams - fleetwood mac": "Dreams — Fleetwood Mac",
  "Caroline": "Caroline — Aminé", // UNSURE
  "Amine Caroline": "Caroline — Aminé",
  "Break stuff": "Break Stuff — Limp Bizkit",
  "Rearranged": "Re-Arranged — Limp Bizkit",
  "She's electric": "She's Electric — Oasis",
  "Cardi b wap": "WAP — Cardi B",
  "Too legit to quit": "Too Legit to Quit — MC Hammer",
  "Pink pony club": "Pink Pony Club — Chappell Roan",
  "Bohemian Rhapsody": "Bohemian Rhapsody — Queen",
  "Bohemian rhapsody": "Bohemian Rhapsody — Queen",
  "Audrey Hobart- sue me": "Sue Me — Audrey Hobert",
  "Sue me- Audrey Hobert": "Sue Me — Audrey Hobert",
  "Love shack": "Love Shack — The B-52's",
  "What's this life for  crewd": "What's This Life For — Creed",
  "What's this life for creed": "What's This Life For — Creed",
  "What this life if for queen": "What's This Life For — Creed", // UNSURE
  "With arms with open": "With Arms Wide Open — Creed",
  "The cure - Olivia Rodrigo": "The Cure — Lady Gaga", // UNSURE
  "Party up": "Party Up (Up in Here) — DMX",
  "make you feel my love adele": "Make You Feel My Love — Adele",
  "Make you feel my love- Adele": "Make You Feel My Love — Adele",
  "piano man": "Piano Man — Billy Joel",
  "Piano man": "Piano Man — Billy Joel",
  "Journey separate ways": "Separate Ways (Worlds Apart) — Journey",
  "Sesperate ways": "Separate Ways (Worlds Apart) — Journey",
  "Blue bayou Linda Rondatat version (Karafun)": "Blue Bayou — Linda Ronstadt",
  "Ashanti baby": "Baby — Ashanti",
  "listen by beyonce": "Listen — Beyoncé",
  "Woman in love": "Woman in Love — Barbra Streisand",
  "Under the bridge": "Under the Bridge — Red Hot Chili Peppers",
  "Red hot chili peppers - under the bridge": "Under the Bridge — Red Hot Chili Peppers",
  "Don't stop me now": "Don't Stop Me Now — Queen",
  "Stacies mom": "Stacy's Mom — Fountains of Wayne",
  "Stacys mom - bowling for soup": "Stacy's Mom — Fountains of Wayne",
  "tonight tonight - smashing pumpkins": "Tonight, Tonight — The Smashing Pumpkins",
  "My humps black eyed peas": "My Humps — Black Eyed Peas",
  "Como La flor- always Kara fun if you have it": "Como la Flor — Selena",
  "Gin and juice": "Gin and Juice — Snoop Dogg",
  "Gon and juice": "Gin and Juice — Snoop Dogg",
  "Pretty woman": "Oh, Pretty Woman — Roy Orbison",
  "3d country geese": "3D Country — Geese",
  "love by keisha cole": "Love — Keyshia Cole",
  "Want you back - Jackson 5": "I Want You Back — Jackson 5",
  "Want u back - Jaxson 5": "I Want You Back — Jackson 5",
  "You no I'm not good": "You Know I'm No Good — Amy Winehouse",
  "No more 3LW": "No More (Baby I'ma Do Right) — 3LW",
  "Teenagers": "Teenagers — My Chemical Romance",
  "The weekend - often": "Often — The Weeknd",
  "Scar tissue": "Scar Tissue — Red Hot Chili Peppers",
  "Dance monkeyy": "Dance Monkey — Tones and I",
  "Dance monkey tones and i": "Dance Monkey — Tones and I",
  "Killing  me softly": "Killing Me Softly — Fugees",
  "Fugues-killing me softly": "Killing Me Softly — Fugees",
  "Life on Mars -David Bowie": "Life on Mars? — David Bowie",
  "Juicy biggy": "Juicy — The Notorious B.I.G.",
  "Juicy": "Juicy — The Notorious B.I.G.",
  "Rap god": "Rap God — Eminem",
  "Rap God": "Rap God — Eminem",
  "Just a friend": "Just a Friend — Biz Markie",
  "biz markie - just a friend": "Just a Friend — Biz Markie",
  "don’t look back in anger": "Don't Look Back in Anger — Oasis",
  "Oasis - Don’t look back in anger": "Don't Look Back in Anger — Oasis",
  "Crazy story king von": "Crazy Story — King Von",
  "Crazy story": "Crazy Story — King Von",
  "I'm yours Jason maraz": "I'm Yours — Jason Mraz",
  "Remix ignition": "Ignition (Remix) — R. Kelly",
  "Here without you": "Here Without You — 3 Doors Down",
  "mr bright side": "Mr. Brightside — The Killers",
  "Mr.brightside -the killers": "Mr. Brightside — The Killers",
  "The killers “ Mr . Brightside “": "Mr. Brightside — The Killers",
  "Mr.Brightside": "Mr. Brightside — The Killers",
  "I'm shady": "The Real Slim Shady — Eminem",
  "The real slim shady": "The Real Slim Shady — Eminem",
  "Shoop salt": "Shoop — Salt-N-Pepa",
  "Shoop by salt n peppa": "Shoop — Salt-N-Pepa",
  "Salt n Pepa - Shoop": "Shoop — Salt-N-Pepa",
  "Shoop": "Shoop — Salt-N-Pepa",
  "Down on me": "Down on Me — Jeremih", // UNSURE
  "18 by one direction": "18 — One Direction",
  "Locked up": "Locked Up — Akon",
  "Forgot about dre": "Forgot About Dre — Dr. Dre ft. Eminem",
  "Jealous labrynrh": "Jealous — Labrinth",
  "jealous by labyrinth": "Jealous — Labrinth",
  "Folsom prison blues": "Folsom Prison Blues — Johnny Cash",
  "Talk to myself- nessa Barrett": "Talk to Myself — Nessa Barrett", // UNSURE
  "Simple plan addicted": "Addicted — Simple Plan",
  "Kings of Leon: Sex on fire": "Sex on Fire — Kings of Leon",
  "Sex on fire": "Sex on Fire — Kings of Leon",
  "Kings of Leon - Sex on fire": "Sex on Fire — Kings of Leon",
  "The reason": "The Reason — Hoobastank",
  "The reason hobstank": "The Reason — Hoobastank",
  "Gmiie the loot": "Gimme the Loot — The Notorious B.I.G.",
  "Home the loot": "Gimme the Loot — The Notorious B.I.G.", // UNSURE
  "Possum kingdom toadies": "Possum Kingdom — Toadies",
  "What's up 4 non": "What's Up? — 4 Non Blondes",
  "What's up no blonde": "What's Up? — 4 Non Blondes",
  "Beautiful Christina agu": "Beautiful — Christina Aguilera",
  "Beautiful - Christina Aguilera": "Beautiful — Christina Aguilera",
  "A milli": "A Milli — Lil Wayne",
  "With or without you": "With or Without You — U2",
  "Fame David how": "Fame — David Bowie",
  "Breaking free- high school musical": "Breaking Free — High School Musical",
  "Need you now": "Need You Now — Lady A",
  "Smack that": "Smack That — Akon ft. Eminem",
  "I am the highway": "I Am the Highway — Audioslave",
  "Sugar we’re goin down": "Sugar, We're Goin Down — Fall Out Boy",
  "Sugar we’re going down": "Sugar, We're Goin Down — Fall Out Boy",
  "Yellow submine": "Yellow Submarine — The Beatles",
  "Bista move young mc": "Bust a Move — Young MC",
  "Country roads": "Take Me Home, Country Roads — John Denver",
  "Sympathy for the devil": "Sympathy for the Devil — The Rolling Stones",
  "I feel like a woman Shania Twain": "Man! I Feel Like a Woman! — Shania Twain",
  "Revelry - kings of leon": "Revelry — Kings of Leon",
  "Sin wagon": "Sin Wagon — Dixie Chicks",
  "Sports car rate macrea": "Sports Car — Tate McRae",
  "For the longest time- Billy joel": "The Longest Time — Billy Joel",
  "The Longest Time": "The Longest Time — Billy Joel",
  "Say ain't so": "Say It Ain't So — Weezer",
  "Say It Ain't So": "Say It Ain't So — Weezer",
  "behind these hazel eyes - kelly clarkson": "Behind These Hazel Eyes — Kelly Clarkson",
  "Don Omar pobre diabla": "Pobre Diabla — Don Omar",
  "Steppenwolf Born to be wild": "Born to Be Wild — Steppenwolf",
  "Born to be wild": "Born to Be Wild — Steppenwolf",
  "Hydr drake": "Hold On, We're Going Home — Drake", // UNSURE
  "Kiss from a rose": "Kiss from a Rose — Seal",
  "Loving cup": "Loving Cup — The Rolling Stones",
  "You oughta know - Alanis morrisette": "You Oughta Know — Alanis Morissette",
  "Black horse and a cherry tree": "Black Horse and the Cherry Tree — KT Tunstall",
  "Wonder wall": "Wonderwall — Oasis",
  "Bidy like a back ro": "Body Like a Back Road — Sam Hunt",
  "Sam Hunt body like a backoad": "Body Like a Back Road — Sam Hunt",
  "Body like a back road": "Body Like a Back Road — Sam Hunt",
  "Body like a back road.  Sam hunt": "Body Like a Back Road — Sam Hunt",
  "I will survive- Gloria gaynor": "I Will Survive — Gloria Gaynor",
  "I will survive": "I Will Survive — Gloria Gaynor",
  "Patience - Guns n Roses": "Patience — Guns N' Roses",
  "Stan Eminem": "Stan — Eminem",
  "Stan": "Stan — Eminem",
  "Silver springs -  Fleetwood Mac": "Silver Springs — Fleetwood Mac",
  "Ludacris what's you fantasy": "What's Your Fantasy — Ludacris",
  "Save a horse ride a cowboy": "Save a Horse (Ride a Cowboy) — Big & Rich",
  "Don’t stop believing - glee version": "Don't Stop Believin' — Journey",
  "Don’t stop believin - journey": "Don't Stop Believin' — Journey",
  "Smells like teen spirit": "Smells Like Teen Spirit — Nirvana",
  "smells like teen": "Smells Like Teen Spirit — Nirvana",
  "Smells": "Smells Like Teen Spirit — Nirvana",
  "Teenage spirit": "Smells Like Teen Spirit — Nirvana",
  "Choosing Texas. Ella Langley": "Choosin' Texas — Ella Langley",
  "Choosin Texas - Ella Langley": "Choosin' Texas — Ella Langley",
  "Flobots - Handlebars": "Handlebars — Flobots",
  "Rocking robin": "Rockin' Robin — Bobby Day",
  "Violent femmes bolster in the sun": "Blister in the Sun — Violent Femmes",
  "Someone like u": "Someone Like You — Adele",
  "Don’t Speak": "Don't Speak — No Doubt",
  "Fuck the pain away by Peaches": "Fuck the Pain Away — Peaches",
  "Two dozen roses": "Two Dozen Roses — Shenandoah",
  "Halsey bad at love.": "Bad at Love — Halsey",
  "Orbiter": "Orbiter — Noah Kahan",
  "Cats in the cradle by Harry Chapin": "Cat's in the Cradle — Harry Chapin",
  "Jodie sza": "Joni — SZA", // UNSURE
  "Toxic by Brittney spears": "Toxic — Britney Spears",
  "Elis coming three dog night": "Eli's Coming — Three Dog Night",
  "The Cramps I want to get in your pants": "I Wanna Get in Your Pants — The Cramps",
  "Only exception paramore": "The Only Exception — Paramore",
  "Walking on broken glass": "Walking on Broken Glass — Annie Lennox",
  "Courtesy of the red white and blue": "Courtesy of the Red, White and Blue — Toby Keith",
  "Courtesy of the red white and blue Toby Keith": "Courtesy of the Red, White and Blue — Toby Keith",
  "Toby keieth cowboy": "Should've Been a Cowboy — Toby Keith", // UNSURE
  "Sister Christian": "Sister Christian — Night Ranger",
  "Turn the page": "Turn the Page — Bob Seger",
  "Knee deep zac": "Knee Deep — Zac Brown Band",
  "House of the rising sun": "House of the Rising Sun — The Animals",
  "House of the rising": "House of the Rising Sun — The Animals",
  "House of rising sun": "House of the Rising Sun — The Animals",
  "Unforgiven": "The Unforgiven — Metallica", // UNSURE
  "Drgula": "Dragula — Rob Zombie",
  "Dragulq": "Dragula — Rob Zombie",
  "Redneck Woman": "Redneck Woman — Gretchen Wilson",
  "You’re so vain": "You're So Vain — Carly Simon",
  "Your so vain": "You're So Vain — Carly Simon",
  "Your so vane": "You're So Vain — Carly Simon",
  "The Zutons - Valerie": "Valerie — Amy Winehouse",
  "Valerie by Amy Winehouse": "Valerie — Amy Winehouse",
  "If I ain't got you - Alicia keys": "If I Ain't Got You — Alicia Keys",
  "Billy idol revel yell": "Rebel Yell — Billy Idol",
  "Billy Idol - Rebel Yell": "Rebel Yell — Billy Idol",
  "Rebel yell": "Rebel Yell — Billy Idol",
  "Hunger strike": "Hunger Strike — Temple of the Dog",
  "The guess who - these eyes": "These Eyes — The Guess Who",
  "The guess who these eyes": "These Eyes — The Guess Who",
  "Seven nation": "Seven Nation Army — The White Stripes",
  "Bella Kay-STOP": "STOP — Bella Kay", // UNSURE
  "Cheating women": "Cheatin' Woman — Lynyrd Skynyrd", // UNSURE
  "Cheating women lyrnerd": "Cheatin' Woman — Lynyrd Skynyrd",
  "Limp biscuit living it up": "Livin' It Up — Limp Bizkit",
  "Lovely day": "Lovely Day — Bill Withers",
  "Stop plush": "Plush — Stone Temple Pilots", // UNSURE
  "Since you been gone": "Since U Been Gone — Kelly Clarkson",
  "Justin Bieber -Baby": "Baby — Justin Bieber",
  "Cuz I'm the only one": "I'm Not the Only One — Sam Smith",
  "Better than I used to be Tim mcgraw": "Better Than I Used to Be — Tim McGraw",
  "Girl on fire Alicia keys": "Girl on Fire — Alicia Keys",
  "Bonnie rait something to talk": "Something to Talk About — Bonnie Raitt",
  "What's love got": "What's Love Got to Do with It — Tina Turner",
  "Whats love got to do": "What's Love Got to Do with It — Tina Turner",
  "Take me home tonight": "Take Me Home Tonight — Eddie Money",
  "Riptide": "Riptide — Vance Joy",
  "Smoke and a light- ole 60": "Smoke and a Light — Ole 60",
  "Blue suede hooked on a feeling": "Hooked on a Feeling — Blue Swede",
  "Iris": "Iris — Goo Goo Dolls",
  "Champagne supernova- oaisis": "Champagne Supernova — Oasis",
  "Drive incubus": "Drive — Incubus",
  "Incubus Drive": "Drive — Incubus",
  "I want it that way": "I Want It That Way — Backstreet Boys",
  "Heaven - bryan Adam's": "Heaven — Bryan Adams",
  "Tnt": "T.N.T. — AC/DC",
  "Bodies - drowning pool": "Bodies — Drowning Pool",
  "Bodies": "Bodies — Drowning Pool",
  "Greased lightning": "Greased Lightnin' — Grease",
  "greased lightning": "Greased Lightnin' — Grease",
  "Sublime santeria": "Santeria — Sublime",
  "Santeria": "Santeria — Sublime",
  "Where have you been": "Where Have You Been — Rihanna",
  "warren g - regulate": "Regulate — Warren G",
  "Regulate. Full song tho": "Regulate — Warren G",
  "Day after day badfinger": "Day After Day — Badfinger",
  "Otherside Red hot chili": "Otherside — Red Hot Chili Peppers",
  "mr brownstone": "Mr. Brownstone — Guns N' Roses",
  "Mr brownstone": "Mr. Brownstone — Guns N' Roses",
  "guns n roses - mr brownstone": "Mr. Brownstone — Guns N' Roses",
  "Tyler childers feathered indians": "Feathered Indians — Tyler Childers",
  "Toxity": "Toxicity — System of a Down",
  "Downtown - Macklemore": "Downtown — Macklemore & Ryan Lewis",
  "The looking glass - brandy": "Brandy (You're a Fine Girl) — Looking Glass",
  "U and ur hand- pink": "U + Ur Hand — P!nk",
  "You and you hand": "U + Ur Hand — P!nk",
  "Rolling in the deep": "Rolling in the Deep — Adele",
  "Adele Rolling in the Deep": "Rolling in the Deep — Adele",
  "Dear maria": "Dear Maria, Count Me In — All Time Low",
  "Black - Pearl Jam": "Black — Pearl Jam",
  "Black Pearl jam": "Black — Pearl Jam",
  "Black": "Black — Pearl Jam", // UNSURE
  "Picture Sheryl crow kid": "Picture — Kid Rock ft. Sheryl Crow",
  "Picture": "Picture — Kid Rock ft. Sheryl Crow", // UNSURE
  "Everytime we touch": "Everytime We Touch — Cascada",
  "Ayo tech": "Ayo Technology — 50 Cent",
  "Drunk in love- beyonce": "Drunk in Love — Beyoncé",
  "Longview": "Longview — Green Day",
  "It will rain": "It Will Rain — Bruno Mars",
  "Dirks Bentley I got a lot of leaving": "Lot of Leavin' Left to Do — Dierks Bentley", // UNSURE
  "Dial drunk - Noah Kahan": "Dial Drunk — Noah Kahan",
  "Careless whisper - George Michael (lol)": "Careless Whisper — George Michael",
  "Clint Eastwood - Gorillaz": "Clint Eastwood — Gorillaz",
  "Only girl": "Only Girl (In the World) — Rihanna",
  "I Miss You - Boink 182": "I Miss You — Blink-182",
  "Stick season- Noah kahah": "Stick Season — Noah Kahan",
  "Ramblin man": "Ramblin' Man — The Allman Brothers Band",
  "Billie Jean chriss cornell": "Billie Jean — Michael Jackson",
  "Puffle of mud she hates me": "She Hates Me — Puddle of Mudd",
  "Puddle of Mudd - She Fucking Hates Me": "She Hates Me — Puddle of Mudd",
  "Freshman": "The Freshmen — The Verve Pipe",
  "Tenacious d - Fuck her gently": "Fuck Her Gently — Tenacious D",
  "Hate myself for loving you": "I Hate Myself for Loving You — Joan Jett",
  "Hate myself": "I Hate Myself for Loving You — Joan Jett",
  "Hit me baby one more time": "...Baby One More Time — Britney Spears",
  "Hate everything about youh": "I Hate Everything About You — Three Days Grace",
  "grenade Bruno Mars": "Grenade — Bruno Mars",
  "One of those days limp": "My Way — Limp Bizkit", // UNSURE
  "New perspective": "New Perspective — Panic! at the Disco",
  "Pompei bastill": "Pompeii — Bastille",
  "Stand by me": "Stand by Me — Ben E. King",
  "Nine ball Zach Bryan": "Nine Ball — Zach Bryan",
  "Doing time": "Doin' Time — Sublime",
  "island in the sun": "Island in the Sun — Weezer",
  "My heart will go on celine": "My Heart Will Go On — Celine Dion",
  "Elderly woman behind something. Pearl jam": "Elderly Woman Behind the Counter in a Small Town — Pearl Jam",
  "Goldford- ride the storm": "Ride the Storm — Goldford",
  "ariels system of a down": "Aerials — System of a Down",
  "Cups (when I’m gone) - Anna kendrick": "Cups (When I'm Gone) — Anna Kendrick",
  "Cups": "Cups (When I'm Gone) — Anna Kendrick",
  "Complicated": "Complicated — Avril Lavigne",
  "Don’t let me get me - Pink": "Don't Let Me Get Me — P!nk",
  "AnnenMayKan-tereit- Tom’s diner": "Tom's Diner — AnnenMayKantereit & Giant Rooks",
  "I'm on one drake": "I'm on One — DJ Khaled ft. Drake",
  "Rockstar nickel back": "Rockstar — Nickelback",
  "Eyes without a face": "Eyes Without a Face — Billy Idol",
  "Brandi Carlile - The Story": "The Story — Brandi Carlile",
  "More hearts than mine ingress": "More Hearts Than Mine — Ingrid Andress",
  "Florence & The Machine - Ship to Wreck": "Ship to Wreck — Florence + the Machine",
  "Stella lefty boston": "Stella — Lefty Boston", // UNSURE
  "Rhianna- stay": "Stay — Rihanna",
  "Mrs officer - lil Wayne": "Mrs. Officer — Lil Wayne",
  "Lil Wayne-Mrs.Officer": "Mrs. Officer — Lil Wayne",
  "Lil Wayne-6foot 7foot": "6 Foot 7 Foot — Lil Wayne",
  "Today Smashing pumpkins": "Today — The Smashing Pumpkins",
  "Jet are you gonna be my girl": "Are You Gonna Be My Girl — Jet",
  "Rock wit u": "Rock wit U (Awww Baby) — Ashanti",
  "Love again dua lipa": "Love Again — Dua Lipa",
  "Sia titanium": "Titanium — David Guetta ft. Sia",
  "Katy Perry- waking up in Vegas": "Waking Up in Vegas — Katy Perry",
  "Vienna- Billy Joel": "Vienna — Billy Joel",
  "Car radio 21": "Car Radio — Twenty One Pilots",
  "Def Leppard “Pour Some sugar on me”": "Pour Some Sugar on Me — Def Leppard",
  "Pocket of sunshine": "Pocketful of Sunshine — Natasha Bedingfield",
  "Pardon Me -Incubus": "Pardon Me — Incubus",
  "311 Beautiful Disaster": "Beautiful Disaster — 311",
  "Wheatus teenage dirt bag": "Teenage Dirtbag — Wheatus",
  "Wheatus - Teenage Dirtbag": "Teenage Dirtbag — Wheatus",
  "Shallow lady gaga": "Shallow — Lady Gaga & Bradley Cooper",
  "Frank Sinatra- fly me to the moon": "Fly Me to the Moon — Frank Sinatra",
  "Loverboy Working for the weekend": "Working for the Weekend — Loverboy",
  "marilyn manson - dope show": "The Dope Show — Marilyn Manson",
  "TLC NO SCRUBS": "No Scrubs — TLC",
  "If heart has wings": "If My Heart Had Wings — Faith Hill", // UNSURE
  "Witchy women. Eagles": "Witchy Woman — Eagles",
  "My hero": "My Hero — Foo Fighters",
  "Blink 182 all the small things": "All the Small Things — Blink-182",
  "Rick Springfield “ Jesse’s Girl": "Jessie's Girl — Rick Springfield",
  "Cooler than me - Mike Posner": "Cooler Than Me — Mike Posner",
  "the doors - Alabama Song": "Alabama Song (Whisky Bar) — The Doors",
  "Maneater": "Maneater — Hall & Oates",
  "Carrie underwood last name": "Last Name — Carrie Underwood",
  "Whatever godsmack": "Whatever — Godsmack",
  "Season of witch": "Season of the Witch — Donovan",
  "Midnight train to Memphis": "Midnight Train to Memphis — Chris Stapleton", // UNSURE
  "Escape Rupert Holmes": "Escape (The Piña Colada Song) — Rupert Holmes",
  "ABBA- Super Trouper": "Super Trouper — ABBA",
  "Sweet lady tyrese": "Sweet Lady — Tyrese",
  "Heart shaped box": "Heart-Shaped Box — Nirvana",
  "All crowd out allure and 112": "All Cried Out — Allure ft. 112",
  "Pat benetar we belong": "We Belong — Pat Benatar",
  "Ain't it fun lady ante": "Ain't It Fun — Paramore", // UNSURE
  "Ain’t it fun": "Ain't It Fun — Paramore",
  "Fire and ice pat bene": "Fire and Ice — Pat Benatar",
  "Summer of 69- Bryan Adam’s": "Summer of '69 — Bryan Adams",
  "Shes like the wind": "She's Like the Wind — Patrick Swayze",
  "cake - short skirt long jacket": "Short Skirt/Long Jacket — Cake",
  "Gravity - John Mayer": "Gravity — John Mayer",
  "Leo dan yo se que": "Yo Sé Que Te Acordarás — Leo Dan",
  "Nothing compares": "Nothing Compares 2 U — Sinéad O'Connor",
  "Where does my heart beat now celine": "Where Does My Heart Beat Now — Celine Dion",
  "Better version of me by fiona apple": "Better Version of Me — Fiona Apple",
  "Strong enough by sheryl crow": "Strong Enough — Sheryl Crow",
  "I dont wanna wait by paula cole": "I Don't Want to Wait — Paula Cole",
  "Lips of an angel": "Lips of an Angel — Hinder",
  "Partie traumatic": "Partie Traumatic — Black Kids",
  "Big empty sto": "Big Empty — Stone Temple Pilots",
  "Messy by lola young": "Messy — Lola Young",
  "Superstition- Stevie wonder": "Superstition — Stevie Wonder",
  "Boots are made": "These Boots Are Made for Walkin' — Nancy Sinatra",
  "Fallen Alicia keys": "Fallin' — Alicia Keys",
  "Breath faith hill": "Breathe — Faith Hill",
  "Play my music Jonas": "Play My Music — Jonas Brothers",
  "No one alicoa": "No One — Alicia Keys",
  "Spider webs no doubt": "Spiderwebs — No Doubt",
  "Mona Lisa Lil Wayne": "Mona Lisa — Lil Wayne ft. Kendrick Lamar",
  "Tears for feara": "Everybody Wants to Rule the World — Tears for Fears", // UNSURE
  "Starman": "Starman — David Bowie",
  "The doors - Love her madly": "Love Her Madly — The Doors",
  "I'm not gonna teach your boyfriend how to dance with you": "I'm Not Gonna Teach Your Boyfriend How to Dance with You — Black Kids",
  "Keyshia Cole-I should have cheated": "I Should Have Cheated — Keyshia Cole",
  "Noah kahn orofit": "Orbiter — Noah Kahan", // UNSURE
  "Creep Radiohead": "Creep — Radiohead",
  "Wait and bleed": "Wait and Bleed — Slipknot",
  "white wedding": "White Wedding — Billy Idol",
  "Meet me half way": "Meet Me Halfway — Black Eyed Peas",
  "Real world-Matchbox 20": "Real World — Matchbox Twenty",
  "Tori Kelly- don’t you worry bout a thing": "Don't You Worry 'Bout a Thing — Tori Kelly",
  "Don’t you worry ‘bout a thing- Tori Kelly": "Don't You Worry 'Bout a Thing — Tori Kelly",
  "Waymore’s Blues - Waylon Jennings": "Waymore's Blues — Waylon Jennings",
  "The foundation- build  me up buttercup": "Build Me Up Buttercup — The Foundations",
  "Justin Timberlake-my love": "My Love — Justin Timberlake",
  "Can’t Take My Eyes Off You - frankie valie": "Can't Take My Eyes Off You — Frankie Valli",
  "Goldigger": "Gold Digger — Kanye West",
  "Cheers - I’ll drink to that - Rihanna": "Cheers (Drink to That) — Rihanna",
  "Misery buisness": "Misery Business — Paramore",
  "USHER - OMG": "OMG — Usher",
  "Party in USA": "Party in the U.S.A. — Miley Cyrus",
  "Jolene": "Jolene — Dolly Parton",
  "Bust your windows": "Bust Your Windows — Jazmine Sullivan",
  "Telephone lady Gaga": "Telephone — Lady Gaga",
  "Fix you": "Fix You — Coldplay",
  "if we were a movie - hannah montana": "If We Were a Movie — Hannah Montana",
  "I remember everything- zack bryan": "I Remember Everything — Zach Bryan",
  "Mariah the Scientist- Revenge": "Revenge — Mariah the Scientist",
  "Lonely is the night billy squire": "Lonely Is the Night — Billy Squier",
  "Limb biscuits end together now": "Rollin' — Limp Bizkit", // UNSURE
  "Living on prayer": "Livin' on a Prayer — Bon Jovi",
  "Somebody told me": "Somebody Told Me — The Killers",
  "Becouse i got high": "Because I Got High — Afroman",
  "Just around the river bend": "Just Around the Riverbend — Pocahontas",
  "Elton John - Your Song": "Your Song — Elton John",
  "Barbie girl by aqua": "Barbie Girl — Aqua",
  "Move along": "Move Along — The All-American Rejects",
  "Wondering why red clay space": "Wondering Why — The Red Clay Strays",
  "Welcome to the party": "Welcome to the Party — Diplo, French Montana & Lil Pump", // UNSURE
  "Mrs new booty": "Ms. New Booty — Bubba Sparxxx",
  "Treaty oak song": "Treaty Oak Revival — (unknown song)", // UNSURE
  "Death by Romy pray to me": "Pray to Me — Death by Romy", // UNSURE
  "Jonn + Jane Q Public watermelon": "Watermelon — John Q Public", // UNSURE
  "take a hint by victoria justice or love in the brain by rihanna": "Take a Hint — Victoria Justice & Elizabeth Gillies",
  "Clariyah- jhene aiko the worst remix": "The Worst — Jhené Aiko", // UNSURE
  "Searching for a real love": "Searching for a Real Love — (unknown)", // UNSURE
  "Trampolines": "Trampoline — Shaed", // UNSURE
  "Monster": "Monster — Skillet", // UNSURE
  "Girls want girl drake": "Girls Want Girls — Drake",
  "I don't fuck with you- big sean": "I Don't Fuck with You — Big Sean",
  "Rape me": "Rape Me — Nirvana",
  "Roll In peace": "Roll in Peace — Kodak Black",
  "Long gone day": "Long Gone Day — Mad Season",
};

// ── Token overrides ──────────────────────────────────────────────────────────
// Some raw stage_names collide across different real people — two different
// people both just type "Seth". When they can't be told apart by name, split
// them by their device token (stable per person). Checked BEFORE the name map,
// so it wins only for the specific person who owns that token; everyone else
// with the same name falls through to SINGER_ALIASES as normal.
export const TOKEN_ALIASES: Record<string, string[]> = {
  // Seth Eberhart-Ladd — shares the stage_name "Seth" with Seth Lenig, told
  // apart by this device token (confirmed by host, Jul 19 2026 night).
  "8712b1bf-fbc7-406d-9b82-e0009ddf2883": ["Seth E."],
};

// ── Resolvers ────────────────────────────────────────────────────────────────

/** Canonical singer name(s) for a raw stage_name, optionally disambiguated by
 *  the device token. Unknown -> [trimmed raw]. */
export function canonicalSingers(
  rawStageName: string,
  token?: string | null,
): string[] {
  if (token && TOKEN_ALIASES[token]) return TOKEN_ALIASES[token];
  const hit = SINGER_ALIASES[rawStageName];
  if (hit) return hit;
  const trimmed = rawStageName.trim();
  return [trimmed.length ? trimmed : "(unknown)"];
}

/** Canonical "Title — Artist" for a raw song. Unknown -> trimmed raw. */
export function canonicalSong(rawSong: string): string {
  const hit = SONG_ALIASES[rawSong];
  if (hit) return hit;
  const trimmed = rawSong.trim();
  return trimmed.length ? trimmed : "(unknown)";
}

/** True if this raw stage_name has an explicit reviewed mapping. */
export function isMappedSinger(rawStageName: string): boolean {
  return rawStageName in SINGER_ALIASES;
}

/** True if this raw song has an explicit reviewed mapping. */
export function isMappedSong(rawSong: string): boolean {
  return rawSong in SONG_ALIASES;
}

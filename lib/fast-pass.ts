// When a singer ticks "Fast pass: add a tip" on the song form, their queue row gets a note like
// "⚡ Fast pass $10: …". Notes are host-only (never sent to singer pages), so this needs no schema change.
// The host dashboard shows a badge for any row whose note starts with "⚡ Fast pass".
// It means they opened Venmo with that amount, not that they paid: check Venmo before bumping.
export const TIP_AMOUNTS = [5, 10, 20] as const;

export const fastPassNote = (amount: number) =>
  `⚡ Fast pass $${amount}: ticked the tip box. Check Venmo before bumping.`;

export const isFastPass = (notes: string | null | undefined) => !!notes?.startsWith("⚡ Fast pass");

/** The amount they picked, for the badge, or null for older notes without one. */
export const fastPassAmount = (notes: string | null | undefined) => {
  const m = notes?.match(/^⚡ Fast pass \$(\d+)/);
  return m ? Number(m[1]) : null;
};

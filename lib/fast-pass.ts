// When a singer ticks "Fast pass: add a tip" on the song form, their queue row gets a note like
// "⚡ Fast pass $10: …". Notes are host-only (never sent to singer pages), so this needs no schema change.
// The host dashboard shows a badge for any row whose note starts with "⚡ Fast pass".
// It means they opened Venmo with that amount, not that they paid: check Venmo before bumping.
export const TIP_AMOUNTS = [5, 10, 20] as const;
export const TIP_MAX = 500;

/** The tip amount from the form: a preset, or a whole-dollar "other" amount from 1 to TIP_MAX. Falls back to $5. */
export function tipAmountFrom(choice: unknown, custom: unknown): number {
  if (choice === "other") {
    const n = Math.round(Number(custom));
    return Number.isFinite(n) && n >= 1 && n <= TIP_MAX ? n : TIP_AMOUNTS[0];
  }
  const n = Number(choice);
  return (TIP_AMOUNTS as readonly number[]).includes(n) ? n : TIP_AMOUNTS[0];
}

export const fastPassNote = (amount: number) =>
  `⚡ Fast pass $${amount}: ticked the tip box. Check Venmo before bumping.`;

export const isFastPass = (notes: string | null | undefined) => !!notes?.startsWith("⚡ Fast pass");

/** The amount they picked, for the badge, or null for older notes without one. */
export const fastPassAmount = (notes: string | null | undefined) => {
  const m = notes?.match(/^⚡ Fast pass \$(\d+)/);
  return m ? Number(m[1]) : null;
};

export type TipStats = {
  /** Songs where the singer ticked the fast-pass box. */
  ticked: number;
  /** Dollars they chose in the box (what they meant to tip, not what arrived). */
  promised: number;
  /** Ticked songs where the host has logged a tip with the dashboard's Tip button. */
  tickedAndLogged: number;
  /** Tips logged on ticked songs. */
  fastPassDollars: number;
  /** Tips logged on songs without the box ticked: cash, Venmo from the footer button, etc. */
  otherDollars: number;
};

/** Tip figures for a set of queue rows. "Logged" means the host entered it with the Tip button. */
export function tipStats(rows: { notes: string | null; tip_total: number }[]): TipStats {
  const s: TipStats = { ticked: 0, promised: 0, tickedAndLogged: 0, fastPassDollars: 0, otherDollars: 0 };
  for (const r of rows) {
    const tip = r.tip_total ?? 0;
    if (isFastPass(r.notes)) {
      s.ticked++;
      s.promised += fastPassAmount(r.notes) ?? 0;
      s.fastPassDollars += tip;
      if (tip > 0) s.tickedAndLogged++;
    } else {
      s.otherDollars += tip;
    }
  }
  return s;
}

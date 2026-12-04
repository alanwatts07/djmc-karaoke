// When a singer ticks "Fast pass: add a tip" on the song form, their queue row gets this note.
// Notes are host-only (never sent to singer pages), so this needs no schema change. The host dashboard
// shows a badge for any row whose note starts with it. It means they opened Venmo, not that they paid.
export const FAST_PASS_NOTE = "⚡ Fast pass: ticked the tip box. Check Venmo before bumping.";

export const isFastPass = (notes: string | null | undefined) => !!notes?.startsWith("⚡ Fast pass");

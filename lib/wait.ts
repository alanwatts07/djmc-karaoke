// How long each waiting song has been waiting, for the host dashboard. Pure,
// so the dashboard can recompute it every tick from the rows it already has.
//
// The clock starts when the song came in, or when that same singer last got
// up to sing, whichever is later. Someone who signed up two songs at 9:00 and
// sang the first at 10:30 hasn't been waiting since 9:00 for the second.

import type { Singer } from "@/lib/supabase";

// Wait badges turn amber, then red, at these many minutes.
export const WAIT_WARN_MIN = 45;
export const WAIT_LONG_MIN = 75;

const WAITING = new Set(["queued", "getting_closer", "on_deck", "hold"]);

const personKey = (s: Singer) =>
  s.singer_token ?? `name:${s.stage_name.trim().toLowerCase()}`;

export type WaitInfo = {
  /** Minutes waited, per waiting row id (rotation + hold). */
  minutes: Map<string, number>;
  /** Row id of the longest wait still in the rotation (hold excluded), or null. */
  longestId: string | null;
};

export function waitTimes(rows: Singer[], now: number): WaitInfo {
  // Last time each person got up to sing tonight.
  const lastUp = new Map<string, number>();
  for (const r of rows) {
    const t = r.started_singing_at ? Date.parse(r.started_singing_at) : NaN;
    if (!Number.isFinite(t)) continue;
    const k = personKey(r);
    if (t > (lastUp.get(k) ?? 0)) lastUp.set(k, t);
  }

  const minutes = new Map<string, number>();
  let longestId: string | null = null;
  let longest = -1;
  for (const r of rows) {
    if (!WAITING.has(r.status)) continue;
    const since = Math.max(Date.parse(r.submitted_at) || now, lastUp.get(personKey(r)) ?? 0);
    const m = Math.max(0, Math.floor((now - since) / 60000));
    minutes.set(r.id, m);
    if (r.status !== "hold" && m > longest) {
      longest = m;
      longestId = r.id;
    }
  }
  return { minutes, longestId };
}

/** "8m", "1h 05m". */
export function formatWait(m: number): string {
  if (m < 60) return `${m}m`;
  return `${Math.floor(m / 60)}h ${String(m % 60).padStart(2, "0")}m`;
}

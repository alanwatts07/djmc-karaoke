import { db, type Singer } from "./supabase";
import { recomputeStatuses } from "./tiers";
import { isFastPass } from "./fast-pass";

const ROTATION_STATUSES = ["queued", "getting_closer", "on_deck"] as const;
type RotationStatus = (typeof ROTATION_STATUSES)[number];
function isRotation(s: Singer): s is Singer & { status: RotationStatus } {
  return (ROTATION_STATUSES as readonly string[]).includes(s.status);
}

function singerKey(s: Singer): string {
  return s.singer_token ?? `name:${s.stage_name.toLowerCase()}`;
}

// All queue-mutating ops scope to the active session — rows not yet assigned
// to a closed night and not soft-archived. Closed-night rows are read-only
// stats; archived-but-not-yet-closed rows hide from the dashboard but stay
// in their existing positions.
function selectActiveSession() {
  return db
    .from("singers")
    .select("*")
    .is("night_id", null)
    .is("archived_at", null);
}

// Atomic queue renumber. Wraps the set_queue_order Postgres function, which
// takes an advisory lock and renumbers via a two-pass write inside a single
// transaction. Callers should pass every singer id; rows omitted from the
// array keep their current position and can collide with the unique constraint.
export async function setQueueOrder(orderedIds: string[]): Promise<void> {
  if (orderedIds.length === 0) return;
  const { error } = await db.rpc("set_queue_order", { ordered_ids: orderedIds });
  if (error) throw error;
}

// Re-fetch the queue, recompute statuses, and persist any changes.
// Call this after any operation that mutates queue_position or status.
export async function reconcileStatuses(): Promise<void> {
  const { data, error } = await selectActiveSession().returns<Singer[]>();
  if (error) throw error;
  if (!data) return;

  const updates = recomputeStatuses(data);
  if (updates.length === 0) return;

  // Status updates don't touch queue_position, so the unique constraint and
  // advisory lock aren't relevant here — parallel writes are safe.
  await Promise.all(
    updates.map((u) =>
      db.from("singers").update({ status: u.status }).eq("id", u.id),
    ),
  );
}

// Move a singer to the front of the rotation: right after whoever is singing
// (or the very top if nobody is). With afterFastPass, they go behind any
// fast-pass rows already waiting at the front, so fast passes stay first come,
// first served instead of each new one jumping the last. Writes the whole
// order in one RPC and reconciles statuses. Returns false if the id isn't in
// the active session.
export async function bumpToFront(
  id: string,
  { afterFastPass = false }: { afterFastPass?: boolean } = {},
): Promise<boolean> {
  const { data, error } = await selectActiveSession()
    .order("queue_position", { ascending: true })
    .returns<Singer[]>();
  if (error) throw error;
  const target = data?.find((s) => s.id === id);
  if (!data || !target) return false;

  const singing = data.filter((s) => s.status === "singing");
  const otherRotation = data.filter((s) => isRotation(s) && s.id !== id);
  // A held row being bumped moves into the rotation, so leave it out of hold.
  const hold = data.filter((s) => s.status === "hold" && s.id !== id);
  const done = data.filter((s) => s.status === "done");
  if (target.status === "done") return true; // already sang: nothing to bump

  let at = 0;
  if (afterFastPass) {
    while (at < otherRotation.length && isFastPass(otherRotation[at].notes)) at++;
  }
  // If the target is the one singing, it stays where it is.
  const rotation =
    target.status === "singing"
      ? otherRotation
      : [...otherRotation.slice(0, at), target, ...otherRotation.slice(at)];

  await setQueueOrder([...singing, ...rotation, ...hold, ...done].map((s) => s.id));
  await reconcileStatuses();
  return true;
}

// Send a singer to the back of the rotation (behind everyone still waiting),
// then re-run the fairness pass so the one-song-per-rotation spacing holds.
export async function sendToBack(id: string): Promise<boolean> {
  const { data, error } = await selectActiveSession()
    .order("queue_position", { ascending: true })
    .returns<Singer[]>();
  if (error) throw error;
  const target = data?.find((s) => s.id === id);
  if (!data || !target) return false;
  if (!isRotation(target)) return true; // singing / hold / done: leave it be

  const rest = data.filter((s) => s.id !== id);
  const lastRotation = rest.reduce((last, s, i) => (isRotation(s) ? i : last), -1);
  const order = [...rest];
  order.splice(lastRotation + 1, 0, target);

  await setQueueOrder(computeFairOrder(order).map((s) => s.id));
  await reconcileStatuses();
  return true;
}

// Rotation-based fairness: every singer gets at most one song per rotation,
// and singers who haven't sung yet this night are favored over repeat trips.
// Walk the queue in arrival order; drop each row into the earliest rotation
// that doesn't already contain that singer, skipping past one rotation for
// each song they've already finished. A first-timer joins the current
// rotation; a singer's nth lifetime song of the night lands in rotation n.
//
// Sticky states (singing / hold / done) are not touched; we renumber the
// rotation slots around them.
//
// The actual algorithm lives in computeFairOrder() so it can be unit-tested
// against synthetic data without touching the database.
export async function fairInterleave(): Promise<void> {
  // Order by the CURRENT queue order, NOT arrival time. computeFairOrder walks
  // the rows in the order it's handed, so feeding it queue_position preserves
  // any manual drag-reorder (or Express Lane bump) the host has done — it only
  // layers the one-song-per-rotation spacing on top of the existing order.
  //
  // This used to order by submitted_at, which rebuilt the whole queue from
  // scratch on every new signup — silently reverting the host's manual reorder
  // a minute or two later (whenever the next singer signed up). That was the
  // "it snaps back to how it started" bug.
  //
  // Freshly-inserted rows haven't been through set_queue_order yet, so they
  // have no real position (NULL / 0). Push them to the tail by submitted_at so
  // a new singer joins the BACK of the rotation instead of jumping the line.
  const { data, error } = await selectActiveSession()
    .order("queue_position", { ascending: true, nullsFirst: false })
    .returns<Singer[]>();
  if (error || !data) return;
  if (data.length === 0) return;

  const positioned = data.filter((r) => r.queue_position && r.queue_position > 0);
  const fresh = data
    .filter((r) => !r.queue_position || r.queue_position <= 0)
    .sort((a, b) => (a.submitted_at ?? "").localeCompare(b.submitted_at ?? ""));

  const newOrder = computeFairOrder([...positioned, ...fresh]);
  await setQueueOrder(newOrder.map((s) => s.id));
}

// PURE function: given the active session rows (in submitted_at order),
// returns them in the order they should sit in the queue. No DB calls.
// Safe to call from tests with synthetic data — no side effects.
//
// Order: singing → fast passes → rotations 1..N flattened → hold → done. A
// singer's already-sung (done) songs push their queued songs into later
// rotations, so singers who haven't sung yet sort ahead of repeat singers.
// Fast-pass songs (they tipped to skip the line) sit ahead of every rotation in
// the order they're already in, so a re-sort never drops them back.
export function computeFairOrder(rows: Singer[]): Singer[] {
  const singing = rows.filter((s) => s.status === "singing");
  const fastPass = rows.filter((s) => isRotation(s) && isFastPass(s.notes));
  const rotationRows = rows.filter((s) => isRotation(s) && !isFastPass(s.notes));
  const hold = rows.filter((s) => s.status === "hold");
  const done = rows.filter((s) => s.status === "done");

  // Haven't-sung-yet goes first: a singer who has already completed k songs
  // this session starts placing at rotation k, so first-timers (k=0) fill
  // rotation 1 ahead of anyone getting back in line. Combined with the
  // one-per-rotation rule below, this means each singer's nth *lifetime* song
  // of the night lands in rotation n — a completed (done) song reserves a slot
  // exactly like a queued one would. Done rows from earlier nights carry a
  // night_id and are filtered out upstream (selectActiveSession), so the count
  // resets each night.
  const sungCount = new Map<string, number>();
  for (const row of done) {
    const key = singerKey(row);
    sungCount.set(key, (sungCount.get(key) ?? 0) + 1);
  }

  const rotations: Singer[][] = [];
  for (const row of rotationRows) {
    const key = singerKey(row);
    const start = sungCount.get(key) ?? 0;
    // Reserve a rotation slot for each song this singer already finished, then
    // drop into the earliest later rotation that doesn't already hold them.
    while (rotations.length <= start) rotations.push([]);
    let placed = false;
    for (let i = start; i < rotations.length; i++) {
      if (!rotations[i].some((r) => singerKey(r) === key)) {
        rotations[i].push(row);
        placed = true;
        break;
      }
    }
    if (!placed) rotations.push([row]);
  }

  // Boundary smoothing: when rotation[i]'s last singer == rotation[i+1]'s
  // first singer, they'd play back-to-back at the rotation boundary. Try to
  // resolve by swapping within next rotation first (cheaper, preserves the
  // current rotation's order); if next has only one row or all same-singer,
  // fall back to swapping within current rotation. Preserves the
  // one-per-rotation invariant either way.
  for (let i = 0; i < rotations.length - 1; i++) {
    const rot = rotations[i];
    const next = rotations[i + 1];
    if (rot.length === 0 || next.length === 0) continue;
    const tailKey = singerKey(rot[rot.length - 1]);
    if (singerKey(next[0]) !== tailKey) continue;

    if (next.length >= 2) {
      const swapIdx = next.findIndex((r, j) => j > 0 && singerKey(r) !== tailKey);
      if (swapIdx > 0) {
        [next[0], next[swapIdx]] = [next[swapIdx], next[0]];
        continue;
      }
    }

    if (rot.length >= 2) {
      for (let k = rot.length - 2; k >= 0; k--) {
        if (singerKey(rot[k]) !== tailKey) {
          [rot[k], rot[rot.length - 1]] = [rot[rot.length - 1], rot[k]];
          break;
        }
      }
    }
  }

  return [...singing, ...fastPass, ...rotations.flat(), ...hold, ...done];
}

// Bucket order in the queue:
//   0. singing  (currently performing — top)
//   1. rotation (queued / getting_closer / on_deck — active queue)
//   2. hold     (skipped for now, will rejoin)
//   3. done     (history)
function bucketOf(s: Singer): number {
  if (s.status === "singing") return 0;
  if (s.status === "hold") return 2;
  if (s.status === "done") return 3;
  return 1;
}

// Renumber queue_position 1..N with bucket ordering enforced. Within each
// bucket, the existing order (by current queue_position) is preserved so
// host drag-reorders inside the active rotation aren't disturbed.
export async function compactPositions(): Promise<void> {
  const { data, error } = await selectActiveSession()
    .order("queue_position", { ascending: true })
    .returns<Singer[]>();
  if (error) throw error;
  if (!data || data.length === 0) return;

  const sorted = [...data].sort((a, b) => {
    const diff = bucketOf(a) - bucketOf(b);
    if (diff !== 0) return diff;
    return a.queue_position - b.queue_position;
  });

  await setQueueOrder(sorted.map((s) => s.id));
}

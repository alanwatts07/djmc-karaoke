import { cookies } from "next/headers";
import { randomUUID } from "node:crypto";

const COOKIE = "karaoke_singer";
// Chrome and Safari silently cap cookie expiry at 400 days regardless of
// what we ask for, so this is effectively "as long as the browser will let
// us." Anything beyond ~13 months requires the singer to clear cookies,
// use incognito, switch devices, or have the browser auto-clean.
const MAX_AGE = 60 * 60 * 24 * 400;
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

export async function getSingerToken(): Promise<string | null> {
  const store = await cookies();
  const v = store.get(COOKIE)?.value;
  return v && UUID_RE.test(v) ? v : null;
}

// Reads the token if it exists, otherwise mints a new one and writes the
// cookie. Only callable from a Server Function or Route Handler.
export async function ensureSingerToken(): Promise<string> {
  const store = await cookies();
  const existing = store.get(COOKIE)?.value;
  if (existing && UUID_RE.test(existing)) return existing;

  const token = randomUUID();
  store.set({
    name: COOKIE,
    value: token,
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: MAX_AGE,
  });
  return token;
}

// "This is me" on a singer's page: point this phone at that singer's token,
// so /me and the sign-up form treat the phone as theirs. No login on purpose;
// the host can spot anyone pretending to be someone else.
export async function setSingerToken(token: string): Promise<void> {
  if (!UUID_RE.test(token)) return;
  const store = await cookies();
  store.set({
    name: COOKIE,
    value: token,
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: MAX_AGE,
  });
}

export const SINGER_COOKIE_NAME = COOKIE;

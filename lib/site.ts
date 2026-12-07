// The public address printed on flyers, show graphics and link previews.
// Deliberately NOT read from NEXT_PUBLIC_SITE_URL: the Vercel project still
// has that set to the old kara.ftrai.uk and can't be changed right now, and
// printed material must carry this address. Change it here.
export const SITE_HOST = "kara.mattcorwin.dev";
export const SITE_URL = `https://${SITE_HOST}`;

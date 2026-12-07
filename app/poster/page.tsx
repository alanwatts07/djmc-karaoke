import Link from "next/link";

// Sign-up poster for the bar: preview and download of /api/poster-image.
// ?venue=nerve shows the version with the "Karaoke every Saturday" banner,
// for leaving up at The Nerve between nights.
export const metadata = {
  title: "Sign-up poster — DJ MC Karaoke",
};

const VERSIONS = [
  { key: "", label: "Any night", file: "djmc-karaoke-sign-up-poster.png" },
  { key: "nerve", label: "The Nerve · every Saturday", file: "djmc-karaoke-nerve-poster.png" },
];

export default async function PosterPage({
  searchParams,
}: {
  searchParams: Promise<{ venue?: string }>;
}) {
  const { venue } = await searchParams;
  const version = VERSIONS.find((v) => v.key === (venue ?? "")) ?? VERSIONS[0];
  const src = version.key ? `/api/poster-image?venue=${version.key}` : "/api/poster-image";

  return (
    <main className="min-h-screen bg-gradient-to-b from-[#2e0b52] via-[#86198f] to-[#0a0510] text-white">
      <div className="mx-auto max-w-lg px-5 py-10 flex flex-col items-center">
        <p className="text-xs uppercase tracking-[0.3em] text-fuchsia-300 mb-1">For the bar</p>
        <h1 className="text-3xl font-extrabold text-center mb-2">Sign-up poster</h1>
        <p className="text-sm text-purple-200 mb-6 text-center">
          Print it, tape it up, or put it on the TV. Scan or type to join the list.
        </p>

        <div className="w-full mb-6 flex flex-wrap justify-center gap-2">
          {VERSIONS.map((v) => (
            <Link
              key={v.key}
              href={v.key ? `/poster?venue=${v.key}` : "/poster"}
              scroll={false}
              className={`rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                v.key === version.key
                  ? "bg-fuchsia-500 text-white"
                  : "bg-white/10 text-purple-200 hover:bg-white/20"
              }`}
            >
              {v.label}
            </Link>
          ))}
        </div>

        <div className="w-full rounded-2xl overflow-hidden border border-white/15 shadow-2xl shadow-fuchsia-900/40">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={src} alt="Scan to sing poster" width={1275} height={1650} className="w-full h-auto block" />
        </div>

        <div className="w-full mt-6 flex flex-col gap-3">
          <a
            href={src}
            download={version.file}
            className="w-full text-center rounded-xl bg-fuchsia-500 hover:bg-fuchsia-400 transition-colors px-5 py-3 font-semibold"
          >
            ⬇ Download poster (prints on 8.5×11)
          </a>
          <a
            href={src}
            target="_blank"
            rel="noreferrer"
            className="w-full text-center text-sm text-fuchsia-300 hover:text-fuchsia-200 underline underline-offset-4 py-1"
          >
            Open full-size image ↗
          </a>
        </div>

        <Link href="/" className="mt-8 text-sm text-purple-300 hover:text-purple-200 underline underline-offset-4">
          ← Back home
        </Link>
      </div>
    </main>
  );
}

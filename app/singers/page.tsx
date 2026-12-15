import Link from "next/link";
import type { Metadata } from "next";
import { allRows, summarize } from "@/lib/singer-history";
import SingerSearch from "./singer-search";
import Footer from "../footer";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Find your songs · DJ MC Karaoke",
  description: "Every singer and every song from past karaoke nights.",
};

export default async function SingersPage() {
  const singers = summarize(await allRows());
  return (
    <main className="flex-1 flex flex-col items-center p-6 pt-12 bg-gradient-to-b from-purple-950 via-fuchsia-900 to-black text-white">
      <div className="w-full max-w-md">
        <Link href="/" className="text-sm text-purple-200 hover:text-white">
          ← Back
        </Link>
        <p className="mt-6 text-xs uppercase tracking-[0.35em] text-fuchsia-300 mb-1">Karaoke Night</p>
        <h1 className="text-4xl font-extrabold tracking-tight mb-2">
          Find your <span className="text-fuchsia-400">songs</span>
        </h1>
        <p className="text-purple-200 mb-6">
          Look up your stage name to see everything you&apos;ve sung here. New phone? Tap &quot;This is me&quot; on your page and it&apos;s yours again.
        </p>
        <SingerSearch singers={singers.map(({ name, sung, nights }) => ({ name, sung, nights }))} />
        <Footer />
      </div>
    </main>
  );
}

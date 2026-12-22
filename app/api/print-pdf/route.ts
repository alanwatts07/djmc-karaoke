// Print-ready PDFs (US Letter, full page) of the flyer and posters, for print shops that want a PDF instead of a PNG.
// Built on request from the same images, so the venue flyer's live stats are always current.
//   /api/print-pdf?which=flyer | poster | nerve | special
//   &size=ledger → 11 × 17 page (poster and nerve only; they re-lay out for the taller sheet)
import { PDFDocument } from "pdf-lib";

const SOURCES: Record<string, { path: string; file: string; title: string }> = {
  flyer: { path: "/api/flyer-image", file: "djmc-karaoke-flyer.pdf", title: "DJ MC Karaoke: venue flyer" },
  poster: { path: "/api/poster-image", file: "djmc-karaoke-sign-up-poster.pdf", title: "DJ MC Karaoke: sign-up poster" },
  nerve: { path: "/api/poster-image?venue=nerve", file: "djmc-karaoke-nerve-poster.pdf", title: "DJ MC Karaoke: The Nerve poster" },
  special: { path: "/api/event-poster-image?scale=2", file: "djmc-karaoke-special-night.pdf", title: "DJ MC Karaoke: special night poster" },
};

export async function GET(req: Request) {
  const url = new URL(req.url);
  const src = SOURCES[url.searchParams.get("which") ?? "flyer"];
  if (!src) return new Response("Unknown print. Use which=flyer, poster, nerve or special.", { status: 400 });

  const ledger = url.searchParams.get("size") === "ledger" && src.path.startsWith("/api/poster-image");
  const path = ledger ? src.path + (src.path.includes("?") ? "&" : "?") + "size=ledger" : src.path;
  const img = await fetch(new URL(path, url.origin), { cache: "no-store" });
  if (!img.ok) return new Response("Couldn't build that one right now. Try again in a minute.", { status: 502 });

  const pdf = await PDFDocument.create();
  pdf.setTitle(src.title);
  pdf.setAuthor("DJ MC Karaoke");
  const png = await pdf.embedPng(new Uint8Array(await img.arrayBuffer()));
  // 8.5 × 11 in at 72 pt/in (or 11 × 17 for ledger); the images are made in the page's shape, so they fill it
  const [w, h] = ledger ? [792, 1224] : [612, 792];
  const page = pdf.addPage([w, h]);
  page.drawImage(png, { x: 0, y: 0, width: w, height: h });

  return new Response(Buffer.from(await pdf.save()), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename="${ledger ? src.file.replace(".pdf", "-ledger.pdf") : src.file}"`,
      "Cache-Control": "no-store",
    },
  });
}

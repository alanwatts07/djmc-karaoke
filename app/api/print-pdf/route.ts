// Print-ready PDFs (US Letter, full page) of the flyer and posters, for print shops that want a PDF instead of a PNG.
// Built on request from the same images, so the venue flyer's live stats are always current.
//   /api/print-pdf?which=flyer | poster | nerve | special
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

  const img = await fetch(new URL(src.path, url.origin), { cache: "no-store" });
  if (!img.ok) return new Response("Couldn't build that one right now. Try again in a minute.", { status: 502 });

  const pdf = await PDFDocument.create();
  pdf.setTitle(src.title);
  pdf.setAuthor("DJ MC Karaoke");
  const png = await pdf.embedPng(new Uint8Array(await img.arrayBuffer()));
  const page = pdf.addPage([612, 792]); // 8.5 × 11 in at 72 pt/in; the images are letter-shaped, so they fill it
  page.drawImage(png, { x: 0, y: 0, width: 612, height: 792 });

  return new Response(Buffer.from(await pdf.save()), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename="${src.file}"`,
      "Cache-Control": "no-store",
    },
  });
}

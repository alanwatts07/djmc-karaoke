"use client";

import { useEffect, useRef } from "react";
import { buildVenmoUrl } from "./tip-button";

// An optional "fast pass" tick box on the song form. Unticked by default and never remembered, so nobody gets
// pushed into a tip. When ticked, sending the song also opens Venmo in a new tab with the stage name and song
// already in the memo, so the host can match the tip to the right queue row.
export default function TipOption({ venmoHandle, knownName }: { venmoHandle: string; knownName?: string }) {
  const box = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const form = box.current?.form;
    if (!form) return;
    // A native listener runs in the same tap as the submit, so the browser allows the new tab. It only fires
    // once the browser's own required-field checks have passed.
    const onSubmit = () => {
      if (!box.current?.checked) return;
      const data = new FormData(form);
      const name = String(data.get("stage_name") ?? knownName ?? "").trim();
      const song = String(data.get("song") ?? "").trim();
      window.open(buildVenmoUrl(venmoHandle, name || undefined, song || undefined), "_blank", "noreferrer");
    };
    form.addEventListener("submit", onSubmit);
    return () => form.removeEventListener("submit", onSubmit);
  }, [venmoHandle, knownName]);

  return (
    <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-white/15 bg-white/5 px-4 py-3 has-[:checked]:border-amber-400/60 has-[:checked]:bg-amber-400/10">
      <input ref={box} type="checkbox" name="tip" className="mt-1 size-5 shrink-0 accent-amber-400" />
      <span>
        <span className="block text-sm font-semibold text-white">⚡ Fast pass: add a tip</span>
        <span className="block text-xs leading-snug text-purple-200/80">
          Opens Venmo with your name and song filled in. Tips move you up the list. Totally optional.
        </span>
      </span>
    </label>
  );
}

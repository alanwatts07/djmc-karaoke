"use client";

import { useEffect, useRef, useState } from "react";
import { buildVenmoUrl } from "./tip-button";
import { TIP_AMOUNTS } from "@/lib/fast-pass";

// An optional "fast pass" tick box on the song form. Unticked by default and never remembered, so nobody gets
// pushed into a tip. When ticked, the singer picks an amount, and sending the song also opens Venmo in a new tab
// with the amount, stage name and song filled in, so the host can match the tip to the right queue row.
export default function TipOption({ venmoHandle, knownName }: { venmoHandle: string; knownName?: string }) {
  const box = useRef<HTMLInputElement>(null);
  const [on, setOn] = useState(false);
  const [amount, setAmount] = useState<number>(TIP_AMOUNTS[0]);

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
      const amt = Number(data.get("tip_amount")) || TIP_AMOUNTS[0];
      window.open(buildVenmoUrl(venmoHandle, name || undefined, song || undefined, amt), "_blank", "noreferrer");
    };
    form.addEventListener("submit", onSubmit);
    return () => form.removeEventListener("submit", onSubmit);
  }, [venmoHandle, knownName]);

  return (
    <div className={`rounded-lg border px-4 py-3 ${on ? "border-amber-400/60 bg-amber-400/10" : "border-white/15 bg-white/5"}`}>
      <label className="flex cursor-pointer items-start gap-3">
        <input
          ref={box}
          type="checkbox"
          name="tip"
          checked={on}
          onChange={(e) => setOn(e.target.checked)}
          className="mt-1 size-5 shrink-0 accent-amber-400"
        />
        <span>
          <span className="block text-sm font-semibold text-white">⚡ Fast pass: add a tip</span>
          <span className="block text-xs leading-snug text-purple-200/80">
            Opens Venmo with your tip, name and song filled in. Tips move you up the list. Totally optional.
          </span>
        </span>
      </label>
      {on && (
        <fieldset className="mt-3 flex gap-2 pl-8">
          <legend className="sr-only">Tip amount</legend>
          {TIP_AMOUNTS.map((a) => (
            <label
              key={a}
              className={`flex-1 cursor-pointer rounded-md border py-2 text-center text-sm font-semibold transition ${
                amount === a ? "border-amber-400 bg-amber-400 text-zinc-900" : "border-white/20 text-white hover:border-amber-300"
              }`}
            >
              <input type="radio" name="tip_amount" value={a} checked={amount === a} onChange={() => setAmount(a)} className="sr-only" />${a}
            </label>
          ))}
        </fieldset>
      )}
    </div>
  );
}

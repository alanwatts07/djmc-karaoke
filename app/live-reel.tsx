"use client";

import { useRef, useState } from "react";

// A short clip from a live night. It plays silently on a loop (phones only
// allow autoplay when muted); tapping it turns the sound on from the start.
export default function LiveReel() {
  const ref = useRef<HTMLVideoElement>(null);
  const [muted, setMuted] = useState(true);

  function toggle() {
    const v = ref.current;
    if (!v) return;
    const next = !muted;
    v.muted = next;
    if (!next) v.currentTime = 0;
    void v.play().catch(() => {});
    setMuted(next);
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={muted ? "Turn the sound on" : "Turn the sound off"}
      className="relative mx-auto block w-56 overflow-hidden rounded-2xl border border-white/15 bg-black shadow-[0_12px_40px_rgba(236,72,153,0.35)]"
    >
      <video
        ref={ref}
        src="/live-reel-poeme.mp4"
        poster="/live-reel-poeme-poster.jpg"
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
        className="block aspect-[9/16] w-full object-cover"
      />
      <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent px-3 pb-2.5 pt-8 text-xs font-semibold text-white">
        {muted ? "🔊 Tap for sound" : "🔇 Tap to mute"}
      </span>
    </button>
  );
}

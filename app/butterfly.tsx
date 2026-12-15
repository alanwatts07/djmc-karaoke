"use client";

import "./butterfly.css";

import { useEffect, useRef } from "react";

/**
 * DJ MC's butterfly (same as the one on webbymatt.com, in bucket-hat colors).
 * A butterfly that flutters in, lands on something marked data-perch, and stays put.
 * It only takes off again when the mouse comes close (or a finger taps near it on a phone),
 * then flutters to another perch on screen. While perched it flutters, then folds its wings shut (side view)
 * and turns to look one way and the other, opening up again now and then. Easter egg: now and then it flies off the page to hide,
 * and sneaks back in a few seconds later wherever the reader has scrolled to. Chase it off the page twice and the next
 * scare sets it on fire instead: it flails, then tumbles down the screen burning and fades out, and a new butterfly flies in. Hidden for people who ask for reduced motion.
 */
export function Butterfly({ tour, follow = false }: { tour?: string; follow?: boolean } = {}) {
  const el = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = el.current;
    if (!node || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const SIZE = 56;
    type Glyph = { node: Text; i: number; off: number };
    type Perch = { el: Element; fx: number; g?: Glyph | null };
    let x = 0, y = 0, angle = 0;
    let perch: Perch | null = null;
    let flying = false;
    let hidden = false;
    let raf = 0;
    let hideTimer = 0;
    let flights = 0;
    let hides = 0; // times it has been chased off the page and come back
    let restTimers: number[] = [];

    // perched routine: open and flutter a little, fold shut, look left and right, open again, repeat
    const later = (fn: () => void, ms: number) => restTimers.push(window.setTimeout(fn, ms));
    const clearRest = () => {
      restTimers.forEach(clearTimeout);
      restTimers = [];
      node.dataset.face = "right";
      node.style.transition = "opacity 0.5s";
      art.style.transition = "";
    };
    const restCycle = () => {
      node.dataset.state = "resting";
      later(fold, 2500 + Math.random() * 2500);
    };
    const fold = () => {
      art.style.transition = "transform 0.6s ease";
      angle = -6 + Math.random() * 12; // sit nearly upright on the edge
      place();
      node.dataset.state = "folded";
      node.dataset.face = Math.random() < 0.5 ? "left" : "right";
      const until = performance.now() + 9000 + Math.random() * 8000;
      const look = () => {
        if (performance.now() > until) return restCycle();
        node.dataset.face = node.dataset.face === "left" ? "right" : "left";
        later(look, 2200 + Math.random() * 2600);
      };
      later(look, 1800 + Math.random() * 1600);
    };

    const art = node.querySelector("svg") as SVGSVGElement;
    const place = () => {
      node.style.transform = `translate3d(${x - SIZE / 2}px, ${y - SIZE / 2}px, 0)`;
      art.style.transform = `rotate(${angle}deg)`;
    };

    // where to sit on a perch: along its top edge, in page coordinates
    // Find a real letter on the perch's first line, and how far below its text box the ink actually starts.
    // Heading boxes have empty space above the letters, so the box edge alone leaves it hovering.
    const ctx = document.createElement("canvas").getContext("2d");
    const findGlyph = (el: Element, fx: number): Glyph | null => {
      const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      const chars: { node: Text; i: number }[] = [];
      let firstTop: number | null = null;
      let n: Node | null;
      outer: while ((n = walker.nextNode()) && chars.length < 300) {
        const t = n.textContent || "";
        for (let i = 0; i < t.length; i++) {
          if (!/[A-Za-z0-9]/.test(t[i])) continue;
          const range = document.createRange();
          range.setStart(n, i);
          range.setEnd(n, i + 1);
          const rect = range.getClientRects()[0];
          if (!rect || !rect.width) continue;
          if (firstTop === null) firstTop = rect.top;
          if (rect.top - firstTop > rect.height * 0.5) break outer; // first line only
          chars.push({ node: n as Text, i });
        }
      }
      if (!chars.length || !ctx) return null;
      const c = chars[Math.round(fx * (chars.length - 1))];
      const cs = getComputedStyle(c.node.parentElement!);
      ctx.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
      const m = ctx.measureText(c.node.textContent![c.i]);
      return { ...c, off: m.fontBoundingBoxAscent - m.actualBoundingBoxAscent };
    };

    const FEET = 6.5; // px from the butterfly's center down to its feet in the folded side view
    const spot = (p: Perch) => {
      if (p.g === undefined) p.g = findGlyph(p.el, p.fx);
      if (p.g) {
        const range = document.createRange();
        range.setStart(p.g.node, p.g.i);
        range.setEnd(p.g.node, p.g.i + 1);
        const r = range.getClientRects()[0];
        if (r) return { x: r.left + scrollX + r.width / 2, y: r.top + scrollY + p.g.off - FEET };
      }
      const r = p.el.getBoundingClientRect();
      return { x: r.left + scrollX + r.width * p.fx, y: r.top + scrollY + 4 };
    };

    const onScreen = (e: Element) => {
      const r = e.getBoundingClientRect();
      return r.width > 60 && r.top > 90 && r.top < innerHeight - 60 && r.left >= 0 && r.right <= innerWidth;
    };

    const pickPerch = () => {
      // marked perches first, then any heading on screen; never somewhere the reader can't see
      const all = [...document.querySelectorAll("[data-perch], main h2, main h3")];
      const visible = all.filter((e) => e !== perch?.el && onScreen(e));
      if (visible.length) return { el: visible[Math.floor(Math.random() * visible.length)], fx: 0.15 + Math.random() * 0.7 };
      // nothing else on screen: hop to the other end of the same perch
      if (perch && onScreen(perch.el)) return { el: perch.el, fx: perch.fx > 0.5 ? 0.1 + Math.random() * 0.25 : 0.65 + Math.random() * 0.25 };
      return null;
    };

    const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

    // fly along a wobbly curve through one random wander point to the next perch
    const flyTo = (goalAt: () => { x: number; y: number }, done: () => void, settle = true) => {
      clearRest();
      flying = true;
      node.dataset.state = "flying";
      const from = { x, y };
      const to = goalAt();
      const wander = {
        x: scrollX + innerWidth * (0.15 + Math.random() * 0.7),
        y: Math.min(from.y, to.y) - 60 - Math.random() * 120,
      };
      const c1 = { x: from.x + (wander.x - from.x) * 1.2, y: from.y - 80 - Math.random() * 80 };
      const c2 = { x: wander.x + (to.x - wander.x) * 0.9, y: to.y - 120 - Math.random() * 80 };
      const dist = Math.hypot(to.x - from.x, to.y - from.y) + Math.hypot(wander.x - from.x, wander.y - from.y);
      const dur = Math.min(4200, Math.max(1600, dist * 2.4));
      const start = performance.now();
      const bez = (t: number, a: number, b: number, c: number, d: number) =>
        (1 - t) ** 3 * a + 3 * (1 - t) ** 2 * t * b + 3 * (1 - t) * t * t * c + t ** 3 * d;

      const step = (now: number) => {
        const raw = Math.min(1, (now - start) / dur);
        const t = ease(raw);
        const goal = goalAt(); // the page may have moved while flying
        const nx = bez(t, from.x, c1.x, c2.x, goal.x) + Math.sin(raw * 22) * 10 * (1 - raw);
        const ny = bez(t, from.y, c1.y, c2.y, goal.y) + Math.sin(raw * 31) * 7 * (1 - raw);
        const dx = nx - x, dy = ny - y;
        if (Math.hypot(dx, dy) > 0.5) {
          const want = (Math.atan2(dy, dx) * 180) / Math.PI + 90;
          const diff = ((want - angle + 540) % 360) - 180;
          angle += diff * 0.15;
        }
        x = nx; y = ny;
        if (settle && raw >= 0.92) angle += ((((perchAngle - angle + 540) % 360) - 180)) * 0.2;
        place();
        if (raw < 1) raf = requestAnimationFrame(step);
        else done();
      };
      const perchAngle = -18 + Math.random() * 36;
      raf = requestAnimationFrame(step);
    };

    // optional tour: a while after landing it flies down the page to each element matching `tour`
    // (one by one, even below the screen) to show off what's there
    const toured = new Set<Element>();
    let tourTimer = 0;
    const nextTour = () => {
      if (!tour) return;
      const next = [...document.querySelectorAll(tour)].find((e) => !toured.has(e) && e.getBoundingClientRect().width > 0);
      if (!next) return;
      tourTimer = window.setTimeout(() => {
        if (flying || hidden) return nextTour();
        toured.add(next);
        goPerch({ el: next, fx: 0.3 + Math.random() * 0.4 });
      }, toured.size ? 6000 + Math.random() * 3000 : 4500 + Math.random() * 2000);
    };

    const land = (p: Perch) => {
      perch = p;
      flying = false;
      restCycle();
      clearTimeout(tourTimer);
      nextTour();
    };

    // optional follow: when the reader scrolls its perch away, it flies to something they can see
    let followTimer = 0;
    const onScroll = () => {
      if (!follow) return;
      clearTimeout(followTimer);
      followTimer = window.setTimeout(() => {
        if (flying || hidden || !perch || onScreen(perch.el)) return;
        const next = pickPerch();
        if (next) goPerch(next);
      }, 700);
    };

    const goPerch = (p: Perch) => flyTo(() => spot(p), () => land(p));

    // fly off past the nearest side edge and wait out of sight
    const hide = () => {
      hides += 1;
      const side = x - scrollX < innerWidth / 2 ? -80 : innerWidth + 80;
      const out = { x: scrollX + side, y: y - 120 - Math.random() * 200 };
      perch = null;
      flyTo(() => out, () => {
        flying = false;
        hidden = true;
        clearRest();
        node.dataset.state = "resting";
        hideTimer = window.setTimeout(comeBack, 4000 + Math.random() * 5000);
      }, false);
    };

    // sneak back in from a side edge, level with wherever the reader is now
    const comeBack = () => {
      const next = pickPerch();
      if (!next) { hideTimer = window.setTimeout(comeBack, 4000); return; }
      hidden = false;
      x = scrollX + (Math.random() < 0.5 ? -60 : innerWidth + 60);
      y = scrollY + innerHeight * (0.2 + Math.random() * 0.4);
      place();
      goPerch(next);
    };

    // third scare: it flips over, tumbles down the screen and fades out, then a new one comes in
    const die = () => {
      clearRest();
      flying = true;
      perch = null;
      node.dataset.state = "dead";
      node.style.transition = "none";
      art.style.transition = "none";
      const BURN = 650; // flails in place on fire before it drops
      const start = performance.now() + BURN;
      const flail = (now: number) => {
        if (now < start) {
          angle = Math.sin(now / 45) * 25;
          x += Math.sin(now / 33) * 0.8;
          place();
          raf = requestAnimationFrame(flail);
        } else {
          last = now;
          raf = requestAnimationFrame(fall);
        }
      };
      const drift = (Math.random() - 0.5) * 1.2;
      const spin = Math.random() < 0.5 ? -1 : 1;
      let vy = -2.5; // a little hop before it drops
      let last = 0;
      const fall = (now: number) => {
        const t = now - start;
        const dt = Math.min(32, now - last) / 16;
        last = now;
        vy += 0.45 * dt;
        y += vy * dt;
        x += (drift + Math.sin(t / 90) * 0.6) * dt;
        angle += ((180 * spin - angle) * 0.08 + Math.sin(t / 70) * 2) * dt;
        node.style.opacity = String(Math.max(0, 1 - Math.max(0, t - 800) / 700));
        place();
        if (t < 1500 && y < scrollY + innerHeight + 80) raf = requestAnimationFrame(fall);
        else {
          // gone for good: invisible, upright again and parked off the side of the page until the new one comes in
          flying = false;
          hidden = true;
          node.style.opacity = "0";
          node.dataset.state = "resting";
          angle = 0;
          x = scrollX - 100;
          y = scrollY + innerHeight / 2;
          place();
          hideTimer = window.setTimeout(() => {
            comeBack();
            node.style.transition = "opacity 0.5s";
            node.style.opacity = "1";
          }, 1800 + Math.random() * 1200);
        }
      };
      raf = requestAnimationFrame(flail);
    };

    const takeOff = () => {
      if (flying || hidden) return;
      flights += 1;
      // chased off the page twice already: this time it doesn't get away, it burns
      if (hides >= 2) {
        hides = 0;
        return die();
      }
      // about one take-off in four (never the first) it leaves to hide instead
      if (flights > 1 && Math.random() < 0.25) return hide();
      const next = pickPerch();
      if (next) goPerch(next);
    };

    // close to the butterfly? (page coordinates of the pointer vs. the butterfly)
    const near = (cx: number, cy: number, r: number) => Math.hypot(cx + scrollX - x, cy + scrollY - y) < r;
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "mouse" && !flying && near(e.clientX, e.clientY, 70)) takeOff();
    };
    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" && !flying && near(e.clientX, e.clientY, 60)) {
        takeOff();
        // the tap was for the butterfly: don't also press the button or link it was sitting on
        const swallow = (c: Event) => {
          c.preventDefault();
          c.stopPropagation();
        };
        addEventListener("click", swallow, { capture: true, once: true });
        setTimeout(() => removeEventListener("click", swallow, { capture: true }), 700);
      }
    };
    const onResize = () => {
      if (perch && !flying) {
        ({ x, y } = spot(perch));
        place();
      }
    };

    // enter from just off the top right of the screen, then land on the first perch
    x = scrollX + innerWidth + 40;
    y = scrollY + innerHeight * 0.25;
    angle = -90;
    place();
    const first = document.querySelector("[data-perch]");
    const timer = setTimeout(() => {
      node.style.opacity = "1";
      if (first) goPerch({ el: first, fx: 0.62 + Math.random() * 0.2 });
    }, 1400);

    addEventListener("pointermove", onMove, { passive: true });
    addEventListener("pointerdown", onDown, { passive: true });
    addEventListener("resize", onResize);
    addEventListener("scroll", onScroll, { passive: true });
    return () => {
      clearTimeout(timer);
      clearTimeout(tourTimer);
      clearTimeout(followTimer);
      removeEventListener("scroll", onScroll);
      clearTimeout(hideTimer);
      clearRest();
      cancelAnimationFrame(raf);
      removeEventListener("pointermove", onMove);
      removeEventListener("pointerdown", onDown);
      removeEventListener("resize", onResize);
    };
  }, [tour, follow]);

  return (
    <div ref={el} aria-hidden data-state="resting" data-face="right" className="butterfly pointer-events-none absolute left-0 top-0 z-30 size-14 opacity-0 transition-opacity duration-500">
      <svg viewBox="0 0 64 64" className="size-full overflow-visible drop-shadow-[0_6px_10px_rgb(0_0_0/0.45)]">
        <defs>
          <linearGradient id="bf-wing-djmc" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#f5d0fe" />
            <stop offset=".5" stopColor="#ec4899" />
            <stop offset="1" stopColor="#22d3ee" />
          </linearGradient>
        </defs>
        {/* seen from above: open wings (flying and fluttering) */}
        <g className="bf-top">
        <g className="bf-wing bf-left">
          <path d="M31 30 C 22 8, 4 4, 5 16 C 6 26, 18 31, 31 33 Z" fill="url(#bf-wing-djmc)" />
          <path d="M31 34 C 18 36, 9 46, 15 53 C 21 58, 28 47, 31 38 Z" fill="url(#bf-wing-djmc)" opacity=".9" />
          <path d="M28 29 C 21 15, 10 11, 9 16" fill="none" stroke="#fdf4ff" strokeOpacity=".55" strokeWidth="1.2" />
          <circle cx="11" cy="14" r="2" fill="#fdf4ff" opacity=".8" />
        </g>
        <g className="bf-wing bf-right">
          <path d="M33 30 C 42 8, 60 4, 59 16 C 58 26, 46 31, 33 33 Z" fill="url(#bf-wing-djmc)" />
          <path d="M33 34 C 46 36, 55 46, 49 53 C 43 58, 36 47, 33 38 Z" fill="url(#bf-wing-djmc)" opacity=".9" />
          <path d="M36 29 C 43 15, 54 11, 55 16" fill="none" stroke="#fdf4ff" strokeOpacity=".55" strokeWidth="1.2" />
          <circle cx="53" cy="14" r="2" fill="#fdf4ff" opacity=".8" />
        </g>
        <ellipse cx="32" cy="34" rx="2.2" ry="12" fill="#2e1065" stroke="#f0abfc" strokeOpacity=".5" strokeWidth=".8" />
        <path d="M31 23 C 29 17, 26 14, 24 13 M33 23 C 35 17, 38 14, 40 13" fill="none" stroke="#2e1065" strokeWidth="1.2" strokeLinecap="round" />
        </g>
        {/* seen from the side: wings folded shut above the body, facing right (flipped to look left) */}
        <g className="bf-side">
          <g className="bf-face">
            <g className="bf-side-wings">
              <path d="M28 33 C 22 30, 16 22, 17 17 C 18 13, 25 18, 30 27 C 31 30, 31 32, 30 33 Z" fill="url(#bf-wing-djmc)" opacity=".85" />
              <path d="M30 33 C 30 22, 36 8, 46 6 C 50 6, 49 14, 44 20 C 40 26, 36 31, 33 33 Z" fill="url(#bf-wing-djmc)" />
              <path d="M32 31 C 36 22, 40 14, 45 9" fill="none" stroke="#fdf4ff" strokeOpacity=".55" strokeWidth="1.1" />
              <circle cx="43.5" cy="11" r="1.8" fill="#fdf4ff" opacity=".8" />
            </g>
            <path d="M28 36 l -2 3.5 M32 36.3 l 0 3.6 M36 36 l 2 3.4" fill="none" stroke="#2e1065" strokeWidth="1" strokeLinecap="round" />
            <ellipse cx="32" cy="34" rx="11" ry="2.4" fill="#2e1065" stroke="#f0abfc" strokeOpacity=".5" strokeWidth=".8" />
            <circle cx="44" cy="33.6" r="2.5" fill="#2e1065" stroke="#f0abfc" strokeOpacity=".5" strokeWidth=".8" />
            <path d="M45 32 C 48 27, 50 24, 53 22 M44.4 31.5 C 46 26, 47 23, 48.5 20" fill="none" stroke="#2e1065" strokeWidth="1.1" strokeLinecap="round" />
          </g>
        </g>
      </svg>
      {/* only shown when it dies: layered flames that flicker, plus a few embers */}
      <span className="bf-flame" aria-hidden>
        <svg viewBox="0 0 40 60" className="size-full overflow-visible">
          <path className="bf-flame-outer" d="M20 59 C 6 58, 1 46, 6 34 C 9 27, 8 20, 13 12 C 14 20, 18 22, 19 16 C 20 9, 24 4, 27 0 C 27 10, 34 16, 36 27 C 39 40, 35 57, 20 59 Z" fill="#f97316" />
          <path className="bf-flame-mid" d="M20 58 C 10 57, 7 48, 10 39 C 12 33, 13 29, 16 24 C 17 30, 20 31, 21 26 C 22 21, 24 18, 26 15 C 27 23, 32 29, 32 38 C 33 49, 29 57, 20 58 Z" fill="#fb923c" />
          <path className="bf-flame-core" d="M20 57 C 14 56, 12 50, 14 45 C 15 41, 17 39, 18 35 C 20 39, 22 39, 23 36 C 25 40, 28 44, 27 49 C 26 54, 24 57, 20 57 Z" fill="#fde047" />
        </svg>
        <i className="bf-ember" />
        <i className="bf-ember" />
        <i className="bf-ember" />
      </span>
    </div>
  );
}

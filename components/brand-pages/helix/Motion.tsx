'use client';
/* "Proven Better Sleep" on arrival (client request, December 22, 2026): when the stats panel scrolls into view the three
   gauges draw in (the stroke-dashoffset of each filled arc runs from its full value to 0; the template's pathLength="100"
   and stroke-dasharray="82 100" / "65 100" / "42 100" stay as delivered) and the numbers count up to the text the
   template prints, which is restored exactly at the end. The two stat blocks rise and fade in first, one after the
   other. Opacity, transform and the dash offset only: nothing moves the layout (the numbers sit in absolutely positioned
   boxes), so CLS stays where it is.
   Runs once, after hydration, on the server-rendered markup inside the wrapper (never before: the first paint is the
   finished panel, which also is what shows with JavaScript off). Skipped when the visitor asks for reduced motion, or
   when the panel is already on screen at mount (a reload mid-page): then nothing flickers from finished to blank. */
import { useEffect } from 'react';
import { dashValue, easeOut, parseStat, statAt } from './motion-text';

const DRAW_MS = 1500;
const COUNT_MS = 1500;
const RISE_MS = 600;
const STAGGER_MS = 140;
const EASING = 'cubic-bezier(0.22, 0.61, 0.36, 1)';

export default function HelixMotion({ wrapperClass }: { wrapperClass: string }) {
  useEffect(() => {
    if (typeof window === 'undefined' || !('animate' in Element.prototype)) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const root = document.querySelector(`.${wrapperClass}`);
    const panel = root?.querySelector<HTMLElement>('.hx-stats-panel');
    if (!root || !panel) return;
    const box = panel.getBoundingClientRect();
    if (box.top < window.innerHeight && box.bottom > 0) return; // already on screen: leave the finished panel alone

    const arcs = [...panel.querySelectorAll<SVGGeometryElement>('.hx-gauge svg path[stroke-dasharray], .hx-ring svg circle[stroke-dasharray]')]
      .map((el) => ({ el, value: dashValue(el.getAttribute('stroke-dasharray')) }))
      .filter((a): a is { el: SVGGeometryElement; value: number } => a.value !== null);
    const nums = [...panel.querySelectorAll<HTMLElement>('.hx-gauge__num, .hx-ring > span')]
      .map((el) => ({ el, text: el.textContent || '', stat: parseStat(el.textContent || '') }))
      .filter((n): n is { el: HTMLElement; text: string; stat: NonNullable<ReturnType<typeof parseStat>> } => n.stat !== null);
    const blocks = [...panel.querySelectorAll<HTMLElement>(':scope > .hx-stat')];

    // the resting state until the panel arrives (set after the first paint, below the fold)
    for (const a of arcs) { a.el.style.strokeDashoffset = String(a.value); a.el.style.opacity = '0'; }
    for (const n of nums) { n.el.style.fontVariantNumeric = 'tabular-nums'; n.el.textContent = statAt(n.stat, 0); }
    for (const b of blocks) { b.style.opacity = '0'; b.style.transform = 'translateY(16px)'; }

    let done = false;
    const restore = () => {
      for (const a of arcs) { a.el.style.strokeDashoffset = ''; a.el.style.opacity = ''; }
      for (const n of nums) { n.el.textContent = n.text; n.el.style.fontVariantNumeric = ''; }
      for (const b of blocks) { b.style.opacity = ''; b.style.transform = ''; }
    };
    const play = () => {
      if (done) return;
      done = true;
      const animations: Animation[] = [];
      blocks.forEach((b, i) => {
        animations.push(b.animate([{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'translateY(0)' }], { duration: RISE_MS, delay: i * STAGGER_MS, easing: EASING, fill: 'forwards' }));
      });
      for (const a of arcs) {
        a.el.style.opacity = '';
        animations.push(a.el.animate([{ strokeDashoffset: a.value }, { strokeDashoffset: 0 }], { duration: DRAW_MS, delay: STAGGER_MS, easing: EASING, fill: 'forwards' }));
      }
      const start = performance.now() + STAGGER_MS;
      const tick = (now: number) => {
        const t = (now - start) / COUNT_MS;
        for (const n of nums) n.el.textContent = statAt(n.stat, easeOut(t));
        if (t < 1) raf = requestAnimationFrame(tick);
        else for (const n of nums) n.el.textContent = n.text;
      };
      let raf = requestAnimationFrame(tick);
      Promise.all(animations.map((an) => an.finished.catch(() => undefined))).then(() => { cancelAnimationFrame(raf); animations.forEach((an) => an.cancel()); restore(); });
    };

    if (!('IntersectionObserver' in window)) { play(); return; }
    const io = new IntersectionObserver((entries) => { if (entries.some((e) => e.isIntersecting)) { io.disconnect(); play(); } }, { threshold: 0.35 });
    io.observe(panel);
    return () => { io.disconnect(); if (!done) restore(); };
  }, [wrapperClass]);
  return null;
}

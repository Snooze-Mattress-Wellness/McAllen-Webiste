/* The "Proven Better Sleep" numbers as the template prints them ("82%", "+39", "+25"): a sign or prefix, the integer and
   a suffix. The count-up renders the same prefix and suffix around a growing integer and ends on the original text
   exactly, so nothing on the page is ever worded by this code. No React, no DOM: tested by node:test. */
export type StatText = { prefix: string; value: number; suffix: string };

/** "82%" → { prefix: "", value: 82, suffix: "%" }; "+39" → { prefix: "+", value: 39, suffix: "" }; null when there is no integer. */
export function parseStat(text: string): StatText | null {
  const m = /^(\s*[+\-−]?\s*)(\d{1,4})(\D*)$/.exec(text);
  if (!m) return null;
  return { prefix: m[1], value: Number(m[2]), suffix: m[3] };
}

/** The text at a point of the count (0 → value), with the same prefix and suffix. */
export function statAt(stat: StatText, progress: number): string {
  const p = Math.min(1, Math.max(0, progress));
  return `${stat.prefix}${Math.round(stat.value * p)}${stat.suffix}`;
}

/** The stroke-dasharray's first number ("82 100" → 82): how much of a pathLength="100" arc is filled. */
export function dashValue(dasharray: string | null): number | null {
  const m = /^\s*([\d.]+)/.exec(dasharray || '');
  const v = m ? Number(m[1]) : NaN;
  return Number.isFinite(v) ? v : null;
}

/** ease-out cubic: fast start, settling at the end */
export const easeOut = (t: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3);

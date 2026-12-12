// Responsive <img> props from the WebP sizes made by scripts/images.mjs.
// `src` stays the original file (fallback); srcSet points at public/_img/*.webp.
import manifest from './imageManifest.json';
import { BASE_PATH, stripBase } from './basePath';

const entry = (src) => {
  const p = stripBase(src);
  if (typeof p !== 'string' || !p.startsWith('/images/')) return null;
  const rel = p.slice('/images/'.length);
  const m = manifest[rel];
  return m && { m, base: `${BASE_PATH}/_img/${rel.replace(/\.\w+$/, '')}` };
};

// <img {...img(src, '(max-width: 600px) 100vw, 400px')} alt="…" />
export function img(src, sizes = '100vw') {
  const e = entry(src);
  if (!e) return { src };
  const [width, height, widths] = e.m;
  return { src, srcSet: widths.map((w) => `${e.base}-${w}.webp ${w}w`).join(', '), sizes, width, height };
}

// One URL for CSS backgrounds: the smallest WebP at least `want` px wide.
export function imgUrl(src, want = 1200) {
  const e = entry(src);
  if (!e) return src;
  const widths = e.m[2];
  return `${e.base}-${widths.find((w) => w >= want) ?? widths.at(-1)}.webp`;
}

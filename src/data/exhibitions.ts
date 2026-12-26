import { asset } from "./assets";

/**
 * Same order as no2fire.com Exhibitions Portfolio (PACC / booth first).
 * Web-sized copies made by scripts/optimize-exhibits.mjs from the full-size PNGs.
 */
export const exhibitions = Array.from({ length: 20 }, (_, i) => asset(`web/exhibit_${String(i + 1).padStart(2, "0")}.webp`));

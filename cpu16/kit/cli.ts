// npm run cpu16 -- kit: cpu16/kit/deney-*.md dosyalarının ve kurulum haritasının (harita.md, harita.en.md)
// otomatik bölümlerini ve rehberin görsellerini (cpu16/kit/gorseller/*.svg) yeniden üretir.

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { GORSEL_DIR, gorselDosyalari } from "./gorseller.ts";
import { haritaDosyalari } from "./harita.ts";
import { guideFiles, kitData } from "./rehber.ts";

mkdirSync(GORSEL_DIR, { recursive: true });
const oku = (p: string) => (existsSync(p) ? readFileSync(p, "utf8") : null);
const data = kitData();
for (const f of [...guideFiles(oku, data), ...haritaDosyalari(oku, data), ...gorselDosyalari()]) {
  const old = existsSync(f.path) ? readFileSync(f.path, "utf8") : "";
  if (old !== f.content) writeFileSync(f.path, f.content);
  console.log(`${f.path}${old === f.content ? "" : " (güncellendi)"}`);
}

// Evde kurulum haritasının (cpu16/kit/harita.md, harita.en.md) otomatik bölümü: bilgisayar durak durak
// kurulur, her durağın kendi alışverişi ve iş yükü var. Sayılar elle tutulmaz: panoların parçaları ve
// telleri breadboard planından (hangi parça, hangi tel hangi aşamada; aşama → deney panolar.ts'te), pano
// dışındaki iki küçük devre (EEPROM programlayıcı, FF00 LED mandalı) deney setinin verisinden gelir.
// npm run cpu16 -- kit yeniler; cpu16/tests/kit.test.ts depodaki belgenin güncel olduğunu denetler.

import { PARCA_EN } from "../../src/board3d/adlar.ts";
import type { TelRengi } from "../board/breadboard/renk.ts";
import { PASSIVES } from "../board/passives.ts";
import { KART_SIRASI } from "../breadboard/panolar.ts";
import { kartPlaniKur, makinePlaniKur } from "../breadboard/plan.ts";
import { CPU_BB_RENKLERI } from "../breadboard/renk.ts";
import { BB_VERILERI } from "../breadboard/veri/index.ts";
import { chip } from "../chips/library.ts";
import { DENEYLER, dosyaAdi } from "./deneyler.ts";
import { KIT_DIR, updateGuide, type KitData } from "./rehber.ts";

type Dil = "tr" | "en";

/** Durak: birlikte alınıp kurulan deneyler. Sırası kurulum sırasıdır; son durak isteğe bağlı. */
export interface Durak {
  ad: Record<Dil, string>;
  deneyler: number[];
}

export const DURAKLAR: Durak[] = [
  { ad: { tr: "Saat ve programlayıcı", en: "Clock and programmer" }, deneyler: [1, 2, 3] },
  { ad: { tr: "CPU kartı", en: "CPU board" }, deneyler: [4, 5, 6, 7] },
  { ad: { tr: "Bellek ve önbellek", en: "Memory and cache" }, deneyler: [8, 9] },
  { ad: { tr: "G/Ç, video ve yazılım", en: "I/O, video and software" }, deneyler: [10, 11, 12, 13] },
  { ad: { tr: "Kendin yap bellek (isteğe bağlı)", en: "DIY memory (optional)" }, deneyler: [14] },
];

/**
 * Süre tahmininin katsayıları (dakika). Tel: ölç, kes, iki ucunu soy, bük, tak, listede işaretle. Çip: tak,
 * beslemesini ve 100 nF'ını bağla. Test ve arıza arama dahil değil. Kişiden kişiye çok değişir: belge,
 * Durak 1'de kendi hızını ölçüp sayıları ona göre ölçeklemeyi söyler.
 */
export const TEL_DAKIKA = 1.5;
export const CIP_DAKIKA = 2;

export interface Yuk {
  cip: number;
  pasif: number;
  board: number;
  tel: number;
  kesimM: number;
}

/** deney no → değer */
type DeneyBasina = Map<number, number>;

export interface HaritaVerisi {
  /** deney no → iş yükü; donanımı olmayan deneyde hepsi 0 */
  deneyler: Map<number, Yuk>;
  /** parça numarası → deney başına adet */
  cipler: Map<string, DeneyBasina>;
  pasifler: Map<string, DeneyBasina>;
  /** tel rengi → deney başına kesim boyu (m) */
  teller: Map<TelRengi, DeneyBasina>;
  /** panolar arası 64 damarlı şerit kablo */
  serit: { soket: number; boyMm: number };
}

const ekle = <K>(m: Map<K, DeneyBasina>, k: K, deney: number, n: number) => {
  const d = m.get(k) ?? m.set(k, new Map()).get(k)!;
  d.set(deney, (d.get(deney) ?? 0) + n);
};

export function haritaVerisi(data: KitData): HaritaVerisi {
  const deneyler = new Map<number, Yuk>(DENEYLER.map((d) => [d.no, { cip: 0, pasif: 0, board: 0, tel: 0, kesimM: 0 }]));
  const cipler = new Map<string, DeneyBasina>();
  const pasifler = new Map<string, DeneyBasina>();
  const teller = new Map<TelRengi, DeneyBasina>();
  const parca = (part: string, cipMi: boolean, deney: number) => {
    ekle(cipMi ? cipler : pasifler, part, deney, 1);
    deneyler.get(deney)![cipMi ? "cip" : "pasif"]++;
  };

  // panolar: parçalar ve teller aşamalarıyla; "taban" aşamasının deneyi yok, panonun ilk deneyine yazılır
  const board = data.boards.anakart;
  const planlar = KART_SIRASI.map((k) => kartPlaniKur(board, k, BB_VERILERI[k]));
  for (const p of planlar) {
    const ilk = Math.min(...p.tanim.asamalar.flatMap((a) => a.deney ?? []));
    const deneyi = (asama: number) => p.tanim.asamalar.find((a) => a.no === asama)?.deney ?? ilk;
    for (const b of p.yerlesim.boards) deneyler.get(deneyi(b.asama))!.board++;
    for (const x of p.yerlesim.parcalar) parca(x.part, x.cipMi, deneyi(x.asama));
    for (const t of p.teller) {
      const y = deneyler.get(deneyi(t.asama))!;
      y.tel++;
      y.kesimM += t.kesim / 1000;
      ekle(teller, t.renk, deneyi(t.asama), t.kesim / 1000);
    }
  }
  // pano dışı: programlayıcı kartı (Deney 3) ve test kartının FF00 LED mandalı (Deney 8); yapıştırıcı
  // çiplerin kapıları (unit) çipin kendisiyle sayılır
  for (const e of [...data.elems.programlayici, ...data.elems.bilgisayar.filter((x) => x.card === "mem")]) {
    if (!e.unit && e.deney! > 0) parca(e.part, !e.passive, e.deney!);
  }
  // tek çiplik deneyler (Deney 2: 74HC00)
  for (const d of DENEYLER) if (d.cip) parca(d.cip, true, d.no);

  const serit = makinePlaniKur(board, planlar).serit;
  return { deneyler, cipler, pasifler, teller, serit: { soket: serit.soketler.length, boyMm: serit.boyMm } };
}

/** Tahmini kurulum süresi (saat): yalnız takma ve tel çekme */
export const tahminiSaat = (y: Pick<Yuk, "cip" | "tel">): number => (y.tel * TEL_DAKIKA + y.cip * CIP_DAKIKA) / 60;

// ---------------------------------------------------------------- markdown

/** Tel renginin ve taşıdığı sinyal sınıfının İngilizcesi (Türkçesi renk tablosunda: breadboard/renk.ts) */
const RENK_EN: Record<TelRengi, [ad: string, sinyal: string]> = {
  kirmizi: ["red", "VCC rails and pins, inputs tied high; rail jumpers"],
  siyah: ["black", "GND rails and pins, inputs tied low; rail jumpers"],
  sari: ["yellow", "address lines, bank registers"],
  mavi: ["blue", "data lines: buses, registers, ALU, memory"],
  turuncu: ["orange", "chip selects, output and write enables"],
  yesil: ["green", "microcode word, flags and other logic"],
  beyaz: ["white", "clocks"],
  mor: ["purple", "reset and interrupt lines"],
  kahverengi: ["brown", "LEDs, buttons, RC networks, connectors"],
  gri: ["gray", "other"], // CPU16 panolarında kullanılmaz (hesap8'in rengi)
};

const METIN = {
  // sütun başlıkları kısa: sekiz sütunlu tablo belgenin metin sütununa yana kaymadan sığsın
  tr: {
    durak: "Durak", deneyler: "Deney", deney: "Deney", cip: "Entegre", pasif: "Pasif", board: "Board", tel: "Tel", kesim: "Tel boyu",
    sure: "Süre", toplam: "Toplam", parca: "Parça", aciklama: "Açıklama", renk: "Renk", saat: "saat",
  },
  en: {
    durak: "Stop", deneyler: "Exp.", deney: "Experiment", cip: "Chips", pasif: "Passives", board: "Boards", tel: "Wires", kesim: "Wire length",
    sure: "Time", toplam: "Total", parca: "Part", aciklama: "Description", renk: "Color", saat: "h",
  },
} satisfies Record<Dil, Record<string, string>>;

const natural = (a: string, b: string) => a.localeCompare(b, "tr", { numeric: true });

/** Otomatik bölümün markdown'ı: duraklar, deney deney iş yükü, alışveriş listeleri */
export function haritaBolumu(v: HaritaVerisi, dil: Dil = "tr"): string {
  const m = METIN[dil];
  // belgelerdeki yazım: Türkçede binlik boşluk ve ondalık virgül, İngilizcede virgül ve nokta. Boşluklar
  // bölünmez (U+00A0): dar tablo hücresinde "3 914" ya da "559 m" iki satıra bölünmesin
  const B = " ";
  const sayi = (n: number, ondalik = 0) => {
    const s = n.toLocaleString(dil === "en" ? "en-US" : "tr-TR", { minimumFractionDigits: ondalik, maximumFractionDigits: ondalik });
    return dil === "tr" ? s.replace(/\./g, B) : s;
  };
  const bos = (n: number, metin: string) => (n ? metin : "–");
  // teli planda olmayan (pano dışı) devrelerin süresi tahmin edilmez
  const sure = (y: Pick<Yuk, "cip" | "tel">) => bos(y.tel, `≈${B}${sayi(Math.max(1, Math.round(tahminiSaat(y))))}${B}${m.saat}`);
  const topla = (liste: Yuk[]): Yuk => liste.reduce((a, y) => ({ cip: a.cip + y.cip, pasif: a.pasif + y.pasif, board: a.board + y.board, tel: a.tel + y.tel, kesimM: a.kesimM + y.kesimM }));
  const durakYuku = (d: Durak) => topla(d.deneyler.map((n) => v.deneyler.get(n)!));
  const aralik = (d: Durak) => (d.deneyler.length > 1 ? `${d.deneyler[0]}–${d.deneyler.at(-1)}` : `${d.deneyler[0]}`);
  const satir = (...h: (string | number)[]) => `| ${h.join(" | ")} |`;
  const cizgi = (n: number) => `|${"---|".repeat(n)}`;
  const out: string[] = [];

  // ---- duraklar
  const yukSatiri = (y: Yuk) => [bos(y.cip, sayi(y.cip)), bos(y.pasif, sayi(y.pasif)), bos(y.board, sayi(y.board)), bos(y.tel, sayi(y.tel)), bos(y.tel, `${sayi(y.kesimM)}${B}m`), sure(y)];
  out.push(`### ${dil === "tr" ? "Duraklar" : "Stops"}`, "", satir(m.durak, m.deneyler, m.cip, m.pasif, m.board, m.tel, m.kesim, m.sure), cizgi(8));
  DURAKLAR.forEach((d, i) => out.push(satir(`**${i + 1}. ${d.ad[dil]}**`, aralik(d), ...yukSatiri(durakYuku(d)))));
  const hepsi = topla([...v.deneyler.values()]);
  out.push(
    satir(`**${m.toplam}**`, "", ...yukSatiri(hepsi).map((x) => `**${x}**`)),
    "",
    dil === "tr"
      ? `Board: tam boy breadboard (BB830). Pasif: pasif elemanlar ve modüller. Tel boyu: kesim boyu. Süre bir tahmindir, yalnız takma ve tel çekme: tel başına ${sayi(TEL_DAKIKA, 1)} dakika (ölç, kes, iki ucunu soy, bük, tak, listede işaretle), entegre başına ${sayi(CIP_DAKIKA)} dakika; test ve arıza arama dahil değil.`
      : `Boards: full-size breadboards (BB830). Passives: passive parts and modules. Wire length: cut length. Time is an estimate for placing and wiring only: ${sayi(TEL_DAKIKA, 1)} minutes per wire (measure, cut, strip both ends, bend, insert, tick it off), ${sayi(CIP_DAKIKA)} minutes per chip; testing and debugging are not included.`,
    "",
  );

  // ---- deney deney
  out.push(`### ${dil === "tr" ? "Deney deney" : "Experiment by experiment"}`, "", satir(m.deney, m.cip, m.pasif, m.board, m.tel, m.kesim, m.sure), cizgi(7));
  for (const d of DENEYLER) {
    const ad = dil === "tr" ? `${d.no}. ${d.baslik}` : `${m.deney} ${d.no}`;
    out.push(satir(`[${ad}](${dosyaAdi(d)})`, ...yukSatiri(v.deneyler.get(d.no)!)));
  }
  out.push("");

  // ---- alışveriş listeleri: durak başına adet
  out.push(
    `### ${dil === "tr" ? "Alışveriş listesi" : "Shopping list"}`,
    "",
    dil === "tr"
      ? `Sütunlar duraklardır (D1 = Durak 1 … D${DURAKLAR.length}); sayı, o durakta eklenen adettir.`
      : `The columns are the stops (S1 = Stop 1 … S${DURAKLAR.length}); a number is the quantity added at that stop.`,
    "",
  );
  const durakSutunlari = DURAKLAR.map((_, i) => `${m.durak[0]}${i + 1}`);
  const durakAdedi = (dm: DeneyBasina, d: Durak) => d.deneyler.reduce((a, n) => a + (dm.get(n) ?? 0), 0);
  const liste = (baslik: string, parcalar: Map<string, DeneyBasina>, ad: (part: string) => string) => {
    out.push(`#### ${baslik}`, "", satir(m.parca, m.aciklama, ...durakSutunlari, m.toplam), cizgi(DURAKLAR.length + 3));
    for (const [part, dm] of [...parcalar].sort((a, b) => natural(a[0], b[0]))) {
      const n = DURAKLAR.map((d) => durakAdedi(dm, d));
      out.push(satir(part, dil === "en" ? (PARCA_EN[part] ?? ad(part)) : ad(part), ...n.map((x) => bos(x, sayi(x))), `**${sayi(n.reduce((a, x) => a + x, 0))}**`));
    }
    out.push("");
  };
  liste(dil === "tr" ? "Entegreler" : "Chips", v.cipler, (p) => chip(p).title);
  liste(dil === "tr" ? "Pasif elemanlar ve modüller" : "Passives and modules", v.pasifler, (p) => PASSIVES[p]?.title ?? p);

  // ---- tel: renk renk kesim boyu
  out.push(`#### ${dil === "tr" ? "Tel (renk renk, kesim boyu, metre)" : "Wire (cut length per color, meters)"}`, "", satir(m.renk, dil === "tr" ? "Sinyal" : "Signal", ...durakSutunlari, m.toplam), cizgi(DURAKLAR.length + 3));
  for (const r of CPU_BB_RENKLERI) {
    const dm = v.teller.get(r.renk);
    if (!dm) continue;
    const n = DURAKLAR.map((d) => durakAdedi(dm, d));
    out.push(satir(...(dil === "tr" ? [r.ad, r.aciklama] : RENK_EN[r.renk]), ...n.map((x) => bos(x, sayi(x, 1))), `**${sayi(n.reduce((a, x) => a + x, 0), 1)}**`));
  }
  out.push("");
  out.push(
    dil === "tr"
      ? `Panolar arası bağlantı: 64 damarlı düz şerit kablo ≈ ${sayi(v.serit.boyMm)} mm, üstünde ${v.serit.soket} adet 2 × 32 IDC soketi (her pano için bir tane; tabloda \`BACKPLANE_2x32\` panodaki uyarlayıcıdır).`
      : `Between the panels: a 64-conductor flat ribbon cable of about ${sayi(v.serit.boyMm)} mm with ${v.serit.soket} 2 × 32 IDC sockets (one per panel; \`BACKPLANE_2x32\` in the table is the adapter on the panel).`,
  );
  return out.join("\n");
}

/** Haritanın iki dildeki dosyası, otomatik bölümleri yenilenmiş (dosya yoksa atlanır: metni elle yazılır) */
export function haritaDosyalari(read: (path: string) => string | null, data: KitData): { path: string; content: string }[] {
  const v = haritaVerisi(data);
  return (["tr", "en"] as const).flatMap((dil) => {
    const path = `${KIT_DIR}/harita${dil === "en" ? ".en" : ""}.md`;
    const text = read(path);
    return text === null ? [] : [{ path, content: updateGuide(text, haritaBolumu(v, dil)) }];
  });
}

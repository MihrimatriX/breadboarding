// Web IDE'de kullanıcının kendi dosyaları ve derleme çıktıları. Dosyalar örnek programların yanında,
// tarayıcıda (localStorage) saklanır: bir dizin anahtarı (adlar, oluşturulma sırasıyla) ve dosya başına bir
// içerik anahtarı. Örnekler üzerindeki değişiklikler buraya girmez (MachineBench onları örneğin adıyla
// saklar). Saf: depo parametredir (tarayıcıda localStorage, testte bellekteki bir Map), DOM'a dokunan tek
// yer indir(); arayüz MachineBench.tsx'te, testi cpu16/tests/arayuz.test.ts.

import type { Dil } from "./dil";

/** localStorage'ın kullandığımız kadarı */
export interface Depo {
  getItem(anahtar: string): string | null;
  setItem(anahtar: string, deger: string): void;
  removeItem(anahtar: string): void;
}

/** Dosya uzantıları: C kaynağı, assembly kaynağı, C başlığı */
export const UZANTILAR = [".c", ".s", ".h"] as const;
export type Uzanti = (typeof UZANTILAR)[number];

const DIZIN = "cpu16.dosyalar";
const icerikAnahtari = (ad: string) => `cpu16.dosya.${ad}`;

/** Program seçicide kullanıcının dosyası örneklerden bu önekle ayrılır ("dosya:oyun.c"): adlar çakışabilir */
export const KENDI = "dosya:";
export const kendiMi = (prog: string) => prog.startsWith(KENDI);
export const kendiAdi = (prog: string) => prog.slice(KENDI.length);

/** Dosyanın dili uzantısından: .s assembly, .c ve .h C */
export const dosyaDili = (ad: string): Dil => (ad.endsWith(".s") ? "asm" : "c");

/** Adın sonundaki uzantıyı değiştirir: oyun.c → oyun.hex */
export const uzantiDegistir = (ad: string, uzanti: string) => ad.replace(/\.[^.]*$/, "") + uzanti;

/** Adın uzantısız kısmı en çok bu kadar karakter */
export const AD_SINIRI = 40;

/**
 * Kullanıcının yazdığı adı saklanacak dosya adına çevirir; ad kabul edilemezse null.
 * Kural: baştaki ve sondaki boşluk atılır, aradaki boşluk "_" olur ("yılan oyunu" → "yılan_oyunu.c");
 * uzantı yazılmamışsa `varsayilan` eklenir, yazılmışsa UZANTILAR'dan biri olmalı (küçük harfe çevrilir).
 * Gövde yalnız harf (Türkçe harfler dahil), rakam, "_" ve "-" içerir: nokta ve yol ayırıcısı yok, böylece
 * bilinmeyen uzantı ("notlar.txt") ve klasör ("a/b.c") reddedilir. Ad `#include "ad.h"` içinde, localStorage
 * anahtarında ve indirilen dosyanın (oyun.hex) adında aynen kullanılır.
 */
export function dosyaAdiDuzelt(ham: string, varsayilan: Uzanti): string | null {
  const ad = ham.trim().replace(/\s+/g, "_");
  const uzanti = UZANTILAR.find((u) => ad.toLowerCase().endsWith(u));
  const govde = uzanti ? ad.slice(0, -uzanti.length) : ad;
  if (govde.length > AD_SINIRI || !/^[\p{L}\p{N}_-]+$/u.test(govde)) return null;
  return govde + (uzanti ?? varsayilan);
}

/** Kullanılmayan ilk ad: program1.c, program2.c … */
export function bosAd(dolu: readonly string[], uzanti: Uzanti): string {
  for (let i = 1; ; i++) if (!dolu.includes(`program${i}${uzanti}`)) return `program${i}${uzanti}`;
}

/** Dosya adları, oluşturulma sırasıyla; dizin bozuksa ya da depo kapalıysa boş */
export function dosyaListesi(depo: Depo): string[] {
  try {
    const v: unknown = JSON.parse(depo.getItem(DIZIN) ?? "[]");
    return Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : [];
  } catch {
    return [];
  }
}

export function dosyaOku(depo: Depo, ad: string): string | null {
  try {
    return depo.getItem(icerikAnahtari(ad));
  } catch {
    return null;
  }
}

/**
 * Yazar; yeni dosyayı dizinin sonuna ekler. Depo doluysa ya da kapalıysa false: çağıran kullanıcıya
 * söylemeli (değişiklik yalnız açık sekmede kalır, sayfa kapanınca kaybolur).
 */
export function dosyaYaz(depo: Depo, ad: string, metin: string): boolean {
  try {
    depo.setItem(icerikAnahtari(ad), metin);
    const liste = dosyaListesi(depo);
    if (!liste.includes(ad)) depo.setItem(DIZIN, JSON.stringify([...liste, ad]));
    return true;
  } catch {
    return false;
  }
}

export function dosyaSil(depo: Depo, ad: string): void {
  try {
    depo.removeItem(icerikAnahtari(ad));
    depo.setItem(DIZIN, JSON.stringify(dosyaListesi(depo).filter((x) => x !== ad)));
  } catch {
    /* depo kapalı: silinecek bir şey de yok */
  }
}

/** Derleyiciye verilecek dosya haritası: bütün dosyalar kök dizinde ("/ad"), `#include "ad.h"` böyle bulunur */
export function derleyiciDosyalari(depo: Depo): Record<string, string> {
  return Object.fromEntries(dosyaListesi(depo).map((ad) => [`/${ad}`, dosyaOku(depo, ad) ?? ""]));
}

// ---------------------------------------------------------------- derleme çıktısı

const hex4 = (n: number) => (n & 0xffff).toString(16).toUpperCase().padStart(4, "0");

/** as16 listesi düz metin olarak (komut satırındaki `asm --list` ile aynı biçim): adres, baytlar, kaynak satırı */
export function listeMetni(liste: readonly { addr: number; bytes: readonly number[]; source: string }[]): string {
  return liste.map((l) => `${hex4(l.addr)}  ${l.bytes.map((b) => b.toString(16).padStart(2, "0")).join(" ").slice(0, 23).padEnd(23)}  ${l.source}`.trimEnd()).join("\n") + "\n";
}

/** Metni dosya olarak indirir (tarayıcıda) */
export function indir(ad: string, metin: string): void {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([metin], { type: "text/plain;charset=utf-8" }));
  a.download = ad;
  a.click();
  URL.revokeObjectURL(a.href);
}

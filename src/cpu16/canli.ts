// Canlı programlama: düzenleyicideki kaynak her değiştiğinde, yazma bir an durunca derlenir ve hatasızsa
// yeniden yüklenip çalıştırılır. Tezgâhtaki "Derle ve RAM'e yükle" gerçek kart gibi Intel HEX'i UART'tan
// gönderir (4 MHz'de onlarca saniye); canlı modda ise program, BIOS istemi gelince bir hata ayıklayıcının
// belleğe yazması gibi doğrudan RAM'e yazılır ve monitöre yalnız "G <giriş>" gider. Saf mantık burada,
// bileşenler (MachineBench, BoardView) yalnız zamanlayıcıyı kurar; testi cpu16/tests/canli.test.ts.

import type { Machine } from "../../cpu16/emu/machine";

/** Son tuştan sonra derlemeden önce beklenen süre: yazarken her harfte derlenmesin */
export const CANLI_BEKLEME_MS = 600;

/** Canlı modun açık olup olmadığı tarayıcıda saklanır (bölüm başına bir anahtar) */
const anahtar = (bolum: string) => `silikon3d.canli.${bolum}`;
export function canliOku(bolum: string, varsayilan = true): boolean {
  try {
    const v = localStorage.getItem(anahtar(bolum));
    return v === null ? varsayilan : v === "1";
  } catch {
    return varsayilan;
  }
}
export function canliYaz(bolum: string, acik: boolean): void {
  try {
    localStorage.setItem(anahtar(bolum), acik ? "1" : "0");
  } catch {
    // gizli pencere ya da engellenmiş depolama: yalnız bu oturum için geçerli kalır
  }
}

export interface Imaj {
  image: Uint8Array;
  ranges: readonly (readonly [number, number])[];
}

export type HizliYukleme = { ok: true; size: number } | { ok: false; neden: "istem" | "aralik" };

/**
 * Yeni resetlenmiş makinede BIOS'un "> " istemini bekler, imajı geçerli bank eşlemesiyle RAM'e yazar ve
 * monitöre "G <giriş>" gönderir. Program yalnız RAM penceresine (0x4000–0xBFFF; pencere 0 EEPROM, 3 G/Ç
 * ve yığın) yazılabilir. istemGeldi: UART çıkışının sonu "> " mi (bileşen kendi izleyicisiyle bakar).
 */
export function hizliYukle(m: Machine, img: Imaj, entry: number, istemGeldi: () => boolean, maxCycles = 4_000_000): HizliYukleme {
  if (img.ranges.some(([s, e]) => s < 0x4000 || e > 0xc000)) return { ok: false, neden: "aralik" };
  if (!m.runUntil(istemGeldi, maxCycles)) return { ok: false, neden: "istem" };
  let size = 0;
  for (const [s, e] of img.ranges) {
    m.pokeCpu(s, img.image.subarray(s, e));
    size += e - s;
  }
  m.uartSend(`G ${(entry & 0xffff).toString(16).toUpperCase().padStart(4, "0")}\r`);
  return { ok: true, size };
}

/**
 * Canlı derlemenin ne zaman yapılacağına karar verir: kaynak ya da dil son derlenenden farklıysa ve
 * makine meşgul değilse. Aynı kaynak tekrar derlenmez (ör. dil değişip geri gelince). Başlık dosyası (.h)
 * tek başına derlenmez: yazarken hata göstermesin; değişince tezgâh sonDerlenen'i boşaltır, onu kullanan
 * .c dosyasına dönünce program yeni başlıkla derlenir.
 */
export function canliDerlenmeli(acik: boolean, mesgul: boolean, kaynak: string, sonDerlenen: string | null, baslik = false): boolean {
  return acik && !mesgul && !baslik && kaynak.trim() !== "" && kaynak !== sonDerlenen;
}

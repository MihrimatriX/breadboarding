// Canlı programlama (src/cpu16/canli.ts): BIOS istemi gelince programı doğrudan RAM'e yazıp G ile
// çalıştıran hızlı yükleme, UART'tan HEX yüklemeyle aynı çıktıyı vermeli; derleme kararı saf fonksiyon.

import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { assembleOrThrow } from "../asm/assembler.ts";
import { buildBios } from "../bios/build.ts";
import { programHex } from "../bios/uploader.ts";
import { Machine } from "../emu/machine.ts";
import { canliDerlenmeli, hizliYukle } from "../../src/cpu16/canli.ts";

const read = (p: string) => readFileSync(new URL(p, import.meta.url), "utf8");
const bios = buildBios(read("../bios/bios.s"));

function yeniMakine() {
  const m = new Machine();
  m.loadFlash(bios.flash);
  m.reset();
  return m;
}

describe("hızlı yükleme (canlı mod)", () => {
  it("merhaba.s: istemde RAM'e yazılır, G ile çalışır, çıktı HEX yüklemeyle aynı", () => {
    const m = yeniMakine();
    const asm = assembleOrThrow(read("../bios/ornekler/merhaba.s"));
    const { entry, size } = programHex(asm);
    const r = hizliYukle(m, asm, entry, () => m.uartOutput.endsWith("> "));
    expect(r).toEqual({ ok: true, size });
    expect(m.runUntil(() => m.uartOutput.endsWith("0x0037\r\n> "), 4_000_000)).toBe(true);
    expect(m.uartOutput).toContain("Merhaba, CPU16! Bu program UART uzerinden yuklendi.\r\n1+2+...+10 = 0x0037");
    expect(m.renderText()).toContain("Merhaba, CPU16!");
  });

  it("art arda iki yükleme: ikinci program reset sonrası yine çalışır", () => {
    const m = yeniMakine();
    const asm = assembleOrThrow(read("../bios/ornekler/merhaba.s"));
    const { entry } = programHex(asm);
    hizliYukle(m, asm, entry, () => m.uartOutput.endsWith("> "));
    m.runUntil(() => m.uartOutput.endsWith("0x0037\r\n> "), 4_000_000);
    const once = m.uartOutput.length;
    m.reset();
    expect(hizliYukle(m, asm, entry, () => m.uartOutput.length > once && m.uartOutput.endsWith("> ")).ok).toBe(true);
    expect(m.runUntil(() => m.uartOutput.slice(once).includes("0x0037\r\n> "), 6_000_000)).toBe(true);
  });

  it("RAM penceresi dışındaki program reddedilir", () => {
    const m = yeniMakine();
    const asm = assembleOrThrow(".org 0x100\n  HALT\n");
    expect(hizliYukle(m, asm, 0x100, () => true)).toEqual({ ok: false, neden: "aralik" });
  });

  it("istem gelmezse yükleme yapılmaz", () => {
    const m = new Machine();
    const asm = assembleOrThrow(read("../bios/ornekler/merhaba.s"));
    expect(hizliYukle(m, asm, 0x4000, () => false, 10_000)).toEqual({ ok: false, neden: "istem" });
  });
});

describe("canlı derleme kararı", () => {
  it("kapalıyken, meşgulken, boş ya da aynı kaynakta derlenmez", () => {
    expect(canliDerlenmeli(true, false, "a", null)).toBe(true);
    expect(canliDerlenmeli(true, false, "b", "a")).toBe(true);
    expect(canliDerlenmeli(false, false, "a", null)).toBe(false);
    expect(canliDerlenmeli(true, true, "a", null)).toBe(false);
    expect(canliDerlenmeli(true, false, "  \n", null)).toBe(false);
    expect(canliDerlenmeli(true, false, "a", "a")).toBe(false);
  });

  it("başlık dosyası (.h) tek başına derlenmez; başlık değişince aynı kaynak yeniden derlenir", () => {
    expect(canliDerlenmeli(true, false, "c\0#define N 3", "c\0main", true)).toBe(false);
    // tezgâh başlık düzenlenince son derleneni boşaltır: .c'ye dönünce metni aynı olsa da derlenir
    expect(canliDerlenmeli(true, false, "c\0main", "c\0main")).toBe(false);
    expect(canliDerlenmeli(true, false, "c\0main", "")).toBe(true);
  });
});

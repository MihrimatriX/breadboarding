// Web IDE'nin renkli editörü: yazım, seçim, geri alma ve ekran okuyucu düz bir <textarea>'da kalır (yazısı
// saydam, imleci görünür); arkasındaki <pre> aynı metni renkli parçalar hâlinde çizer (renklendir.ts) ve
// textarea kaydıkça onunla birlikte kayar. Hatalı satırların zemini hata renginde. Yazı ölçüleri iki
// katmanda ortak (styles.css, .kod-alani): biri değişirse ötekiyle kayar. Solda satır numaraları (hatalı
// satırın numarası hata renginde); onlar da textarea ile dikey kayar.

import { forwardRef, useMemo, useRef, type TextareaHTMLAttributes } from "react";
import type { Dil } from "./dil";
import { renklendir } from "./renklendir";

type Ozellikler = Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, "value"> & {
  value: string;
  dil: Dil;
  /** hatalı satırların numaraları (1'den) */
  hataliSatirlar?: readonly number[];
};

/** ref textarea'ya gider (satıra gitme, seçim) */
export const KodAlani = forwardRef<HTMLTextAreaElement, Ozellikler>(function KodAlani({ value, dil, hataliSatirlar = [], onScroll, ...ta }, ref) {
  const kod = useRef<HTMLElement>(null);
  const no = useRef<HTMLElement>(null);
  const satirlar = useMemo(() => renklendir(value, dil), [value, dil]);
  // renkli satırlar kaynak ya da hatalar değişmedikçe aynı öğe: üstteki bileşen sık yeniden çizilir (tezgâh
  // çalışırken saniyede ~15 kez), React her seferinde binlerce <span>'ı yeniden karşılaştırmasın
  const hataAnahtari = hataliSatirlar.join(",");
  const renkli = useMemo(() => {
    const hatali = new Set(hataAnahtari ? hataAnahtari.split(",").map(Number) : []);
    return satirlar.map((s, i) => (
      <span key={i} className={hatali.has(i + 1) ? "kd-satir kd-hata" : "kd-satir"}>
        {s.map((p, j) => (p.tur ? <span key={j} className={`kd-${p.tur}`}>{p.metin}</span> : p.metin))}
        {"\n"}
      </span>
    ));
  }, [satirlar, hataAnahtari]);
  const numaralar = useMemo(() => {
    const hatali = new Set(hataAnahtari ? hataAnahtari.split(",").map(Number) : []);
    return satirlar.map((_, i) => (
      <span key={i} className={hatali.has(i + 1) ? "kd-no-hata" : undefined}>
        {i + 1}
        {"\n"}
      </span>
    ));
  }, [satirlar.length, hataAnahtari]);
  return (
    <div className="kod-alani">
      <pre className="kd-no" aria-hidden="true">
        <code ref={no}>{numaralar}</code>
      </pre>
      <pre aria-hidden="true">
        <code ref={kod}>{renkli}</code>
      </pre>
      <textarea
        {...ta}
        ref={ref}
        value={value}
        spellCheck={false}
        onScroll={(e) => {
          const el = e.currentTarget;
          if (kod.current) kod.current.style.transform = `translate(${-el.scrollLeft}px, ${-el.scrollTop}px)`;
          if (no.current) no.current.style.transform = `translateY(${-el.scrollTop}px)`;
          onScroll?.(e);
        }}
      />
    </div>
  );
});

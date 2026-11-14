// Web IDE'nin renkli editörü: yazım, seçim, geri alma ve ekran okuyucu düz bir <textarea>'da kalır (yazısı
// saydam, imleci görünür); arkasındaki <pre> aynı metni renkli parçalar hâlinde çizer (renklendir.ts) ve
// textarea kaydıkça onunla birlikte kayar. Hatalı satırların zemini hata renginde. Yazı ölçüleri iki
// katmanda ortak (styles.css, .kod-alani): biri değişirse ötekiyle kayar.
//
// `satirNo` ile solda satır numaraları (derleyici hataları satır numarasıyla gelir). Tab girinti yazar
// (C'de iki boşluk, assembly'de sıradaki 8'lik sütuna kadar), Enter üstteki satırın girintisini korur;
// ikisi de tarayıcının geri alma geçmişine girer. Klavyeyle çıkış: Esc, sonra Tab odağı bırakır.

import { forwardRef, useMemo, useRef, type CSSProperties, type KeyboardEvent, type TextareaHTMLAttributes } from "react";
import type { Dil } from "./dil";
import { renklendir, satirGirintisi, satirKonumu, sekmeBoslugu } from "./renklendir";

type Ozellikler = Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, "value"> & {
  value: string;
  dil: Dil;
  /** hatalı satırların numaraları (1'den) */
  hataliSatirlar?: readonly number[];
  /** solda satır numaraları */
  satirNo?: boolean;
};

/** İmlecin yerine metin yazar: önce execCommand (geri alma geçmişini korur), olmazsa doğrudan değer + input olayı */
function yaz(el: HTMLTextAreaElement, metin: string): void {
  if (document.execCommand?.("insertText", false, metin)) return;
  el.setRangeText(metin, el.selectionStart, el.selectionEnd, "end");
  el.dispatchEvent(new Event("input", { bubbles: true }));
}

/** Satıra git (hata listesinden): imleç oraya (sütun verilirse sütununa), satır görünür olacak kadar kaydır */
export function satiraGit(el: HTMLTextAreaElement | null, satir: number, sutun?: number): void {
  if (!el) return;
  const k = satirKonumu(el.value, satir, sutun);
  el.focus();
  el.setSelectionRange(k, k);
  el.scrollTop = Math.max(0, (satir - 4) * (parseFloat(getComputedStyle(el).lineHeight) || 20));
}

/** ref textarea'ya gider (satiraGit, seçim) */
export const KodAlani = forwardRef<HTMLTextAreaElement, Ozellikler>(function KodAlani({ value, dil, hataliSatirlar = [], satirNo = false, onScroll, onKeyDown, ...ta }, ref) {
  const kod = useRef<HTMLElement>(null);
  const numara = useRef<HTMLDivElement>(null);
  /** Esc'ten sonraki Tab girinti yazmaz, odağı bırakır */
  const cikis = useRef(false);
  const satirlar = useMemo(() => renklendir(value, dil), [value, dil]);
  // renkli satırlar kaynak ya da hatalar değişmedikçe aynı öğe: üstteki bileşen sık yeniden çizilir (tezgâh
  // çalışırken saniyede ~15 kez), React her seferinde binlerce <span>'ı yeniden karşılaştırmasın
  const hataAnahtari = hataliSatirlar.join(",");
  const hatali = useMemo(() => new Set(hataAnahtari ? hataAnahtari.split(",").map(Number) : []), [hataAnahtari]);
  const renkli = useMemo(
    () =>
      satirlar.map((s, i) => (
        <span key={i} className={hatali.has(i + 1) ? "kd-satir kd-hata" : "kd-satir"}>
          {s.map((p, j) => (p.tur ? <span key={j} className={`kd-${p.tur}`}>{p.metin}</span> : p.metin))}
          {"\n"}
        </span>
      )),
    [satirlar, hatali],
  );
  const n = satirlar.length;
  const numaralar = useMemo(
    () => (satirNo ? Array.from({ length: n }, (_, i) => <span key={i} className={hatali.has(i + 1) ? "kd-hata" : undefined}>{i + 1}{"\n"}</span>) : null),
    [satirNo, n, hatali],
  );
  const tus = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    onKeyDown?.(e);
    const cik = cikis.current;
    cikis.current = e.key === "Escape";
    if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
    const el = e.currentTarget;
    if (e.key === "Tab" && !cik) {
      e.preventDefault();
      yaz(el, sekmeBoslugu(value, el.selectionStart, dil));
    } else if (e.key === "Enter") {
      const girinti = satirGirintisi(value, el.selectionStart);
      if (!girinti) return;
      e.preventDefault();
      yaz(el, `\n${girinti}`);
    }
  };
  return (
    <div className={satirNo ? "kod-alani numarali" : "kod-alani"} style={satirNo ? ({ "--kd-hane": Math.max(2, String(n).length) } as CSSProperties) : undefined}>
      <pre aria-hidden="true">
        <code ref={kod}>{renkli}</code>
      </pre>
      {numaralar && (
        <div className="kd-numara" aria-hidden="true">
          <div ref={numara}>{numaralar}</div>
        </div>
      )}
      <textarea
        {...ta}
        ref={ref}
        value={value}
        spellCheck={false}
        onKeyDown={tus}
        onScroll={(e) => {
          const el = e.currentTarget;
          if (kod.current) kod.current.style.transform = `translate(${-el.scrollLeft}px, ${-el.scrollTop}px)`;
          if (numara.current) numara.current.style.transform = `translateY(${-el.scrollTop}px)`;
          onScroll?.(e);
        }}
      />
    </div>
  );
});

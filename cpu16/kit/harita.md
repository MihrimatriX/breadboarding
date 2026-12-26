# Evde kurulum haritası

> CPU16'yı kendi masanda kurmak için bütün yol tek sayfada: nereden başlanır, hangi durakta ne alınır
> ve ne kurulur, bir sonraki durağa geçmeden hangi test geçmeli, yazdığın program karta nasıl gider.
> Ayrıntı her zaman bağlantı verilen belgededir; bu sayfa onların sırasını ve aralarındaki geçişleri
> gösterir. Tablolardaki sayılar kart tanımlarından ve breadboard planından üretilir
> (`npm run cpu16 -- kit`).

```
 EKRANDA (bugün başlanır)                 MASADA (durak durak)
 ─────────────────────────                ─────────────────────────────────────────────────────────────
 tezgâhta program yaz, derle,             1. Saat ve programlayıcı   Deney 1–3    LED'de saat; EEPROM yazılır
 simülatörde çalıştır                     2. CPU kartı               Deney 4–7    CPU komut çeker, HALT'ta durur
        │                                 3. Bellek ve önbellek      Deney 8–9    ilk program EEPROM'dan çalışır
        │  aynı program, aynı HEX         4. G/Ç, video ve yazılım   Deney 10–13  BIOS açılır; tarayıcıdan karta
        └───────────────────────────────▶    (BIOS'tan sonra)                     program yüklenir; yılan oyunu
                                          5. Kendin yap bellek       Deney 14     isteğe bağlı eğitim kartı
```

## Önce şunu bil: iş ne kadar büyük

Bütün bilgisayar yüzlerce entegre, binlerce tel ve büyük bir masayı dolduran yedi pano demek; tam
sayılar aşağıdaki [Duraklar](#duraklar) tablosunun Toplam satırında. Tek seferde değil, durak durak
kurulur ve her durak kendi başına çalışan bir şey bırakır:

- **Durak 1** birkaç akşamlık iştir ve tek başına da bir sonuçtur: yanıp sönen bir saat, çalışan bir
  EEPROM programlayıcı. Devam edip etmeyeceğine burada, kendi hızını ölçtükten sonra karar ver.
- **Durak 2** işin yarısıdır: CPU panosu bütün tellerin yaklaşık yarısını taşır. Dört aşaması var; her
  aşama bir deneydir ve kendi testiyle biter, araya haftalar girebilir.
- Daha küçük bir ilk proje istersen: [8 bit hesap makinesi](../../hesap8/docs/kurulum-rehberi.md) aynı
  parçalarla, saatsiz ve programsız çalışır; ilk dört aşaması birkaç breadboard tutar.

Kalıcı kartlar için iki yol var: breadboard panoları (bu sayfanın anlattığı) ve PCB. Deneyler ikisinde
de aynıdır; PCB yolunun belgesi [kurulum.md](../docs/kurulum.md).

## Masaya oturmadan

1. **Uygulamada kur.** Silikon3D → *CPU16 kartı 3D* → Görünüm: Breadboard → *Kurulum*: panoyu ve aşamayı
   seç, telleri tek tek gez. Gerçek masada yapacağın işin provası budur ve aynı tel numaralarını kullanır.
2. **Program yaz.** *CPU16 tezgâhı*nda bir örneği çalıştır, sonra *Dosya → Yeni dosya oluştur* ile kendi
   programını yaz ([aşağıda](#yazılım-tarayıcıdan-karta)). Kart masada açıldığında yükleyeceğin program
   hazır olur.
3. **Belgeleri bas.** `npm run cpu16 -- breadboard-belge hepsi` her pano için delikten deliğe numaralı
   tel listesini, kesim listesini ve yerleşim çizimlerini üretir (`cpu16/breadboard/cikti/`;
   [breadboard.md](../docs/breadboard.md#kurulum-belgeleri)). Önce yalnız saat panosununkini bas.
4. **Araçlar ve temel bilgiler.** Güç kaynağı, multimetre, lojik analizör ve iki yardımcı modül:
   [deney seti, Gereken araçlar](README.md#gereken-araçlar). LED'in yönü, direnç renk kodu, dekuplaj:
   [LED, direnç ve kondansatör](led-ve-direnc.md).

## Sayılarla yol

Her durağın alışverişi ayrı yapılabilir: tabloların sütunları duraklardır. Sayılar breadboard yolunun
sayılarıdır (panoların parçaları ve telleri; besleme girişleri ve ek 100 µF'lar dahil).

<!-- otomatik: başla (npm run cpu16 -- kit ile üretilir, elle değiştirme) -->
### Duraklar

| Durak | Deney | Entegre | Pasif | Board | Tel | Tel boyu | Süre |
|---|---|---|---|---|---|---|---|
| **1. Saat ve programlayıcı** | 1–3 | 14 | 33 | 5 | 146 | 9 m | ≈ 4 saat |
| **2. CPU kartı** | 4–7 | 210 | 367 | 75 | 3 914 | 559 m | ≈ 105 saat |
| **3. Bellek ve önbellek** | 8–9 | 85 | 99 | 24 | 1 388 | 157 m | ≈ 38 saat |
| **4. G/Ç, video ve yazılım** | 10–13 | 138 | 165 | 39 | 2 008 | 219 m | ≈ 55 saat |
| **5. Kendin yap bellek (isteğe bağlı)** | 14 | 22 | 25 | 6 | 412 | 39 m | ≈ 11 saat |
| **Toplam** |  | **469** | **689** | **149** | **7 868** | **983 m** | **≈ 212 saat** |

Board: tam boy breadboard (BB830). Pasif: pasif elemanlar ve modüller. Tel boyu: kesim boyu. Süre bir tahmindir, yalnız takma ve tel çekme: tel başına 1,5 dakika (ölç, kes, iki ucunu soy, bük, tak, listede işaretle), entegre başına 2 dakika; test ve arıza arama dahil değil.

### Deney deney

| Deney | Entegre | Pasif | Board | Tel | Tel boyu | Süre |
|---|---|---|---|---|---|---|
| [1. Saat ve reset kartı](deney-01-saat.md) | 10 | 28 | 5 | 146 | 9 m | ≈ 4 saat |
| [2. Kapılar ve CMOS transistörler](deney-02-kapilar.md) | 1 | – | – | – | – | – |
| [3. EEPROM programlayıcı](deney-03-programlayici.md) | 3 | 5 | – | – | – | – |
| [4. Register dosyası ve veriyolu](deney-04-register.md) | 39 | 142 | 19 | 1 370 | 151 m | ≈ 36 saat |
| [5. ALU ve bayraklar](deney-05-alu.md) | 85 | 103 | 28 | 1 084 | 152 m | ≈ 30 saat |
| [6. Program sayacı ve komut çekme](deney-06-komut-cekme.md) | 19 | 43 | 11 | 517 | 103 m | ≈ 14 saat |
| [7. Mikrokod ve kontrol birimi](deney-07-mikrokod.md) | 67 | 79 | 17 | 943 | 153 m | ≈ 26 saat |
| [8. Bellek kartı ve ilk program](deney-08-bellek.md) | 53 | 67 | 17 | 867 | 104 m | ≈ 23 saat |
| [9. Bekleme durumları ve önbellek](deney-09-onbellek.md) | 32 | 32 | 7 | 521 | 54 m | ≈ 14 saat |
| [10. G/Ç kartı: UART, zamanlayıcı, kesmeler, klavye](deney-10-gc.md) | 65 | 77 | 18 | 928 | 98 m | ≈ 25 saat |
| [11. Video kartı: ekranda Merhaba](deney-11-video.md) | 73 | 88 | 21 | 1 080 | 121 m | ≈ 29 saat |
| [12. BIOS, önyükleyici ve Web Serial](deney-12-bios.md) | – | – | – | – | – | – |
| [13. C derleyicisi: yılan oyunu](deney-13-c.md) | – | – | – | – | – | – |
| [14. Kendin yap bellek: 16 bayt, her bayt bir 74HC574](deney-14-kendin-yap-bellek.md) | 22 | 25 | 6 | 412 | 39 m | ≈ 11 saat |

### Alışveriş listesi

Sütunlar duraklardır (D1 = Durak 1 … D5); sayı, o durakta eklenen adettir.

#### Entegreler

| Parça | Açıklama | D1 | D2 | D3 | D4 | D5 | Toplam |
|---|---|---|---|---|---|---|---|
| 28C256 | 32 KB paralel EEPROM (32K × 8, 5 V, bayt/sayfa yazma; 62256 ile aynı bacak düzeni) | 1 | – | 1 | 1 | – | **3** |
| 74HC00 | 4 × 2 girişli NAND | 1 | 8 | 2 | 3 | – | **14** |
| 74HC02 | 4 × 2 girişli NOR | – | 5 | 3 | 3 | – | **11** |
| 74HC04 | 6 × NOT (evirici) | 1 | 4 | 6 | 7 | – | **18** |
| 74HC05 | 6 × NOT, açık-akaçlı (open-drain) çıkış | – | – | – | 1 | – | **1** |
| 74HC08 | 4 × 2 girişli AND | 2 | 17 | 8 | 16 | – | **43** |
| 74HC10 | 3 × 3 girişli NAND | – | 7 | – | 2 | – | **9** |
| 74HC11 | 3 × 3 girişli AND | – | 1 | – | – | – | **1** |
| 74HC14 | 6 × Schmitt tetiklemeli NOT | 1 | – | – | 1 | – | **2** |
| 74HC20 | 2 × 4 girişli NAND | – | 4 | – | – | – | **4** |
| 74HC21 | 2 × 4 girişli AND | – | 4 | – | – | – | **4** |
| 74HC32 | 4 × 2 girişli OR | 1 | 9 | 5 | 8 | – | **23** |
| 74HC74 | 2 × D flip-flop (asenkron preset ve clear) | 2 | 5 | 6 | 12 | – | **25** |
| 74HC86 | 4 × 2 girişli XOR | – | 9 | – | – | – | **9** |
| 74HC138 | 3'ten 8'e kod çözücü (aktif düşük çıkış) | – | 12 | 1 | 8 | 4 | **25** |
| 74HC139 | 2 × (2'den 4'e kod çözücü) | – | – | 2 | – | – | **2** |
| 74HC151 | 8'den 1'e seçici (multiplexer) | – | 46 | – | – | – | **46** |
| 74HC153 | 2 × (4'ten 1'e seçici) | – | 9 | 3 | – | – | **12** |
| 74HC157 | 4 × (2'den 1'e seçici) | 1 | 3 | 3 | 4 | – | **11** |
| 74HC161 | 4 bit senkron ikili sayıcı (asenkron reset) | – | 5 | 11 | 27 | – | **43** |
| 74HC165 | 8 bit paralel giriş / seri çıkış kaydırmalı register | – | – | – | 1 | – | **1** |
| 74HC166 | 8 bit paralel giriş / seri çıkış kaydırmalı register (eşzamanlı yükleme) | – | – | – | 1 | – | **1** |
| 74HC175 | 4 × D flip-flop (ortak saat, asenkron reset) | 1 | – | – | 5 | – | **6** |
| 74HC245 | 8 bit çift yönlü veriyolu alıcı-vericisi | – | 3 | 2 | – | 2 | **7** |
| 74HC273 | 8 bit D flip-flop register (ortak asenkron reset) | – | – | 4 | – | – | **4** |
| 74HC283 | 4 bit ikili tam toplayıcı (ileri bakışlı elde) | – | 4 | – | – | – | **4** |
| 74HC393 | 2 × 4 bit dalgalı (ripple) ikili sayıcı (düşen kenar, asenkron temizleme) | – | – | – | 1 | – | **1** |
| 74HC541 | 8 bit üç durumlu tampon (iki aktif düşük OE) | 1 | 25 | 11 | 13 | – | **50** |
| 74HC574 | 8 bit D flip-flop register (üç durumlu çıkış) | – | 28 | 2 | 15 | 16 | **61** |
| 74HC595 | 8 bit seri giriş / paralel çıkış kaydırmalı register (çıkış mandallı) | 2 | – | – | 2 | – | **4** |
| 74HC688 | 8 bit eşitlik karşılaştırıcı | – | 2 | 7 | 5 | – | **14** |
| 62256 | 32 KB statik RAM (32K × 8) | – | – | 8 | 2 | – | **10** |

#### Pasif elemanlar ve modüller

| Parça | Açıklama | D1 | D2 | D3 | D4 | D5 | Toplam |
|---|---|---|---|---|---|---|---|
| ARDUINO_NANO | Arduino Nano (ATmega328P, USB seri) | 1 | – | – | – | – | **1** |
| BACKPLANE_2x32 | Arka panel konnektörü 2 × 32 (2,54 mm) | 1 | 1 | 2 | 2 | 1 | **7** |
| C_1U | 1 µF kondansatör | 2 | – | – | – | – | **2** |
| C_10U | 10 µF elektrolitik kondansatör | 1 | – | – | – | – | **1** |
| C_100N | 100 nF seramik kondansatör (dekuplaj) | 13 | 210 | 85 | 138 | 22 | **468** |
| C_100U | 100 µF elektrolitik kondansatör (kart girişi) | 2 | 10 | 5 | 6 | 1 | **24** |
| CONN_5V | 5 V besleme girişi (2 pin başlık: 1 = +5 V, 2 = GND) | 1 | 10 | 4 | 6 | 1 | **22** |
| CONN_CH340 | CH340 USB-UART modülü yuvası (6 pin, FTDI düzeni) | – | – | – | 1 | – | **1** |
| CONN_PS2 | PS/2 klavye konnektörü (6 pin mini-DIN, dişi) | – | – | – | 1 | – | **1** |
| CONN_VGA | VGA konnektörü (DE-15 HD, dişi) | – | – | – | 1 | – | **1** |
| DISP_BAR_10 | 10 segmentli LED çubuk gösterge (DIP-20, ör. Kingbright DC-10YWA, Broadcom HDSP-4840) | – | 26 | – | – | – | **26** |
| LED | 3 mm LED | 1 | 41 | – | – | – | **42** |
| OSC_25M175 | 25,175 MHz kristal osilatör modülü (DIP-14 kılıf, 5 V) | – | – | – | 1 | – | **1** |
| OSC_CAN | Kristal osilatör modülü (DIP-14 kılıf, 5 V) | 1 | – | – | – | – | **1** |
| POT_100K | 100 kΩ trimpot | 1 | – | – | – | – | **1** |
| R_1K | 1 kΩ direnç | 1 | 39 | – | – | – | **40** |
| R_1K3 | 1,3 kΩ direnç | – | – | – | 3 | – | **3** |
| R_10K | 10 kΩ direnç | 3 | – | – | 3 | – | **6** |
| R_330 | 330 Ω direnç (LED akımı) | 1 | 2 | – | – | – | **3** |
| R_680 | 680 Ω direnç | – | – | – | 3 | – | **3** |
| RN_1K_ISO_8 | 8 × 1 kΩ yalıtılmış direnç dizisi (DIP-16, ör. 4116R-1-102) | – | 26 | – | – | – | **26** |
| RN_10K_8 | 8 × 10 kΩ direnç dizisi (SIP-9, ortak uç) | – | 2 | 3 | – | – | **5** |
| SW_PUSH | Basmalı buton (6 mm) | 2 | – | – | – | – | **2** |
| SW_SPDT | Sürgülü anahtar (1 kutup, 2 konum) | 2 | – | – | – | – | **2** |

#### Tel (renk renk, kesim boyu, metre)

| Renk | Sinyal | D1 | D2 | D3 | D4 | D5 | Toplam |
|---|---|---|---|---|---|---|---|
| kırmızı | VCC rayı, çiplerin VCC bacağı, sabit 1'e bağlanan girişler; ray köprüleri | 1,1 | 14,7 | 6,0 | 10,9 | 1,3 | **34,0** |
| siyah | GND rayı, çiplerin GND bacağı, sabit 0'a bağlanan girişler; ray köprüleri | 1,4 | 24,8 | 9,0 | 12,7 | 1,2 | **49,0** |
| sarı | A0..A15, PA14..PA19, bellek çiplerinin ve VRAM'in adres hatları, bank register'ları | – | 7,0 | 55,2 | 15,7 | 1,7 | **79,6** |
| mavi | DE0..7, DO0..7, BUS0..15, register, ALU ve bellek veri hatları | – | 239,5 | 43,1 | 75,5 | 26,7 | **384,9** |
| turuncu | ~CE, ~CS, ~OE, ~WE, ~MRD, ~MWE_E/O, seçici çıkışları, sürücü izinleri | 0,4 | 22,8 | 17,1 | 18,7 | 8,1 | **67,1** |
| yeşil | mikrokod kelimesi, bayraklar, sayaç taşmaları ve diğer lojik hatlar | 2,8 | 225,8 | 18,8 | 64,7 | – | **312,2** |
| beyaz | CLK, OSC, TCLK, piksel ve karakter saati, kaydırma / mandal saatleri | 1,9 | 14,4 | 5,2 | 11,4 | – | **32,9** |
| mor | ~RESET, ~RST, RESET, IRQ, ~INT, VSYNC_REQ | 0,6 | 9,8 | 2,7 | 6,7 | – | **19,8** |
| kahverengi | LED, buton, RC devreleri, VGA, PS/2 ve UART konnektör hatları | 0,4 | – | – | 2,8 | – | **3,3** |

Panolar arası bağlantı: 64 damarlı düz şerit kablo ≈ 3 300 mm, üstünde 7 adet 2 × 32 IDC soketi (her pano için bir tane; tabloda `BACKPLANE_2x32` panodaki uyarlayıcıdır).
<!-- otomatik: bitti -->

Tabloları okurken:

- **Süre** bir varsayımdır, ölçüm değil. Pano dışındaki küçük devrelerin (programlayıcı, LED
  mandalı, yardımcı modüller) telleri sayılmaz, mola da. Saat panosunu kurarken kendi hızını ölç ve
  sütunu ona göre ölçekle: o pano tablodaki sürenin iki katını aldıysa öbür süreleri de ikiyle çarp.
- **Tel boyu** kesim boyudur (delikten deliğe yol + iki uçta 8'er mm). Fire için %10–15 fazla al;
  22 AWG (0,64 mm) tek damarlı tel.
- **28C256**: Durak 1'deki çip, programlayıcının soketindeki çiptir. Orada yazdığın karakter ROM'u
  Durak 4'te video kartına takılır; bilgisayara iki çip yeter (BIOS ve karakter ROM'u), üçüncüsü yedektir.
- **BACKPLANE_2x32** hazır bir ürün değil: delikli pertinaksa iki başlıkla yapılan şerit kablo
  uyarlayıcısı ([breadboard.md](../docs/breadboard.md#arka-panel-şerit-kablo)).
- Listede olmayanlar: breadboard'ların taban plakaları, besleme dağıtımı ve kabloları, ZIF-28 soket,
  yardımcı modüllerin parçaları, PS/2 klavye, VGA monitör, CH340 USB-UART modülü. Bunlar
  [Gereken araçlar](README.md#gereken-araçlar) tablosunda ve pano belgelerinin malzeme listesinde.

## Durak durak

Her durakta sıra aynıdır: parçaları al → panonun tabanını kur ve beslemeyi ölç → aşama aşama tak →
aşamanın testini geç → sonraki aşama. Testi geçmeyen aşamanın üstüne yenisi kurulmaz: hata hep son
taktığın telde aranır.

### Durak 1: saat ve programlayıcı

| | |
|---|---|
| Kurulan | saat ve reset panosu; tek bir 74HC00 ile kapı deneyi; EEPROM programlayıcı (Arduino Nano, 2 × 74HC595, ZIF soket) |
| Rehber | [Deney 1](deney-01-saat.md), [Deney 2](deney-02-kapilar.md), [Deney 3](deney-03-programlayici.md) |
| Geçiş testi | YAVAŞ kipte CLK LED'i yanıp söner, ADIM kipinde her basışta tek döngü; programlayıcı yazdığı imajı geri okuyup doğrular (`yaz.py … --dogrula`) |
| Yazılım | karakter ROM'unu üret ve yaz: `npm run cpu16 -- charrom -o charrom.hex` |

İlk şerit kablo uyarlayıcısını ve ilk besleme girişini burada yaparsın; sonraki altı pano aynısını ister.

### Durak 2: CPU kartı

| | |
|---|---|
| Kurulan | CPU panosu, dört aşamada: register dosyası, ALU ve bayraklar, program sayacı ve komut çekme, kontrol birimi |
| Rehber | [Deney 4](deney-04-register.md), [Deney 5](deney-05-alu.md), [Deney 6](deney-06-komut-cekme.md), [Deney 7](deney-07-mikrokod.md) |
| Geçiş testi | her aşama rehberindeki tabloyu verir (anahtarlarla değer ver, LED'lerden ve çubuk göstergelerden oku); Deney 7'nin sonunda CPU komut çeker, HALT komutunda HALTED LED'i yanar |
| Yazılım | henüz program yok: değerler anahtar modülünden, komutlar test belleğinden gelir |

Panonun göstergeleri (her register'ın, veriyolunun, PC'nin ve IR'nin değeri) hata aramanın yarısıdır:
aynı adımı uygulamadaki 3D kartta ADIM kipinde yürüt, LED'leri ekrandakilerle karşılaştır.

### Durak 3: bellek ve önbellek

| | |
|---|---|
| Kurulan | bellek panosu (32 KB EEPROM, 128 KB RAM), önbellek panosu, FF00 LED mandalı (8 LED: programların ilk çıkışı) |
| Rehber | [Deney 8](deney-08-bellek.md), [Deney 9](deney-09-onbellek.md) |
| Geçiş testi | LED'ler bankları sayar, sonra `0x5A` ve kayan ışık; önbellek açıkken kayan ışık belirgin hızlanır |
| Yazılım | deneme programları EEPROM'dan çalışır: `npm run cpu16 -- asm cpu16/kit/programlar/bellek-deneme.s -o bellek.hex`, sonra `yaz.py` |

Bu durakta dört pano birlikte çalışır: saat, CPU, bellek ve önbellek (önbellek panosunun bekleme
blokları Deney 8'de, kalanı Deney 9'da kurulur).

### Durak 4: G/Ç, video ve yazılım

| | |
|---|---|
| Kurulan | G/Ç panosu (UART, zamanlayıcı, kesmeler, PS/2), video panosu (VGA 80 × 30 metin); sonra yalnız yazılım: BIOS ve C |
| Rehber | [Deney 10](deney-10-gc.md), [Deney 11](deney-11-video.md), [Deney 12](deney-12-bios.md), [Deney 13](deney-13-c.md) |
| Geçiş testi | terminalde başlık ve yankı (1 MHz'de 28 800 baud); ekranda "Merhaba, CPU16!" ve 16 renk; BIOS'la **kart testi 4/4** (kart simülatörle bayt bayt aynı); sonunda ekranda yılan oyunu |
| Yazılım | BIOS'u yaz: `npm run cpu16 -- bios -o bios.hex`, `yaz.py`. Bundan sonra çip sökülmez: programlar tarayıcıdan gider |

Kart testinin 4/4 geçmesi bu haritanın varış noktasıdır: masadaki bilgisayar ekrandakiyle aynı davranır.

### Durak 5: kendin yap bellek

İsteğe bağlı eğitim kartı ([Deney 14](deney-14-kendin-yap-bellek.md)): 16 bayt RAM, her bayt bir
74HC574. Bilgisayarın çalışması için gerekmez; dört durağın bilgisayarına sonradan takılır.

## Yazılım: tarayıcıdan karta

Programı önce ekranda yazıp çalıştırırsın, sonra aynı HEX'i karta gönderirsin. Ortam uygulamanın
*CPU16 tezgâhı* bölümüdür (Anakart + BIOS kipi):

| Adım | Tezgâhta | Ne olur |
|---|---|---|
| Yaz | *Dosya → Yeni dosya oluştur* (ad boşsa sıradaki ad verilir; `.c` C, `.s` assembly, `.h` başlık) | dosyaların tarayıcıda saklanır; C dosyaların kendi `.h` dosyalarını `#include "ad.h"` ile kullanır |
| Derle | *Derle* (`Ctrl+B`) | hatalar satır satır (tıklayınca satıra gider) ya da boyut ve giriş adresi; makineye dokunmaz |
| Çalıştır | *Derle ve RAM'e yükle* (`Ctrl+Enter`) | simüle bilgisayar gerçek karttaki yoldan yükler: reset, BIOS, `L`, HEX kayıtları, `G` |
| Çıktı al | *HEX indir*, *Liste indir* | `program.hex` (BIOS önyükleyicisinin okuduğu Intel HEX) ve `program.lst` (adres ↔ kaynak satırı) |
| Karta gönder | *Gerçek kart → Karta gönder (Web Serial)* | aynı HEX, USB-UART üzerinden masadaki karta; hız seçimi 1 MHz kart için 28 800 baud |
| Sına | *Gerçek kart → Kart testi (Web Serial)* | dört test programının çıktısı simülatörünkiyle karşılaştırılır |

Bilmen gerekenler:

- **BIOS'tan önce (Durak 3 ve Durak 4'ün başı)** kartta önyükleyici yoktur: program EEPROM'un başından
  çalışır ve çipe programlayıcıyla yazılır. Bu aşamanın programları depoda hazırdır
  (`cpu16/kit/programlar/`); komut satırında `npm run cpu16 -- machine <dosya> --rom --led` ile önce
  simülatörde denenir. Tezgâhın ürettiği HEX BIOS'un üstünde (`0x4000`) çalışan programdır, bu aşamada
  kullanılmaz.
- **Web Serial** Chrome ya da Edge (masaüstü) ister. Olmayan tarayıcıda *HEX indir* ile aldığın dosyayı
  bir seri terminalde monitörün `L` komutundan sonra metin olarak gönderirsin (akış denetimi açık);
  `G` çalıştırır. Protokol: [bios.md](../docs/bios.md#önyükleyici-protokolü-uart-115200-8n1).
- **Kalıcı program**: monitörün `F` komutu aynı HEX'i EEPROM'un ikinci yarısına yazar; `B 1 1` ve
  `G 4000` ile çalışır ([bios.md](../docs/bios.md#monitör-komutları)).
- Komut satırı aynı araçları verir: `npm run cpu16 -- cc program.c -o program.hex`,
  `npm run cpu16 -- machine program.c` (derler, simülatöre yükler, terminalde çalıştırır).
- Dil ve kütüphane: [cc16.md](../docs/cc16.md), [C örnekleri](../docs/c-ornekleri.md),
  [as16.md](../docs/as16.md); BIOS çağrıları [bios.md](../docs/bios.md#atlama-tablosu-programlar-için-bios-çağrıları).

## Takılırsan

- **Simülatörle yan yana.** Gerçek kartı ADIM kipinde yürütürken aynı programı uygulamada adım adım
  çalıştır; register'lar, komut izi ve LED'ler her adımda karşılaştırılır. İlk farklı adım hatanın
  bloğunu söyler. Net adları şemada, 3D görünümde ve tel listesinde aynıdır.
- Belirtiden nedene: [deney seti, Sorun giderme](README.md#sorun-giderme-genel) ve her deneyin kendi
  tablosu. Besleme, saat, boşta giriş, veriyolu çakışması, zamanlama: [uretim.md, Arıza bulma](../docs/uretim.md#6-arıza-bulma).
- Kart testi kalırsa hangi kartın hangi bloğuna bakılacağı: [uretim.md, Kart testi](../docs/uretim.md#kart-testi).
- Hız: ilk hedef 1 MHz (8 MHz osilatör). Nedenini ve 2 MHz'e ne zaman çıkılacağını
  [uretim.md](../docs/uretim.md#1-saat-hızı-şemadan-zamanlama-analizi) anlatır.

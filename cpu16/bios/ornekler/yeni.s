; yeni.s — kendi assembly programın buradan başlar. Ctrl+Enter: derle ve RAM'e yükle.
; Program RAM'e 0x4000'dan yüklenir, monitör onu alt program olarak çağırır; RET ile monitöre döner.
; BIOS rutinleri atlama tablosundan çağrılır (liste: cpu16/docs/bios.md):
;   LI   r3, BIOS_xxx
;   JALR lr, r3, 0
; (r3 bozulur; r1, r2, r4, r5 korunur.) Komutlar: cpu16/docs/as16.md.

BIOS_PUTS = 0x0030

        .org 0x4000
main:   PUSH lr
        LI   r0, mesaj
        LI   r3, BIOS_PUTS
        JALR lr, r3, 0
        POP  lr
        RET

mesaj:  .asciz "Merhaba! Bu benim ilk assembly programim.\n"

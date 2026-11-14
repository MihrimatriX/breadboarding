# The home build map

> The whole route for building CPU16 on your own desk, on one page: where to start, what to buy and
> build at each stop, which test has to pass before you move on, and how the program you wrote reaches
> the board. The details always live in the linked document; this page shows their order and the
> transitions between them. The numbers in the tables are generated from the board definitions and the
> breadboard plan (`npm run cpu16 -- kit`).

```
 ON SCREEN (start today)                  ON THE DESK (stop by stop)
 ─────────────────────────                ──────────────────────────────────────────────────────────────────
 write a program in the workbench,        1. Clock and programmer     Exp. 1–3    clock on an LED; EEPROM written
 build it, run it in the simulator        2. CPU board                Exp. 4–7    CPU fetches, stops at HALT
        │                                 3. Memory and cache         Exp. 8–9    first program runs from EEPROM
        │  same program, same HEX         4. I/O, video and software  Exp. 10–13  BIOS boots; programs load from
        └───────────────────────────────▶    (once the BIOS runs)                 the browser; the snake game
                                          5. DIY memory               Exp. 14     optional teaching board
```

## First, know how big this is

The whole computer means hundreds of chips, thousands of wires and seven panels that fill a large desk;
the exact numbers are in the Total row of the [Stops](#stops) table below. You do not build it in one
go but stop by stop, and every stop leaves you with something that works on its own:

- **Stop 1** takes a few evenings and is a result in itself: a blinking clock and a working EEPROM
  programmer. Decide here whether to go on, after you have measured your own pace.
- **Stop 2** is half of the work: the CPU panel carries about half of all the wires. It has four stages;
  each stage is one experiment and ends with its own test, and weeks may pass between them.
- If you would rather start smaller: the [8-bit calculator](../../hesap8/docs/kurulum-rehberi.en.md) uses
  the same parts and runs without a clock or a program; its first four stages take a few breadboards.

There are two ways to make the boards permanent: breadboard panels (what this page describes) and
PCBs. The experiments are the same for both; the PCB route is in [kurulum.md](../docs/kurulum.en.md).

## Before you sit down at the desk

1. **Build it in the app.** Silikon3D → *CPU16 board 3D* → View: Breadboard → *Build*: pick a panel and
   a stage and walk through the wires one by one. It is a rehearsal of the real work and uses the same
   wire numbers.
2. **Write a program.** Run an example in the *CPU16 workbench*, then write your own with *File →
   Create new file* ([below](#software-from-the-browser-to-the-board)). When the board boots on your
   desk, the program you will load is ready.
3. **Print the guides.** `npm run cpu16 -- breadboard-belge hepsi` generates the numbered hole-to-hole
   wire list, the cut list and the placement drawings for every panel (`cpu16/breadboard/cikti/`;
   [breadboard.md](../docs/breadboard.en.md#build-guides)). Print only the clock panel's guide at first.
4. **Tools and basics.** Power supply, multimeter, logic analyzer and two helper modules:
   [experiment kit, Tools you need](README.en.md#tools-you-need). LED polarity, resistor color code,
   decoupling: [LEDs, resistors and capacitors](led-ve-direnc.en.md).

## The route in numbers

You can shop for each stop separately: the columns of the tables are the stops. The numbers are those
of the breadboard route (the parts and wires of the panels, including the power inputs and the extra
100 µF capacitors).

<!-- otomatik: başla (npm run cpu16 -- kit ile üretilir, elle değiştirme) -->
### Stops

| Stop | Exp. | Chips | Passives | Boards | Wires | Wire length | Time |
|---|---|---|---|---|---|---|---|
| **1. Clock and programmer** | 1–3 | 14 | 33 | 5 | 146 | 9 m | ≈ 4 h |
| **2. CPU board** | 4–7 | 210 | 367 | 75 | 3,914 | 559 m | ≈ 105 h |
| **3. Memory and cache** | 8–9 | 85 | 99 | 24 | 1,388 | 157 m | ≈ 38 h |
| **4. I/O, video and software** | 10–13 | 138 | 165 | 39 | 2,008 | 219 m | ≈ 55 h |
| **5. DIY memory (optional)** | 14 | 22 | 25 | 6 | 412 | 39 m | ≈ 11 h |
| **Total** |  | **469** | **689** | **149** | **7,868** | **983 m** | **≈ 212 h** |

Boards: full-size breadboards (BB830). Passives: passive parts and modules. Wire length: cut length. Time is an estimate for placing and wiring only: 1.5 minutes per wire (measure, cut, strip both ends, bend, insert, tick it off), 2 minutes per chip; testing and debugging are not included.

### Experiment by experiment

| Experiment | Chips | Passives | Boards | Wires | Wire length | Time |
|---|---|---|---|---|---|---|
| [Experiment 1](deney-01-saat.md) | 10 | 28 | 5 | 146 | 9 m | ≈ 4 h |
| [Experiment 2](deney-02-kapilar.md) | 1 | – | – | – | – | – |
| [Experiment 3](deney-03-programlayici.md) | 3 | 5 | – | – | – | – |
| [Experiment 4](deney-04-register.md) | 39 | 142 | 19 | 1,370 | 151 m | ≈ 36 h |
| [Experiment 5](deney-05-alu.md) | 85 | 103 | 28 | 1,084 | 152 m | ≈ 30 h |
| [Experiment 6](deney-06-komut-cekme.md) | 19 | 43 | 11 | 517 | 103 m | ≈ 14 h |
| [Experiment 7](deney-07-mikrokod.md) | 67 | 79 | 17 | 943 | 153 m | ≈ 26 h |
| [Experiment 8](deney-08-bellek.md) | 53 | 67 | 17 | 867 | 104 m | ≈ 23 h |
| [Experiment 9](deney-09-onbellek.md) | 32 | 32 | 7 | 521 | 54 m | ≈ 14 h |
| [Experiment 10](deney-10-gc.md) | 65 | 77 | 18 | 928 | 98 m | ≈ 25 h |
| [Experiment 11](deney-11-video.md) | 73 | 88 | 21 | 1,080 | 121 m | ≈ 29 h |
| [Experiment 12](deney-12-bios.md) | – | – | – | – | – | – |
| [Experiment 13](deney-13-c.md) | – | – | – | – | – | – |
| [Experiment 14](deney-14-kendin-yap-bellek.md) | 22 | 25 | 6 | 412 | 39 m | ≈ 11 h |

### Shopping list

The columns are the stops (S1 = Stop 1 … S5); a number is the quantity added at that stop.

#### Chips

| Part | Description | S1 | S2 | S3 | S4 | S5 | Total |
|---|---|---|---|---|---|---|---|
| 28C256 | 32 KB parallel EEPROM (32K × 8, 5 V, byte/page write; same pinout as the 62256) | 1 | – | 1 | 1 | – | **3** |
| 74HC00 | Quad 2-input NAND | 1 | 8 | 2 | 3 | – | **14** |
| 74HC02 | Quad 2-input NOR | – | 5 | 3 | 3 | – | **11** |
| 74HC04 | Hex inverter (NOT) | 1 | 4 | 6 | 7 | – | **18** |
| 74HC05 | Hex inverter, open-drain outputs | – | – | – | 1 | – | **1** |
| 74HC08 | Quad 2-input AND | 2 | 17 | 8 | 16 | – | **43** |
| 74HC10 | Triple 3-input NAND | – | 7 | – | 2 | – | **9** |
| 74HC11 | Triple 3-input AND | – | 1 | – | – | – | **1** |
| 74HC14 | Hex Schmitt-trigger inverter | 1 | – | – | 1 | – | **2** |
| 74HC20 | Dual 4-input NAND | – | 4 | – | – | – | **4** |
| 74HC21 | Dual 4-input AND | – | 4 | – | – | – | **4** |
| 74HC32 | Quad 2-input OR | 1 | 9 | 5 | 8 | – | **23** |
| 74HC74 | Dual D flip-flop (asynchronous preset and clear) | 2 | 5 | 6 | 12 | – | **25** |
| 74HC86 | Quad 2-input XOR | – | 9 | – | – | – | **9** |
| 74HC138 | 3-to-8 decoder (active-low outputs) | – | 12 | 1 | 8 | 4 | **25** |
| 74HC139 | Dual 2-to-4 decoder | – | – | 2 | – | – | **2** |
| 74HC151 | 8-to-1 multiplexer | – | 46 | – | – | – | **46** |
| 74HC153 | Dual 4-to-1 multiplexer | – | 9 | 3 | – | – | **12** |
| 74HC157 | Quad 2-to-1 multiplexer | 1 | 3 | 3 | 4 | – | **11** |
| 74HC161 | 4-bit synchronous binary counter (asynchronous reset) | – | 5 | 11 | 27 | – | **43** |
| 74HC165 | 8-bit parallel-in / serial-out shift register | – | – | – | 1 | – | **1** |
| 74HC166 | 8-bit parallel-in / serial-out shift register (synchronous load) | – | – | – | 1 | – | **1** |
| 74HC175 | Quad D flip-flop (common clock, asynchronous reset) | 1 | – | – | 5 | – | **6** |
| 74HC245 | 8-bit bidirectional bus transceiver | – | 3 | 2 | – | 2 | **7** |
| 74HC273 | 8-bit D flip-flop register (common asynchronous reset) | – | – | 4 | – | – | **4** |
| 74HC283 | 4-bit binary full adder (carry lookahead) | – | 4 | – | – | – | **4** |
| 74HC393 | Dual 4-bit ripple binary counter (falling edge, asynchronous clear) | – | – | – | 1 | – | **1** |
| 74HC541 | 8-bit tri-state buffer (two active-low OE) | 1 | 25 | 11 | 13 | – | **50** |
| 74HC574 | 8-bit D flip-flop register (tri-state outputs) | – | 28 | 2 | 15 | 16 | **61** |
| 74HC595 | 8-bit serial-in / parallel-out shift register (output latch) | 2 | – | – | 2 | – | **4** |
| 74HC688 | 8-bit equality comparator | – | 2 | 7 | 5 | – | **14** |
| 62256 | 32 KB static RAM (32K × 8) | – | – | 8 | 2 | – | **10** |

#### Passives and modules

| Part | Description | S1 | S2 | S3 | S4 | S5 | Total |
|---|---|---|---|---|---|---|---|
| ARDUINO_NANO | Arduino Nano (ATmega328P, USB serial) | 1 | – | – | – | – | **1** |
| BACKPLANE_2x32 | Backplane connector 2 × 32 (2.54 mm) | 1 | 1 | 2 | 2 | 1 | **7** |
| C_1U | 1 µF capacitor | 2 | – | – | – | – | **2** |
| C_10U | 10 µF electrolytic capacitor | 1 | – | – | – | – | **1** |
| C_100N | 100 nF ceramic capacitor (decoupling) | 13 | 210 | 85 | 138 | 22 | **468** |
| C_100U | 100 µF electrolytic capacitor (board input) | 2 | 10 | 5 | 6 | 1 | **24** |
| CONN_5V | 5 V power input (2-pin header: 1 = +5 V, 2 = GND) | 1 | 10 | 4 | 6 | 1 | **22** |
| CONN_CH340 | CH340 USB-UART module socket (6-pin, FTDI layout) | – | – | – | 1 | – | **1** |
| CONN_PS2 | PS/2 keyboard connector (6-pin mini-DIN, female) | – | – | – | 1 | – | **1** |
| CONN_VGA | VGA connector (DE-15 HD, female) | – | – | – | 1 | – | **1** |
| DISP_BAR_10 | 10-segment LED bar graph (DIP-20, e.g. Kingbright DC-10YWA, Broadcom HDSP-4840) | – | 26 | – | – | – | **26** |
| LED | 3 mm LED | 1 | 41 | – | – | – | **42** |
| OSC_25M175 | 25.175 MHz crystal oscillator module (DIP-14 package, 5 V) | – | – | – | 1 | – | **1** |
| OSC_CAN | Crystal oscillator module (DIP-14 package, 5 V) | 1 | – | – | – | – | **1** |
| POT_100K | 100 kΩ trimmer | 1 | – | – | – | – | **1** |
| R_1K | 1 kΩ resistor | 1 | 39 | – | – | – | **40** |
| R_1K3 | 1.3 kΩ resistor | – | – | – | 3 | – | **3** |
| R_10K | 10 kΩ resistor | 3 | – | – | 3 | – | **6** |
| R_330 | 330 Ω resistor (LED current) | 1 | 2 | – | – | – | **3** |
| R_680 | 680 Ω resistor | – | – | – | 3 | – | **3** |
| RN_1K_ISO_8 | 8 × 1 kΩ isolated resistor network (DIP-16, e.g. 4116R-1-102) | – | 26 | – | – | – | **26** |
| RN_10K_8 | 8 × 10 kΩ resistor network (SIP-9, common pin) | – | 2 | 3 | – | – | **5** |
| SW_PUSH | Push button (6 mm) | 2 | – | – | – | – | **2** |
| SW_SPDT | Slide switch (single pole, 2 positions) | 2 | – | – | – | – | **2** |

#### Wire (cut length per color, meters)

| Color | Signal | S1 | S2 | S3 | S4 | S5 | Total |
|---|---|---|---|---|---|---|---|
| red | VCC rails and pins, inputs tied high; rail jumpers | 1.1 | 14.7 | 6.0 | 10.9 | 1.3 | **34.0** |
| black | GND rails and pins, inputs tied low; rail jumpers | 1.4 | 24.8 | 9.0 | 12.7 | 1.2 | **49.0** |
| yellow | address lines, bank registers | – | 7.0 | 55.2 | 15.7 | 1.7 | **79.6** |
| blue | data lines: buses, registers, ALU, memory | – | 239.5 | 43.1 | 75.5 | 26.7 | **384.9** |
| orange | chip selects, output and write enables | 0.4 | 22.8 | 17.1 | 18.7 | 8.1 | **67.1** |
| green | microcode word, flags and other logic | 2.8 | 225.8 | 18.8 | 64.7 | – | **312.2** |
| white | clocks | 1.9 | 14.4 | 5.2 | 11.4 | – | **32.9** |
| purple | reset and interrupt lines | 0.6 | 9.8 | 2.7 | 6.7 | – | **19.8** |
| brown | LEDs, buttons, RC networks, connectors | 0.4 | – | – | 2.8 | – | **3.3** |

Between the panels: a 64-conductor flat ribbon cable of about 3,300 mm with 7 2 × 32 IDC sockets (one per panel; `BACKPLANE_2x32` in the table is the adapter on the panel).
<!-- otomatik: bitti -->

Reading the tables:

- **Time** is an assumption, not a measurement. The wires of the small circuits outside the
  panels (programmer, LED latch, helper modules) are not counted, and neither are breaks. Measure your
  own pace while you build the clock panel and scale the column: if that panel took twice the time in
  the table, double the other times too.
- **Wire length** is the cut length (the hole-to-hole path plus 8 mm at each end). Buy 10–15% extra for
  waste; 22 AWG (0.64 mm) solid-core wire.
- **28C256**: the chip at Stop 1 is the one in the programmer's socket. The character ROM you write
  there goes onto the video board at Stop 4; the computer needs two chips (BIOS and character ROM), the
  third is a spare.
- **BACKPLANE_2x32** is not an off-the-shelf part: it is the ribbon cable adapter, made from two
  headers on perfboard ([breadboard.md](../docs/breadboard.en.md#backplane-ribbon-cable)).
- Not in the lists: the base plates of the breadboards, power distribution and cables, the ZIF-28
  socket, the parts of the helper modules, a PS/2 keyboard, a VGA monitor, the CH340 USB-UART module.
  They are in the [Tools you need](README.en.md#tools-you-need) table and in the bill of materials of each
  panel guide.

## Stop by stop

The order is the same at every stop: buy the parts → build the base of the panel and measure the power
rails → place the parts stage by stage → pass the stage's test → next stage. Never build on a stage
that has not passed its test: that way the fault is always in the wire you placed last.

### Stop 1: clock and programmer

| | |
|---|---|
| Built | the clock and reset panel; a gate experiment with a single 74HC00; the EEPROM programmer (Arduino Nano, 2 × 74HC595, ZIF socket) |
| Guides | [Experiment 1](deney-01-saat.md), [Experiment 2](deney-02-kapilar.md), [Experiment 3](deney-03-programlayici.md) |
| Gate test | the CLK LED blinks in SLOW mode, one cycle per press in STEP mode; the programmer reads back and verifies the image it wrote (`yaz.py … --dogrula`) |
| Software | generate and write the character ROM: `npm run cpu16 -- charrom -o charrom.hex` |

You make your first ribbon cable adapter and your first power input here; the other six panels need
the same.

### Stop 2: the CPU board

| | |
|---|---|
| Built | the CPU panel in four stages: register file, ALU and flags, program counter and instruction fetch, control unit |
| Guides | [Experiment 4](deney-04-register.md), [Experiment 5](deney-05-alu.md), [Experiment 6](deney-06-komut-cekme.md), [Experiment 7](deney-07-mikrokod.md) |
| Gate test | each stage gives the table in its guide (set values with the switches, read them from the LEDs and bar graphs); at the end of Experiment 7 the CPU fetches instructions and the HALTED LED lights on HALT |
| Software | no program yet: values come from the switch module, instructions from the test memory |

The panel's indicators (the value of every register, the bus, the PC and the IR) are half of the
debugging: run the same step in the app's 3D board in STEP mode and compare the LEDs with the screen.

### Stop 3: memory and cache

| | |
|---|---|
| Built | the memory panel (32 KB EEPROM, 128 KB RAM), the cache panel, the FF00 LED latch (8 LEDs: the programs' first output) |
| Guides | [Experiment 8](deney-08-bellek.md), [Experiment 9](deney-09-onbellek.md) |
| Gate test | the LEDs count the banks, then show `0x5A` and a running light; with the cache on, the running light is clearly faster |
| Software | the test programs run from EEPROM: `npm run cpu16 -- asm cpu16/kit/programlar/bellek-deneme.s -o bellek.hex`, then `yaz.py` |

Four panels work together at this stop: clock, CPU, memory and cache (the wait-state blocks of the
cache panel are built in Experiment 8, the rest in Experiment 9).

### Stop 4: I/O, video and software

| | |
|---|---|
| Built | the I/O panel (UART, timer, interrupts, PS/2), the video panel (VGA 80 × 30 text); after that only software: BIOS and C |
| Guides | [Experiment 10](deney-10-gc.md), [Experiment 11](deney-11-video.md), [Experiment 12](deney-12-bios.md), [Experiment 13](deney-13-c.md) |
| Gate test | a banner and an echo in the terminal (28,800 baud at 1 MHz); "Merhaba, CPU16!" and 16 colors on screen; with the BIOS, the **board test passes 4/4** (the board matches the simulator byte for byte); finally the snake game on screen |
| Software | write the BIOS: `npm run cpu16 -- bios -o bios.hex`, `yaz.py`. From here on no chip is pulled: programs arrive from the browser |

A 4/4 board test is where this map ends: the computer on your desk behaves like the one on your screen.

### Stop 5: DIY memory

An optional teaching board ([Experiment 14](deney-14-kendin-yap-bellek.md)): 16 bytes of RAM, each
byte one 74HC574. The computer does not need it; it plugs into the four-stop computer later.

## Software: from the browser to the board

You write and run the program on screen first, then send the same HEX to the board. The environment is
the app's *CPU16 workbench* section (Motherboard + BIOS mode):

| Step | In the workbench | What happens |
|---|---|---|
| Write | *File → Create new file* (an empty name gets the next free one; `.c` is C, `.s` assembly, `.h` a header) | your files are stored in the browser; your C files use your own `.h` files with `#include "name.h"` |
| Build | *Build* (`Ctrl+B`) | errors line by line (click one to jump to the line), or the size and entry address; the machine is not touched |
| Run | *Compile and load into RAM* (`Ctrl+Enter`) | the simulated computer loads it the way the real board does: reset, BIOS, `L`, HEX records, `G` |
| Get the output | *Download HEX*, *Download listing* | `program.hex` (the Intel HEX the BIOS loader reads) and `program.lst` (address ↔ source line) |
| Send to the board | *Real board → Send to board (Web Serial)* | the same HEX, over USB-UART, to the board on your desk; pick 28,800 baud for a 1 MHz board |
| Test | *Real board → Board test (Web Serial)* | the output of four test programs is compared with the simulator's |

Good to know:

- **Before the BIOS (Stop 3 and the start of Stop 4)** the board has no loader: a program runs from the
  start of the EEPROM and is written to the chip with the programmer. The programs for this phase are
  in the repository (`cpu16/kit/programlar/`); try them in the simulator first with
  `npm run cpu16 -- machine <file> --rom --led`. The HEX the workbench produces is a program that runs
  on top of the BIOS (at `0x4000`), so it is not used in this phase.
- **Web Serial** needs desktop Chrome or Edge. In other browsers, take the file from *Download HEX* and
  send it as text from a serial terminal after the monitor's `L` command (flow control on); `G` runs it.
  The protocol: [bios.md](../docs/bios.en.md#bootloader-protocol-uart-115200-8n1).
- **A permanent program**: the monitor's `F` command writes the same HEX to the second half of the
  EEPROM; `B 1 1` and `G 4000` run it ([bios.md](../docs/bios.en.md#monitor-commands)).
- The command line gives you the same tools: `npm run cpu16 -- cc program.c -o program.hex`,
  `npm run cpu16 -- machine program.c` (compiles, loads into the simulator, runs in the terminal).
- Language and library: [cc16.md](../docs/cc16.en.md), [C examples](../docs/c-ornekleri.en.md),
  [as16.md](../docs/as16.en.md); BIOS calls in [bios.md](../docs/bios.en.md#jump-table-bios-calls-for-programs).

## If you get stuck

- **Side by side with the simulator.** While you step the real board in STEP mode, step the same
  program in the app; registers, the instruction trace and the LEDs can be compared at every step. The
  first step that differs tells you which block is at fault. Net names are the same in the schematic,
  the 3D view and the wire list.
- From symptom to cause: [experiment kit, Troubleshooting](README.en.md#troubleshooting-general) and the
  table in each experiment. Power, clock, floating inputs, bus contention, timing:
  [uretim.md, Troubleshooting](../docs/uretim.en.md#6-troubleshooting).
- If the board test fails, which block of which board to look at: [uretim.md, Board test](../docs/uretim.en.md#board-test).
- Speed: the first target is 1 MHz (an 8 MHz oscillator). [uretim.md](../docs/uretim.en.md#1-clock-speed-timing-analysis-from-the-schematic)
  explains why, and when to go to 2 MHz.

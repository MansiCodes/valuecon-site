import type { CatalogueProduct } from "./pages";

const IMG = (slug: string) => `/assets/products/notofire-2026/${slug}.webp`;

/**
 * All 36 products from "Compressed_Notofire Final Catalogue 2026 (24 Pages).pdf".
 */
export const notofire2026Products: CatalogueProduct[] = [
  // ── Panels ───────────────────────────────────────────────────────────────
  {
    id: "nf5109-fire-alarm-panel",
    slug: "nf5109-fire-alarm-panel",
    title: "Intelligent Addressable Fire Alarm Control Panel — NF5109 (Up to 4 Loops)",
    category: "Panels",
    description:
      "Intuitive 7-inch color LCD display (800×480) with 1–4 loops, 48 zones, up to 1020 detectors & devices (255 per loop), expandable up to 128 loops. LPCB & EN54 approved, fire-proof metal body, built-in printer, Class A/B wiring, 2 km loop length.",
    image: IMG("nf5109-fire-alarm-panel"),
    price: 0,
    features: [
      "Mains: 230 VAC (2A), +10% ~ -15%",
      "Battery: 12 VDC 12AH sealed lead acid × 2",
      "Capacity: 255–1020 addressable points; 1–4 Loops; up to 48 zones",
      "Networking: Copper up to 1.2 km / OFC cable up to 80 km (RS485, CAN, USB)",
      "Operating env: -5°C ~ +50°C, <95% RH; Dimensions: 420 × 140 × 560 mm",
    ],
  },
  {
    id: "nf5000-fire-alarm-panel",
    slug: "nf5000-fire-alarm-panel",
    title: "Intelligent Addressable Fire Alarm Control Panel — NF5000 (Up to 16 Loops)",
    category: "Panels",
    description:
      "7-inch color LCD display (800×400) with 1–16 loop expandability (255 devices per loop, up to 4080 devices). Built-in battery backup (12 VDC 24AH × 4), on-board programming, built-in printer, networkable up to 32 panels.",
    image: IMG("nf5000-fire-alarm-panel"),
    price: 0,
    features: [
      "Mains: 230 VAC (5A), +10% ~ -15%; Charging current: 2A",
      "Capacity: 255–4080 addressable points; 1–16 Loops",
      "Recommended wiring: Fire Survival Cable 2C × 1.5 sq.mm",
      "Communication: RS485 / CAN / USB",
      "Operating env: -10°C ~ +50°C, <95% RH; Dimensions: 600 × 480 × 1800 mm",
    ],
  },
  {
    id: "nf1-fire-alarm-panel",
    slug: "nf1-fire-alarm-panel",
    title: "Intelligent Addressable Fire Alarm Control Panel — NF1",
    category: "Panels",
    description:
      "Addressable solution at the price of a conventional system. Intuitive 3-inch LCD graphical display, 1 loop & 6 zones expandable panel supporting 255 detectors & devices, 1000 event logs, built-in battery backup, Class A/B wiring, networkable up to 32 panels.",
    image: IMG("nf1-fire-alarm-panel"),
    price: 0,
    features: [
      "Operating voltage: 230 VAC (-10% ~ +10%), 50Hz",
      "Loop voltage/current: 18–26 VDC / 150 mA; Loop length: 1000 m",
      "One on-board NAC circuit; 1000 event logs",
      "Communication: RS485 / CAN / USB",
      "Working env: -10°C ~ +55°C, <95% RH; Dimensions: 80 × 40.4 × 86 mm",
    ],
  },
  {
    id: "nf5862-repeater-panel",
    slug: "nf5862-repeater-panel",
    title: "Repeater Panel — NF5862",
    category: "Panels",
    description:
      "Active repeater panel for controlling & monitoring via CAN network from the main fire panel. Built-in buzzer, fire NAC & fault output relay, expandable up to 32 repeater panels.",
    image: IMG("nf5862-repeater-panel"),
    price: 0,
    features: [
      "Voltage rating: 24 VDC; Communication: CAN",
      "Display: 4.3-inch color LCD screen",
      "Control functions: Acknowledge, Reset, Silence",
      "IP Rating: IP33 / ABS enclosure / Porcelain White",
      "Operating env: -10°C ~ +55°C; Dimensions: 250 × 155 × 52 mm",
    ],
  },

  // ── Detectors ────────────────────────────────────────────────────────────
  {
    id: "nf5161-smoke-detector",
    slug: "nf5161-smoke-detector",
    title: "Addressable Smoke Detector — NF5161",
    category: "Detectors",
    description:
      "2-wire non-polarized addressable smoke detector using infrared scattering technology with simple electronic addressing, 3 programmable sensitivity levels, drift compensation, and fault detection.",
    image: IMG("nf5161-smoke-detector"),
    price: 0,
    features: [
      "Operating voltage: Loop 24 VDC (18.5–26V)",
      "Current: Standby <0.3 mA; Alarm <0.8 mA",
      "IP Rating: IP44 / ABS enclosure / Milky white",
      "Indicator: Red, flashes when polling, illuminates in alarm",
      "Operating env: -10°C ~ +55°C; Dimensions: 100 × 51 mm (with base)",
    ],
  },
  {
    id: "nf5162-heat-detector",
    slug: "nf5162-heat-detector",
    title: "Addressable Heat Detector — NF5162",
    category: "Detectors",
    description:
      "2-wire non-polarized rate-of-rise & fixed-temperature addressable heat detector with fast-response thermal sensitive element and simple electronic addressing.",
    image: IMG("nf5162-heat-detector"),
    price: 0,
    features: [
      "Operating voltage: Loop 24 VDC (18.5–26V)",
      "Current: Standby <0.3 mA; Alarm <0.8 mA",
      "IP Rating: IP44 / ABS enclosure / Milky white",
      "Indicator: Red, flashes when polling, illuminates in alarm",
      "Operating env: -10°C ~ +55°C; Dimensions: 100 × 50 mm (with base)",
    ],
  },
  {
    id: "nf5163-combined-detector",
    slug: "nf5163-combined-detector",
    title: "Addressable Combined Heat & Smoke Detector — NF5163",
    category: "Detectors",
    description:
      "2-wire non-polarized combined heat & smoke multi-sensor with temperature/humidity drift compensation, dust accumulation indication, self-diagnostic function, and 3 programmable sensitivity levels.",
    image: IMG("nf5163-combined-detector"),
    price: 0,
    features: [
      "Operating voltage: Loop 24 VDC (16–28V)",
      "Current: Standby <0.3 mA; Alarm <0.8 mA",
      "IP Rating: IP44 / ABS enclosure / Milky white",
      "Indicator: Red, flashes when polling, illuminates in alarm",
      "Operating env: -10°C ~ +55°C; Dimensions: 100 × 50 mm (with base)",
    ],
  },
  {
    id: "tx7130-conventional-beam-detector",
    slug: "tx7130-conventional-beam-detector",
    title: "TX7130 Conventional Reflective Beam Detector",
    category: "Detectors",
    description:
      "Built-in microprocessor with laser and digital guide for large open areas (warehouses, malls). Four adjustable ranges covering 8 to 100 meters, 3 user-programmable sensitivity levels (2.6dB, 3.8dB, 5.8dB), Fire/Fault relay output.",
    image: IMG("tx7130-conventional-beam-detector"),
    price: 0,
    features: [
      "Operating voltage: 20–28 VDC; Standby 23 mA / Commission 56 mA / Alarm 33 mA",
      "Range: 8–100 m; Beam path angle: ±0.5° directional",
      "LED guide: Red (Fire), Yellow (Fault), Green (Alignment); Reset <2s",
      "IP Rating: IP30; Weight: 440 g",
      "Operating temp: -10°C ~ +55°C; Dimensions: 191 × 127 × 92 mm",
    ],
  },
  {
    id: "tx3703-intelligent-beam-detector",
    slug: "tx3703-intelligent-beam-detector",
    title: "TX3703 Intelligent Reflective Beam Detector",
    category: "Detectors",
    description:
      "Intelligent reflective beam fire alarm detector with advanced microprocessor and laser-assisted digital control with automatic guidance for large open areas requiring precise location (8 to 100 m).",
    image: IMG("tx3703-intelligent-beam-detector"),
    price: 0,
    features: [
      "Operating voltage: 20–28 VDC; Standby 23 mA / Commission 56 mA / Alarm 33 mA",
      "Range: 8–100 m; 3 programmable sensitivity levels; Relay output",
      "LED guide: Red (Fire), Yellow (Fault), Green (Alignment); Reset <2s",
      "IP Rating: IP30; Weight: 440 g",
      "Operating temp: -10°C ~ +55°C; Dimensions: 191 × 127 × 92 mm",
    ],
  },
  {
    id: "nf111-independent-smoke-detector",
    slug: "nf111-independent-smoke-detector",
    title: "Independent Photoelectric Smoke Detector — NF111",
    category: "Detectors",
    description:
      "Standalone battery-powered photoelectric smoke detector with 10-year device life and red LED status indicator flashing every 45 seconds when polling.",
    image: IMG("nf111-independent-smoke-detector"),
    price: 0,
    features: [
      "Power supply: 6F22 9 VDC battery",
      "Current: Standby <10 µA; Alarm 30 mA",
      "Device life: 10 years",
      "Operating env: -10°C ~ +50°C, <95% RH",
      "Dimensions: 88 × 38 mm",
    ],
  },

  // ── Devices ──────────────────────────────────────────────────────────────
  {
    id: "nf5266-sounder-strobe",
    slug: "nf5266-sounder-strobe",
    title: "Addressable Sounder Strobe — NF5266",
    category: "Devices",
    description:
      "2-wire non-polarized addressable sounder strobe with 24 VDC external power, multilevel filter to suppress interference, single tone, and simple electronic addressing.",
    image: IMG("nf5266-sounder-strobe"),
    price: 0,
    features: [
      "Operating voltage: Loop 24 VDC (18.5–26V); Power 24 VDC (19–26V)",
      "Current: Loop <1.5 mA; Power <30 mA",
      "Sound level: 80–115 dB (A weighted); Flashing: 110 CD (Red)",
      "IP Rating: IP30 / ABS enclosure / Red",
      "Operating env: -10°C ~ +55°C; Dimensions: 115 × 55.3 × 140 mm",
    ],
  },
  {
    id: "nf5270-sounder-strobe",
    slug: "nf5270-sounder-strobe",
    title: "Addressable Sounder Strobe — NF5270 (Loop Powered)",
    category: "Devices",
    description:
      "Loop-powered 2-wire non-polarized addressable sounder strobe with built-in microprocessor, fuzzy logic processing, self-diagnostic function, single tone, and electronic addressing.",
    image: IMG("nf5270-sounder-strobe"),
    price: 0,
    features: [
      "Operating voltage: Loop 24 VDC (16–28V)",
      "Current: Standby <0.4 mA; Action <5 mA",
      "Sound level: 75–115 dB (A weighted); Flashing: 110 CD (Red)",
      "IP Rating: IP30 / ABS enclosure / Red",
      "Operating env: -10°C ~ +50°C; Dimensions: 115 × 55.3 × 140 mm",
    ],
  },
  {
    id: "nf5264-manual-call-point",
    slug: "nf5264-manual-call-point",
    title: "Addressable Manual Call Point — NF5264",
    category: "Devices",
    description:
      "Single-action addressable manual call point with simple plug-in structure, press-to-alarm and special-key reset, and simple electronic addressing.",
    image: IMG("nf5264-manual-call-point"),
    price: 0,
    features: [
      "Operating voltage: Loop 24 VDC (16–28V)",
      "Current: Standby <0.2 mA; Alarm <0.8 mA",
      "IP Rating: IP30 / ABS enclosure / Red & white; Mounting hole: 60 mm",
      "Indicator: Red, flashes when polling, illuminates in alarm",
      "Operating env: -10°C ~ +55°C; Dimensions: 95 × 44 × 95 mm (with base)",
    ],
  },
  {
    id: "nf5273-response-indicator",
    slug: "nf5273-response-indicator",
    title: "Addressable Response Indicator — NF5273",
    category: "Devices",
    description:
      "Surface-mounted addressable response indicator with bright dual LED visual alert. Compatible with smoke, heat & multi-detectors; connects directly with detector base.",
    image: IMG("nf5273-response-indicator"),
    price: 0,
    features: [
      "Operating voltage: Loop 24 VDC (16–28V)",
      "Current: Monitoring <0.21 mA; Active <0.53 mA",
      "Indicator: Normal blinking green; Active steady red",
      "ABS enclosure / White; Mounting hole: 60 mm",
      "Operating env: -10°C ~ +50°C; Dimensions: 86 × 86 × 47 mm",
    ],
  },
  {
    id: "nf517s-sounder-base",
    slug: "nf517s-sounder-base",
    title: "Sounder Base — NF517S",
    category: "Devices",
    description:
      "Loop-powered sounder base combining detector base and high-decibel audible sounder in one unit to reduce wiring and installation time. Compatible with smoke, heat & multi-detectors.",
    image: IMG("nf517s-sounder-base"),
    price: 0,
    features: [
      "Operating voltage: Loop 24 VDC (16–28V)",
      "Current: Loop <1.8 mA; Active <5.5 mA",
      "Sound output: 65–115 dB",
      "ABS enclosure / White; Mounting hole: 60 mm",
      "Operating env: -10°C ~ +50°C; Dimensions: 110 × 29 mm",
    ],
  },

  // ── Modules ──────────────────────────────────────────────────────────────
  {
    id: "nf5261-monitor-module",
    slug: "nf5261-monitor-module",
    title: "Addressable Monitor Module — NF5261",
    category: "Modules",
    description:
      "2-wire non-polarized addressable monitor module with plug-in structure, line detecting function for input, normal-open passive contact monitoring, and electronic addressing.",
    image: IMG("nf5261-monitor-module"),
    price: 0,
    features: [
      "Operating voltage: Loop 24 VDC (16–28V)",
      "Current: Standby <0.2 mA; Action <0.8 mA",
      "IP Rating: IP30 / ABS enclosure / Porcelain White; Mounting hole: 60 mm",
      "Indicator: Red, flashes when polling, illuminates in alarm",
      "Operating env: -10°C ~ +55°C; Dimensions: 86 × 38 × 86 mm (with base)",
    ],
  },
  {
    id: "nf5260-loop-isolator",
    slug: "nf5260-loop-isolator",
    title: "Addressable Loop Isolator — NF5260",
    category: "Modules",
    description:
      "Detects and isolates short-circuit faults in the loop to prevent them from affecting the rest of the fire alarm system. Simple electronic addressing, no need to transfer input/output connections.",
    image: IMG("nf5260-loop-isolator"),
    price: 0,
    features: [
      "Operating voltage: Loop 24 VDC (18.5V)",
      "Current: Standby <5.5 mA; Action <25 mA",
      "IP Rating: IP30 / ABS enclosure / Porcelain White; Mounting hole: 60 mm",
      "Indicator: Red, flashes when polling, illuminates in alarm",
      "Operating env: -10°C ~ +55°C; Dimensions: 86 × 38 × 86 mm (with base)",
    ],
  },
  {
    id: "nf5263-io-control-module",
    slug: "nf5263-io-control-module",
    title: "Addressable Input/Output (I/O) Control Module — NF5263",
    category: "Modules",
    description:
      "Addressable I/O control module with active & passive output, line detecting function for input and output, polarized peripheral connection, and electronic addressing.",
    image: IMG("nf5263-io-control-module"),
    price: 0,
    features: [
      "Operating voltage: Loop 24 VDC (18.5–26V); Power 24 VDC (19–28V)",
      "Current: Loop <0.2 mA; Power <2 mA (Active <22 mA)",
      "IP Rating: IP30 / ABS enclosure / Porcelain white; Mounting hole: 60 mm",
      "Indicator: Red, flashes when polling, illuminates in alarm",
      "Operating env: 0°C ~ +49°C; Dimensions: 95 × 44 × 95 mm (with base)",
    ],
  },
  {
    id: "nf5269-dual-input-module",
    slug: "nf5269-dual-input-module",
    title: "Addressable Dual Input Module — NF5269",
    category: "Modules",
    description:
      "2-wire non-polarized addressable dual input module capable of monitoring two separate devices with plug-in structure and simple electronic addressing.",
    image: IMG("nf5269-dual-input-module"),
    price: 0,
    features: [
      "Operating voltage: Loop 24 VDC (16–28V)",
      "Current: Standby <0.25 mA; Single input <1.3 mA; Dual input <2.4 mA",
      "IP Rating: IP30 / ABS enclosure / Porcelain white; Mounting hole: 60 mm",
      "Indicator: Red, flashes when polling, illuminates in alarm",
      "Operating env: -10°C ~ +50°C; Dimensions: 86 × 38 × 86 mm (with base)",
    ],
  },
  {
    id: "nf5272-zone-module",
    slug: "nf5272-zone-module",
    title: "Addressable Zone Module — NF5272",
    category: "Modules",
    description:
      "2-wire non-polarized addressable zone module that connects up to 30 conventional detectors to an addressable fire alarm loop with simple electronic addressing.",
    image: IMG("nf5272-zone-module"),
    price: 0,
    features: [
      "Operating voltage: Loop 24 VDC (18.5–26V); Power 24 VDC (19–28V)",
      "Current: Loop <0.3 mA; Power <3 mA (Active <25 mA)",
      "Connects up to 30 conventional detectors",
      "IP Rating: IP30 / ABS enclosure / Porcelain white; Mounting hole: 60 mm",
      "Operating env: -10°C ~ +50°C; Dimensions: 86 × 38 × 86 mm (with base)",
    ],
  },
  {
    id: "nf5265-loop-powered-io-module",
    slug: "nf5265-loop-powered-io-module",
    title: "Loop Powered Input/Output (I/O) Control Module — NF5265",
    category: "Modules",
    description:
      "2-wire non-polarized loop-powered I/O control module with low power consumption, passive output, no external power needed, and simple electronic addressing.",
    image: IMG("nf5265-loop-powered-io-module"),
    price: 0,
    features: [
      "Operating voltage: Loop 24 VDC (16–28V); no external power required",
      "Current: Loop <0.25 mA; Active <0.5 mA; Output capacity: 220 VAC / 1A",
      "IP Rating: IP30 / ABS enclosure / Porcelain white; Mounting hole: 60 mm",
      "Indicator: Red, flashes when polling, illuminates in alarm",
      "Operating env: -10°C ~ +55°C; Dimensions: 86 × 38 × 86 mm (with base)",
    ],
  },

  // ── Networking ───────────────────────────────────────────────────────────
  {
    id: "gsm-smart-fire-alert",
    slug: "gsm-smart-fire-alert",
    title: "GSM Module — Smart Fire Alert System",
    category: "Networking",
    description:
      "Patent-pending Smart Fire Alert GSM module with 6 programmable I/O terminals, CID-to-SMS alerts to 8 different SIM cards, real-time notification, and 2G/3G/4G/5G support.",
    image: IMG("gsm-smart-fire-alert"),
    price: 0,
    features: [
      "Operating voltage: 24 VDC (16–28V); Current: <2A",
      "Frequency range: 900–1800 MHz; Antenna connector: UFL",
      "6 programmable I/O terminals; alerts up to 8 SIM cards",
      "Case material: ABS body (White)",
      "Operating env: -10°C ~ +75°C; Dimensions: 101 × 186 × 41 mm",
    ],
  },
  {
    id: "nf6020-loop-extender",
    slug: "nf6020-loop-extender",
    title: "Loop Extender — NF6020",
    category: "Networking",
    description:
      "Extends detector bus communication distance up to 1000 m with non-polarized wiring for both bus and 24 VDC power lines, built-in isolated power supply, output short-circuit detection, and dual status/fault LEDs.",
    image: IMG("nf6020-loop-extender"),
    price: 0,
    features: [
      "Operating voltage: 230 VAC; Monitoring current: ≤0.3 mA",
      "Output current capacity: 400 mA; Bus extension: up to 1000 meters",
      "Built-in isolated power supply for anti-interference protection",
      "Weight: approx. 147 g; Temp: 0°C to +55°C, ≤95% RH",
      "Dimensions: 195 × 109 × 78 mm",
    ],
  },
  {
    id: "nf-optilink-canbus-fiber",
    slug: "nf-optilink-canbus-fiber",
    title: "NF-OPTILINK CANBus to Fiber Converter",
    category: "Networking",
    description:
      "CAN-to-Fiber converter for long-distance fire alarm panel networking up to 80 km with separate TX/RX LEDs, bus-type communication support, and flexible wiring.",
    image: IMG("nf-optilink-canbus-fiber"),
    price: 0,
    features: [
      "Operating voltage: 24 VDC (9–30V); Current consumption: <150 mA",
      "Max communication range: 80 km via OFC cable",
      "IP Rating: IP30; Separate TX / RX LED indicators",
      "Operating temp: -20°C ~ +70°C, <95% RH",
      "Dimensions: 147 × 112 × 36 mm",
    ],
  },
  {
    id: "tcp-ip-module",
    slug: "tcp-ip-module",
    title: "TCP/IP Module (LAN / Wi-Fi)",
    category: "Networking",
    description:
      "Interconnects multiple fire alarm panels over LAN/Wi-Fi with low power consumption. Supports real-time updates, remote access to fire alarm status, events, logs & diagnostics via centralized monitoring center or mobile app.",
    image: IMG("tcp-ip-module"),
    price: 0,
    features: [
      "Interconnection of multiple fire panels over LAN / Wi-Fi",
      "Remote monitoring & controlling via central station or mobile app",
      "Real-time status, event logs, and diagnostics",
      "Low power consumption; minimizes additional wiring",
    ],
  },

  // ── Audio & Telephone ────────────────────────────────────────────────────
  {
    id: "nf2180-pa-system",
    slug: "nf2180-pa-system",
    title: "Public Announcement System — NF2180",
    category: "Audio & Telephone",
    description:
      "One-way emergency public announcement system with 2-inch color display, 30 direct selectable zones, built-in microphone & speaker, MP3 playback, and power amplifier variants (150W / 300W / 500W).",
    image: IMG("nf2180-pa-system"),
    price: 0,
    features: [
      "Operating voltage: NF2180 24 VDC; NF2130 220 VAC",
      "Power rated: 150W / 300W / 500W; 30 direct selectable zones",
      "Communication: RS485 / CAN / USB; Output: 120V constant pressure",
      "Voice frequency: 300–3400 Hz; Input impedance: 600Ω; Level: 755 mV",
      "Stainless steel cabinet; Dimensions: 442 × 219 × 133 mm",
    ],
  },
  {
    id: "nf5039-fire-telephone-panel",
    slug: "nf5039-fire-telephone-panel",
    title: "Fire Telephone Panel — NF5039",
    category: "Audio & Telephone",
    description:
      "Fully addressable two-way fire telephone panel with 2-inch color display, large flash memory storing up to 9 hours / 500–999 call recordings, supporting up to 198 jack/wall-mount handsets.",
    image: IMG("nf5039-fire-telephone-panel"),
    price: 0,
    features: [
      "Operating voltage: 24 VDC; Current: 0.5A",
      "Loop length: <1500 m; Loop resistance: 70Ω; Class B wiring",
      "Connects up to 198 jack/wall-mount handsets",
      "Storage: up to 999 call recordings; Extension monitoring <1 mA / call <20 mA",
      "Stainless steel cabinet",
    ],
  },

  // ── Aspirating Systems ───────────────────────────────────────────────────
  {
    id: "fa100-aspirating-smoke-detector",
    slug: "fa100-aspirating-smoke-detector",
    title: "FA100 Aspirating Smoke Detector",
    category: "Aspirating Systems",
    description:
      "Dual-channel aspirating smoke detector using dual-light technology (infrared + blue) to identify particle size for fast fire response and high false-alarm rejection. Configurable Class A, B, or C per EN54-20; connects to addressable or conventional panels.",
    image: IMG("fa100-aspirating-smoke-detector"),
    price: 0,
    features: [
      "Pipes: 2 aspiration pipes (max 160 m overall, up to 51 sampling holes/pipe) + 1 exhaust pipe",
      "Power supply: 24V (20–30V external); Max current draw: 400 mA @ 24V",
      "Display: Graphic LCD 192 × 64 backlit; Fan speed: 1500–4750 RPM",
      "Outputs: 6 relays (2A @ 30V) + 4 I/O terminals (15 mA @ 30V)",
      "Weight: 1.95 kg; Temp: -10°C ~ +55°C; Dimensions: 190 × 395 × 117 mm",
    ],
  },

  // ── Safety Systems (Linear Heat Detection) ───────────────────────────────
  {
    id: "nf1000-linear-heat-sensing-cable",
    slug: "nf1000-linear-heat-sensing-cable",
    title: "Digital Linear Heat Sensing Cable (NF1000 / NF1000EP)",
    category: "Safety Systems",
    description:
      "Industrial-grade digital linear heat sensing cable that detects heat at any point along its length. Works with or without 24 VDC supply, compatible with any fire alarm system, available in 68°C, 88°C, 105°C, and 138°C alarm temperatures.",
    image: IMG("nf1000-linear-heat-sensing-cable"),
    price: 0,
    features: [
      "Alarm temperatures: 68°C, 88°C, 105°C, 138°C (no temp compensation required)",
      "Core conductor diameter: 0.92 mm; Tensile strength: <200 N",
      "Response time: 10–20 s max; Min ambient: -40°C",
      "Compatible with any fire alarm system; fast response",
    ],
  },
  {
    id: "nf1000-linear-heat-detection-module",
    slug: "nf1000-linear-heat-detection-module",
    title: "Digital Linear Heat Detection Modules (NF1000-I / NF1000-P)",
    category: "Safety Systems",
    description:
      "Main adapter unit (NF1000-I) and end-of-line unit (NF1000-P) for Class B digital linear heat sensing cables, housed in IP66 aluminum alloy enclosures supporting up to 500 m fire detection distance.",
    image: IMG("nf1000-linear-heat-detection-module"),
    price: 0,
    features: [
      "Fire detection distance: up to 500 meters (Class B)",
      "Operating voltage: 24 VDC (16–28 VDC)",
      "Current: Standby <20 mA; Fire <35 mA; Fault <25 mA",
      "IP Rating: IP66; Shell material: Aluminum alloy",
      "Temp range: -45°C ~ +60°C, 95% RH; Dimensions: 127 × 85 × 52 mm",
    ],
  },
  {
    id: "nf1000-l-alarm-point-distance-locator",
    slug: "nf1000-l-alarm-point-distance-locator",
    title: "NF1000-L Alarm Point Distance Locator for LHS Cables",
    category: "Safety Systems",
    description:
      "Continuously monitors linear heat cable for fire alarm and open-circuit faults, displaying exact fire alarm distance on its LCD screen with high electromagnetic interference resistance.",
    image: IMG("nf1000-l-alarm-point-distance-locator"),
    price: 0,
    features: [
      "Operating voltage: 24 VDC (16–28 VDC); Standby <60 mA; Alarm <80 mA",
      "Detection length: up to 500 m; Position accuracy: 10 m or ≤5% of length",
      "Indicators: Green (normal), Red (fire alarm), Yellow (fault)",
      "IP Rating: IP66; Approval: CE; Plastic shell with LCD",
      "Temp: -10°C ~ +50°C; Dimensions: 180 × 130 × 60 mm",
    ],
  },

  // ── Testing Kit ──────────────────────────────────────────────────────────
  {
    id: "nf1000-t-smoke-heat-tester",
    slug: "nf1000-t-smoke-heat-tester",
    title: "Smoke & Heat Tester — NF1000-T",
    category: "Testing Kit",
    description:
      "Rechargeable electronic atomization smoke & rapid heat detector tester with dual working protection switch and chamber cleaning facility.",
    image: IMG("nf1000-t-smoke-heat-tester"),
    price: 0,
    features: [
      "Electronic atomization smoke generation + rapid heat generation",
      "Smoke tests per full charge: 450–800 times",
      "Heat tests per full charge: >400 times",
      "Rechargeable battery: 7.4 VDC; Dual protection switch; Chamber cleaning",
    ],
  },

  // ── Cables ───────────────────────────────────────────────────────────────
  {
    id: "ul-fire-resistance-cables-ph120",
    slug: "ul-fire-resistance-cables-ph120",
    title: "UL Listed Fire Resistance Cables (PH120)",
    category: "Cables",
    description:
      "UL Listed fire resistance cables certified to EN50200 PH120 — maintains circuit integrity for at least 120 minutes (2 hours) under direct flame at ~830°C with mechanical shock for critical life-safety systems.",
    image: IMG("ul-fire-resistance-cables-ph120"),
    price: 0,
    features: [
      "Certification: UL Listed & EN50200 PH120 (120 min @ ~830°C + shock)",
      "Voltage range: 300/500V",
      "2-Core: 1 sq.mm – 2.5 sq.mm (Class 1, Class 2, Class 5)",
      "3-Core: 1.5 sq.mm – 2.5 sq.mm (Class 1, Class 2, Class 5)",
    ],
  },
  {
    id: "notofire-fire-survival-cables",
    slug: "notofire-fire-survival-cables",
    title: "Notofire Fire Survival Cables (Armoured & Unarmoured)",
    category: "Cables",
    description:
      "950°C rated XLPE + MICA tape fire survival cables maintaining circuit integrity at 950°C for 3 hours with LSZH (Low Smoke Zero Halogen) outer jacket. Available in Armoured and Unarmoured.",
    image: IMG("notofire-fire-survival-cables"),
    price: 0,
    features: [
      "Circuit integrity: 950°C for 3 hours; XLPE with MICA tape",
      "Outer jacket: LSZH (Low Smoke Zero Halogen); Temp: -30°C to +90°C",
      "Size: 2 Core × 1.5 sq.mm; Voltage rating: 300/600V",
      "Standards: BS 7846 & BS 6387; Color: Red / Black / custom",
    ],
  },
  {
    id: "notofire-fire-alarm-cables",
    slug: "notofire-fire-alarm-cables",
    title: "Notofire Fire Retardant Fire Alarm Cables (Armoured & Unarmoured)",
    category: "Cables",
    description:
      "FRLS (Flame Retardant Low Smoke) XLPE-insulated fire alarm system cables available in Armoured and Unarmoured variants.",
    image: IMG("notofire-fire-alarm-cables"),
    price: 0,
    features: [
      "Type: Fire Alarm System Cable (FRLS, XLPE insulation)",
      "Size: 2 Core × 1.5 sq.mm",
      "Standard: BS 6387",
      "Color: Red / Black / as per requirement",
    ],
  },
  {
    id: "notofire-cat6-networking-cable",
    slug: "notofire-cat6-networking-cable",
    title: "Notofire CAT6 Networking Cable",
    category: "Cables",
    description:
      "Enhanced performance CAT6 cable for high-speed data, digital/analogue voice & video (RGB) signals on LANs. Operates at 250 MHz bandwidth supporting Gigabit Ethernet (1000BASE-T).",
    image: IMG("notofire-cat6-networking-cable"),
    price: 0,
    features: [
      "Bandwidth: 250 MHz; Supports Gigabit Ethernet (1000BASE-T)",
      "Standards: ANSI/TIA-568-C.2 and ISO/IEC 11801",
      "Sequential length counter printed on every meter",
    ],
  },
];

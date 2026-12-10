// Product list for the catalogue import. Paths are relative to the source folder
// (wetransfer_valuecon-product_...). Add / rename entries here, then run:
//   npm run import:products
const P = "Panels\\";
const D = "Detectors\\";
const M = "Modules\\";
const C = "Cables\\";
const FA = "Cables\\Fire Alarm Cable\\";
const FS = "Cables\\Fire Survival Cable\\";
const RAW = "Raw Product Image\\";
const ASP = "Aspirating type Automatic Smoke_Fire Detection with Alarm Systems\\";
const KIT = "Smoke & Heat Detector Testing Kit Parts\\Final Image\\";
const IPS = "IPS Images\\Final Image\\";

const p = (category, title, main, gallery = []) => ({ category, title, main, gallery });

export const SOURCE_DIR = "C:\\Users\\Admin\\Downloads\\wetransfer_valuecon-product_2026-12-07_1108";

export const products = [
  // ---------- Panels ----------
  p("Panels", "NF5109i Addressable Fire Alarm Control Panel (Red)", P + "NF5109i (Red panel)\\NF5109i.png", [
    P + "NF5109i (Red panel)\\IMG_5870.jpeg",
    P + "NF5109i (Red panel)\\IMG_5872.jpeg",
    P + "NF5109i (Red panel)\\IMG_5874.jpeg",
    P + "NF5109i (Red panel)\\IMG_5876.jpeg",
  ]),
  p("Panels", "NF8000 (1-8 Loop) Intelligent Addressable Fire Alarm Control Panel", P + "NF8000 (8 Loop) Addressable Panel\\NF8000 (8 Loop) Addressable Panel.png", [
    P + "NF8000 (8 Loop) Addressable Panel\\NF8000 (1-8 Loop) Intelligent Addressable Fire Alarm Control Panel.png",
  ]),
  p("Panels", "NF5000 16 Loops Addressable Fire Alarm Control Panel with PA System", P + "NF5000_16 Loops Panel with PA System.png", [
    P + "NF5000 Addressable Fire Alarm Control Panel\\IMG_4714.JPG.jpeg",
    P + "NF5000 Addressable Fire Alarm Control Panel\\IMG_4716.JPG.jpeg",
    P + "NF5000 Addressable Fire Alarm Control Panel\\IMG_4718.JPG.jpeg",
    P + "NF5000 Addressable Fire Alarm Control Panel\\IMG_4720.JPG.jpeg",
  ]),
  p("Panels", "NF5120 Addressable Fire Alarm Control Panel", P + "NF5120 Addressable Fire Alarm Control Panel.png"),
  p("Panels", "NF5160 Addressable Fire Alarm Control Panel", P + "NF5160 Addressable Fire Alarm Control Panel.png"),
  p("Panels", "NF1 Single Loop Fire Panel", P + "NF1_Single Loop Fire Panel.png"),
  p("Panels", "NF5039 Fire Telephone Panel", P + "NF5039_Fire Telephone Panel.png", [P + "2. NF5039_Fire Telephone Panel.png"]),
  p("Panels", "NF5862 Repeater Panel", P + "NF5862 Repeater Panel.png"),
  p("Panels", "CRT-5017B Graphic Display Unit", "CRT-5017B Graphic Display Unit.png"),
  p("Panels", "Input / Output Panel", "Input_Output Panel.png"),
  p("Panels", "NF5109 CPU Board", "NF5109-CPU.png"),
  p("Panels", "NF5109 LCD Display", "NF5109-LCD Display.png"),

  // ---------- Aspirating Systems ----------
  p("Aspirating Systems", "NF5801 Aspirating Smoke Detection Panel", P + "NF5801 ASD.png", [RAW + "NF5801 Aspirating Smoke Detector.jpeg"]),
  p("Aspirating Systems", "NF5802 Aspirating Smoke Detection Panel", P + "NF5802 ASD.png"),
  p("Aspirating Systems", "Aspirating Type Automatic Smoke / Fire Detection with Alarm System", ASP + "Aspirating type Automatic Smoke_Fire Detection with Alarm Systems.png", [
    ASP + "IMG_3950.JPG.jpeg",
    ASP + "IMG_3952.JPG.jpeg",
    ASP + "IMG_3955.JPG.jpeg",
    ASP + "With Box_CG-04 Panel Sticker.jpg",
  ]),
  p("Aspirating Systems", "NF MSDAC", "NF MSDAC Raw Image\\2. Final_MSDAC.png", [
    "NF MSDAC Raw Image\\MSDAC - 1.png",
    "NF MSDAC Raw Image\\MSDAC - 2.png",
    "NF MSDAC Raw Image\\NF MSDAC_Right Side View.png",
  ]),
  p("Aspirating Systems", "Inim Aspiration Smoke Detector", D + "Inim_Aspiration Smoke Detector (Inim).png", [
    D + "Inim_45 degree_Aspiration Smoke Detector (Inim).png",
    D + "Inim_Left Side_Aspiration Smoke Detector (Inim).png",
    D + "Inim Screen.png",
  ]),
  p("Aspirating Systems", "Securiton ASD (SEC-ASD-532)", D + "Securiton ASD.png", [D + "SEC-ASD-532.png", D + "Sequriton_ASD Image.png"]),
  p("Aspirating Systems", "ASD Filter", D + "ASD Filter.png"),

  // ---------- Detectors ----------
  p("Detectors", "NF5161 Addressable Smoke Detector", D + "NF5161_Addressable Smoke Detectors.png", [RAW + "Smoke Detector.jpeg"]),
  p("Detectors", "NF5162 Addressable Heat Detector", D + "NF5162_Addressable Heat Detectors.png", [RAW + "NF5162 Heat detector.jpeg", RAW + "Heat Detector.jpeg"]),
  p("Detectors", "NF5163 Addressable Combined Heat & Smoke Detector", D + "NF5163_Addressable Combined Heat & Smoke Detectors.png", [RAW + "Smoke & Heat Combined Multi detectors.jpeg"]),
  p("Detectors", "NF5131 Addressable Smoke Detector (Non-LPCB)", D + "Non-LPCB_NF5131_Addressable Smoke Detectors.png"),
  p("Detectors", "NF5132 Addressable Heat Detector (Non-LPCB)", D + "Non-LPCB_NF5132_Addressable Heat Detectors.png"),
  p("Detectors", "NF5167 Addressable Combined Heat & Smoke Detector (Non-LPCB)", D + "Non-LPCB_NF5167_Addressable Combined Heat & Smoke Detectors.png"),
  p("Detectors", "TX7130 Conventional Reflective Beam Detector (LPCB)", D + "(LPCB) TX7130 Conventional Reflective Beam Detector.png", [
    "(LPCB) TX7130 Conventional Reflective Beam Detector 1.png",
    "(LPCB) TX7130 Conventional Reflective Beam Detector 2.png",
    RAW + "(LPCB)_TX7130 Conventional Beam Detector.jpeg",
  ]),
  p("Detectors", "TX3703 Intelligent Reflective Beam Detector (Non-LPCB)", D + "(Non-LPCB) TX3703 Intelligent Reflective Beam Detector Fire Alarm Detector.png", [
    RAW + "(Non-LPCB)_TX3703 Reflective Beam Detector.jpeg",
  ]),
  p("Detectors", "NF1000-L Alarm Point Distance Locator", D + "1. NF1000-L Alarm Point Distance Locator.png", [D + "2. NF1000-L Alarm Point Distance Locator.png"]),
  p("Detectors", "NF111 Independent Photoelectric Smoke Detector", D + "Independent Photoelectric Smoke Detector - NF111.png"),
  p("Detectors", "Probe Type Heat Detector", D + "Probe Type Heat Detector.png"),
  p("Detectors", "Probe Type Bi-metallic Heat Detector", D + "Probe Type Bi-metallic Heat Detector.png"),
  p("Detectors", "LPG Multi Gas Detector", D + "LPG Multi Gas Detector.png"),
  p("Detectors", "UV-IR Flame Detector", D + "UV-IR Flame Detector.png"),
  p("Detectors", "Triple Sensor UV-IR Flame Detector", D + "Triple Sensor UV-IR Flame Detector.png"),
  p("Detectors", "Analogue Linear Heat Detection System", "Analogue LHS System.png"),
  p("Detectors", "Digital Linear Heat Detection - Adapter Unit", D + "Adapter Unit_Digital Linear Heat Detection Module 1.png"),
  p("Detectors", "Digital Linear Heat Detection - Termination Unit", D + "Termination Unit_Digital Linear Heat Detection Module 2.png"),

  // ---------- Modules ----------
  p("Modules", "NF5211 Addressable Single Input Module (Non-LPCB)", M + "(For Non-LPCB)_NF5211 Addressable  Single Input Module.png"),
  p("Modules", "NF5261 Addressable Monitor / Input Module", M + "NF5261_Addressable Monitor_Input Module.png"),
  p("Modules", "NF5210 Addressable Loop Isolator (Non-LPCB)", M + "(Non-LPCB)_NF5210_Addressable Loop Isolator.png"),
  p("Modules", "NF5260 Addressable Loop Isolator", M + "NF5260_Addressable Loop Isolator.png"),
  p("Modules", "NF5265 Addressable Input Output (I/O) Control Module (Non-LPCB)", M + "(Non-LPCB)_NF5265_Addressable Input Output (I_O) Control Module.png"),
  p("Modules", "NF5263 Addressable Input Output (I/O) Control Module", M + "NF5263_Addressable Input Output (I_O) Control Module.png"),
  p("Modules", "NF5265 Loop Powered Input-Output Module", M + "NF5265_Loop Pwered Input-Output Module.png"),
  p("Modules", "NF5269 Addressable Dual Input Module", M + "NF5269 Addressable Dual Input Module.png"),
  p("Modules", "NF5272 Addressable Zone Module", M + "NF5272 Addressable Zone Module.png"),
  p("Modules", "TCP/IP Module", M + "1. TCP_IP Module.png", [M + "2. TCP_IP Module.png"]),
  p("Modules", "GSM Module - Smart Fire Alert System", M + "GSM Module_Smart Fire Alert System_Patent Pending.png", [M + "GSM Module 2.png"]),
  p("Modules", "Linear Heat Detection (LHS) Module", M + "LHS Module.png"),

  // ---------- Devices ----------
  p("Devices", "NF5214 Addressable Manual Call Point (Non-LPCB)", "(For Non-LPCB)_NF5214_Addressable Manual Call Point.png"),
  p("Devices", "NF5264 Addressable Manual Call Point", "NF5264_Addressable Manual Call Point.png"),
  p("Devices", "Manual Call Point Key", "MCP-Key.png"),
  p("Devices", "NF5236 Addressable Sounder Strobe / Hooter (Non-LPCB)", "(Non-LPCB)_NF5236_Addressable Sounder Strobe_Hooter.png"),
  p("Devices", "NF5266 Addressable Sounder Strobe / Hooter", "NF5266_Addressable Sounder Strobe_Hooter.png"),
  p("Devices", "NF5270 Addressable Sounder Strobe / Hooter", "NF5270_Addressable Sounder Strobe_Hooter.png"),
  p("Devices", "Sounder Base", "Sounder Base.png"),
  p("Devices", "Addressable Remote / Response Indicator", "Addressable Remote_Response Indicator.png"),
  p("Devices", "NF5023 Handheld Encoder", "NF5023 Hendheld Encoder.png"),
  p("Devices", "NF5029 Handheld Encoder", "NF5029 Handheld Encoder.png"),
  p("Devices", "Line Verification Box", "Line Verification Box.png", [RAW + "Line Verification Box.jpeg"]),
  p("Devices", "Track Box", "Track Box.png", [RAW + "Track Box.jpeg"]),
  p("Devices", "Rail Sensor", "Rail Sensor.png", ["2. Rail Sensor.png", RAW + "Rail Sensor.jpeg"]),
  p("Devices", "Processor Unit", "Processor unit 1.png", ["Processor unit 2.png", "Processor unit 3.png"]),
  p("Devices", "Relay Rack", "Relay Rack.png"),
  p("Devices", "LED Rope Light", "LED Rope Light.png", ["With Box_LED Rope Light.png", "Left View_LED Rope Light.png"]),

  // ---------- Networking & Communication ----------
  p("Networking", "LAN Repeater", "LAN Repeater.png", [RAW + "LAN Repeater.jpeg"]),
  p("Networking", "Loop Extender", "Loop Extender.png"),
  p("Networking", "DTU", "DTU.png", [RAW + "DTU.jpeg"]),
  p("Networking", "NF-OPTILINK CAN Bus to Fiber Converter (OFC Converter)", "NF-OPTILINK_Canbus to Fiber Converter (OFC Converter).png"),
  p("Networking", "NF5000-RS Protocol Transponder (Modbus)", "NF5000-RS Protocol Transponder (Modbus).png", ["NF5000RS (Modbus).png"]),

  // ---------- Audio & Telephone ----------
  p("Audio & Telephone", "NF2180 Public Announcement System", "NF2180_Public Announcement System.png"),
  p("Audio & Telephone", "Power Amplifier 150W / 300W / 500W", "Power Amplifier 150W_300W_500W.png"),
  p("Audio & Telephone", "Wall Mount Speaker", "Wall Mount Speaker.png", ["2. Wall Mount Speaker.png"]),
  p("Audio & Telephone", "Ceiling Mount Speaker", "Celling Mount Speaker.png"),
  p("Audio & Telephone", "NF5208A Fire Telephone Handset", "NF5208A_Fire Telephone Handset.png"),
  p("Audio & Telephone", "NAJ2212 Wall Mounted Telephone Handset", "NAJ2212_Telephone hndset Wall Mounted.png"),
  p("Audio & Telephone", "NF2213 Telephone Jack", "NF2213_Telephone Jack.png"),

  // ---------- Power Supplies ----------
  p("Power Supplies", "CG-04 Power Supply", "CG-04 Power Supply\\1. Power Supply Image.png", ["CG-04 Power Supply\\2. Power Supply Image.png"]),
  p("Power Supplies", "NF5109 Power Supply", "NF5109 Power Supply Image.png"),
  p("Power Supplies", "Power Supply Distributer", "Power supply distributer.png"),
  p("Power Supplies", "AC-AC Converter", IPS + "AC-AC Converter.png"),
  p("Power Supplies", "AVR", IPS + "AVR.png"),
  p("Power Supplies", "DC-DC Converter", IPS + "DC-DC Converter.png"),
  p("Power Supplies", "FRBC", IPS + "FRBC.png"),
  p("Power Supplies", "Transformer", IPS + "Transormer.png"),

  // ---------- Safety Systems ----------
  p("Safety Systems", "Earth Leakage Detection & Earth Fault Localization System", "Earth Leakage Detection & Earth Fault Localization System.png", [
    "1. Earth Leakage Detection & Earth Fault Localization System.png",
    "2. Earth Leakage Detection & Earth Fault Localization System.png",
    "Left Side_Earth Leakage Detection & Earth Fault Localization System.png",
  ]),
  p("Safety Systems", "Automatic Fire Extinguishing Monitor - Water Cannon System", "Automatic Dire Extinguishing Monitor - Water Canon System.png", ["Water Canon.png"]),
  p("Safety Systems", "Lightning Protection", "Lightening Protection.png", [RAW + "Lightening protection.jpeg"]),

  // ---------- Cables ----------
  p("Cables", "Fire Alarm Cable", FA + "Fire Alarm Cable.png", [FA + "Fire Alarm Cables (Cross Sectional Diagram).jpg"]),
  p("Cables", "Armoured Fire Alarm Cable", FA + "Armoured Fire Alarm Cable.png", [
    FA + "Cross Sectional Diagram_Fire Alarm Armoured Cable.png",
    FA + "With Name_Cross Sectional Diagram_Fire Alarm Armoured Cable.jpg",
  ]),
  p("Cables", "Unarmoured Fire Alarm Cable", FA + "Unarmoured Fire Alarm Cable.png", [
    FA + "Cross Sectional Diagram_Fire Alarm Unarmoured Cable.png",
    FA + "With Name_Cross Sectional Diagram_Fire Alarm Unarmoured Cable.jpg",
  ]),
  p("Cables", "Fire Survival Cable (Range)", FS + "Fire Survival Cable.png"),
  p("Cables", "Fire Survival Armoured Cable", FS + "Fire Survival Armoured Cable.png", [
    FS + "Cross Sectional Diagram_Fire Survival Armoured Cable.png",
    FS + "With Name_Cross Sectional Diagram_Fire Survival Armoured Cable.jpg",
  ]),
  p("Cables", "Fire Survival Unarmoured Cable", FS + "Fire Survival Unarmoured Cable.png", [
    FS + "Cross Sectional Diagram_Fire Survival Unrmoured Cable.png",
    FS + "With Name_Cross Sectional Diagram_Fire Survival Unarmoured Cable.jpg",
  ]),
  p("Cables", "Fire Resistance Cable 2 Core", C + "1. Fire Resistance Cable 2 Core.png", [C + "2. Fire Resistance Cable 2 Core.png"]),
  p("Cables", "Fire Resistance Cable 3 Core", C + "1. Fire Resistance Cable 3 Core.png", [C + "2. Fire Resistance Cable 3 Core.png"]),
  p("Cables", "UL Listed Fire Resistance Cable 2 Core", C + "UL Listed Fire Resistance Cable 2 Core.png", [C + "2. UL Listed Fire Resistance Cable 2 Core.png"]),
  p("Cables", "CAT6 23AWG UTP Networking Cable", C + "CAT6 23AWG UTP Networking Cable.png"),
  p("Cables", "CAT6 24AWG UTP Networking Cable", C + "CAT6 24AWG UTP Networking Cable.png", [C + "Without Name_CAT6 24AWG UTP Networking Cable.png"]),
  p("Cables", "CAT6 UTP Networking Cable Box", C + "CAT6 UTP Networking Cable Box.png", [C + "2. CAT6 UTP Networking Cable Box.png", C + "2. CAT6 UTP Networking Cable.png"]),
  p("Cables", "CAT6 Patch Cable", C + "CAT6 Patch Cable.png"),
  p("Cables", "Digital LHS Cable (Small Size)", C + "Digital LHS Cable_Small Size.png", [C + "2. Digital LHS Cable_Small Size.png"]),
  p("Cables", "LHS Cable", C + "LHS Cable.png"),
  p("Cables", "House Wire", "House wire.png"),

  // ---------- Testing Kit ----------
  p("Testing Kit", "Smoke & Heat Detector Tester", "Smoke & Heat Tester 1.png", ["Smoke & Heat Tester 2.png", "Smoke & Heat Tester Box 2.png"]),
  p("Testing Kit", "Tester Head", KIT + "Tester Head.png"),
  p("Testing Kit", "Rod Extender", KIT + "Rod Extender.png"),
  p("Testing Kit", "Attachment Rod", KIT + "Attachement Rod.png"),
  p("Testing Kit", "Battery Rod", KIT + "Battery Rod.png"),
  p("Testing Kit", "Battery Charger", KIT + "Battery Charger.png"),
  p("Testing Kit", "Fuming Liquid Container", KIT + "Fuming Liquid Container.png"),
  p("Testing Kit", "Injector", KIT + "Injector.png"),
  p("Testing Kit", "Screw Driver", KIT + "Screw Driver.png"),
];

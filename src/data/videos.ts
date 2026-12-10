const folder = "/assets/videos/Product%20Vids";
const src = (file: string) => `${folder}/${encodeURIComponent(file)}`;

/** Ordered by type: wires/cables → field devices → control panels (fills 4-wide rows). */
export const videos = [
  // Wires & cables (6)
  { title: "House Wire", src: src("Housewire1.mp4") },
  { title: "Cat6 Cable", src: src("Cat6Cable2.mp4") },
  { title: "LHS Cable", src: src("LHSCable3.mp4") },
  { title: "Fire Resistance Cable 2 Core", src: src("FireResistanceCable2Core6.mp4") },
  { title: "Fire Resistance Cable 3 Core", src: src("FireResistanceCable3Core7.mp4") },
  {
    title: "Fire Alarm Cable Armoured & Unarmoured",
    src: src("FireAlarmCableArmouredUnarmoured8.mp4"),
  },
  // Field devices (3) — start mid-row after wires, then panels fill the rest
  { title: "Sounders & Strobe", src: src("SoundersStrobe4.mp4") },
  { title: "Manual Call Point", src: src("MCP5.mp4") },
  { title: "Independent Smoke Detector", src: src("IndependentSmokeDetector9.mp4") },
  // Control panels (3)
  { title: "NF1 Single Loop Fire Panel", src: src("NF1SingleLoopFirePanel10.mp4") },
  {
    title: "NF5000 16 Loops Panel with PA",
    src: src("NF5000_16LoopsPanel_withPA_System11.mp4"),
  },
  {
    title: "NF5109 Addressable Fire Alarm Panel",
    src: src("NF5109_1-4Loops_AddressableFireAlarmControlPanel12.mp4"),
  },
];

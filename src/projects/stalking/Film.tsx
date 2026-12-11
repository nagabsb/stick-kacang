import React from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame, interpolate, Sequence } from "remotion";
import { Captions, CAPTION_FONT, Figure, Glint, Grain, INK, VH, VW, blinkAt, clamp01, eio, eout, lerp, mix, ramp, pop } from "../../kit";
import { CHUNKS, VOICE_END, WORDS } from "./words";

export const FILM_FRAMES = VOICE_END + 90;

/* ============================================================
   GAYA: stick-figure-shorts (deenukhan) — kepala bulat putih,
   badan satu warna, tangan-kaki garis tinta, latar gelap satu
   sorot lampu. Semua ide DIPERANKAN, bukan kartu teks.
   Palet: malam biru-navy, satu spotlight, aksen hangat.
   ============================================================ */

const NIGHT = "#101728";
const WALL = "#18203a";
const FLOOR = "#0a0f1c";
const SPOT = "#ffeec8";
const COAT_A = "#e5674a";   // kaos cowok
const COAT_B = "#5b8f8c";   // kaos cewek
const SCREEN = "#8fd0ff";   // cahaya HP

const GROUND = 1560;        // lantai (9:16)
const CX = VW / 2;

/* ---------- latar: kamar malam, satu lampu ---------- */
const Room: React.FC<{ f: number; warm?: number }> = ({ f, warm = 1 }) => {
  const flicker = 0.94 + Math.sin(f * 0.21) * 0.03 + Math.sin(f * 0.07) * 0.03;
  return (
    <g>
      <rect width={VW} height={VH} fill={NIGHT} />
      {/* dinding panel samar */}
      <rect y={VH * 0.1} width={VW} height={GROUND - VH * 0.1} fill={WALL} />
      {[0, 1, 2, 3].map((i) => (
        <rect key={i} x={i * 300 - 60} y={VH * 0.1} width={4} height={GROUND - VH * 0.1} fill="#000" opacity={0.18} />
      ))}
      {/* kerucut spotlight dari atas */}
      <path d={`M ${CX - 90},-40 L ${CX + 90},-40 L ${CX + 460},${GROUND} L ${CX - 460},${GROUND} Z`} fill={SPOT} opacity={0.055 * warm * flicker} />
      {/* lantai */}
      <rect y={GROUND} width={VW} height={VH - GROUND} fill={FLOOR} />
      <rect y={GROUND} width={VW} height={5} fill="#2a3350" />
      {/* cahaya jatuh di lantai */}
      <ellipse cx={CX} cy={GROUND + 60} rx={330} ry={54} fill={SPOT} opacity={0.07 * warm} />
      <Grain id="g1" opacity={0.05} />
    </g>
  );
};

/* ---------- HP: kotak terang di tangan ---------- */
const Phone: React.FC<{ glow?: number }> = ({ glow = 1 }) => (
  <g>
    <rect x={-30} y={-52} width={60} height={104} rx={11} fill="#141a2a" stroke={INK} strokeWidth={6} />
    <rect x={-23} y={-44} width={46} height={88} rx={7} fill={SCREEN} opacity={glow} />
    <rect x={-23} y={-44} width={18} height={88} rx={7} fill="#fff" opacity={0.28 * glow} />
  </g>
);

/* ---------- satu adegan: tokoh + properti ---------- */
type Beat = {
  from: number; to: number;
  x?: number; coat?: string; mood?: any; look?: [number, number];
  hold?: React.ReactNode; armR?: number; armL?: number; headTilt?: number;
  sweat?: number; hair?: "tuft" | "bun" | "none"; glasses?: boolean;
  prop?: React.ReactNode;
  camFrom?: number; camTo?: number;
};

const Scene: React.FC<{ f: number; b: Beat; k: number }> = ({ f, b, k }) => {
  const p = ramp(f, b.from, b.to);
  const cam = lerp(b.camFrom ?? 1.0, b.camTo ?? 1.06, eio(p));
  const enter = eout(ramp(f, b.from, b.from + 14));
  const yy = GROUND + (1 - enter) * 60;
  const x = b.x ?? CX;
  return (
    <g transform={`translate(${CX} ${VH * 0.52}) scale(${cam}) translate(${-CX} ${-VH * 0.52})`}>
      {b.prop}
      <Figure
        x={x} y={yy} s={1.32}
        coat={b.coat ?? COAT_A}
        mood={b.mood ?? "neutral"}
        look={b.look ?? [0, 0]}
        blink={blinkAt(f, k)}
        armR={b.armR} armL={b.armL}
        headTilt={b.headTilt}
        sweat={b.sweat}
        hair={b.hair ?? "tuft"}
        glasses={b.glasses}
        holdR={b.hold}
      />
    </g>
  );
};

/* ---------- adegan per adegan (mengikuti NASKAH stalking-2019) ---------- */
const BEATS: Beat[] = [
  // 1 · jam 2 pagi, jempol jalan ke bawah
  { from: 0, to: 230, coat: COAT_A, mood: "neutral", look: [4, 6], hold: <Phone glow={1} />, armR: 42, armL: -12, camFrom: 1.0, camTo: 1.08 },
  // 2 · ketemu foto 2019 — kaget
  { from: 230, to: 490, coat: COAT_A, mood: "surprised", look: [0, -4], hold: <Phone glow={1} />, armR: 46, sweat: 0.5, camFrom: 1.08, camTo: 1.0 },
  // 3 · pasti lo pernah — malu
  { from: 490, to: 700, coat: COAT_A, mood: "worried", look: [-6, 2], hold: <Phone glow={0.8} />, armR: 40, sweat: 0.7, camFrom: 1.0, camTo: 1.06 },
  // 4 · foto seragam, zoom — makin kaget
  { from: 700, to: 900, coat: COAT_A, mood: "surprised", look: [0, 4], hold: <Phone glow={1} />, armR: 52, camFrom: 1.06, camTo: 1.12 },
  // 5 · foto sama mantan, berhenti — sedih
  { from: 900, to: 1080, coat: COAT_A, mood: "sad", look: [0, 8], hold: <Phone glow={0.5} />, armR: 34, camFrom: 1.12, camTo: 1.0 },
  // 6 · notifikasi: dia tahu (ganti ke cewek)
  { from: 1080, to: 1340, coat: COAT_B, mood: "surprised", look: [0, 0], hair: "bun", hold: <Phone glow={1} />, armR: 44, camFrom: 1.0, camTo: 1.1 },
  // 7 · bukan satu, tiga puluh
  { from: 1340, to: 1560, coat: COAT_B, mood: "worried", look: [0, 2], hair: "bun", hold: <Phone glow={1} />, armR: 40, sweat: 0.9, camFrom: 1.1, camTo: 1.02 },
  // 8 · dia tahu lo ngulik sampai mana
  { from: 1560, to: 1760, coat: COAT_B, mood: "sad", look: [-4, 4], hair: "bun", hold: <Phone glow={0.4} />, armR: 30, camFrom: 1.02, camTo: 1.08 },
  // 9 · masalahnya bukan penasaran (balik cowok)
  { from: 1760, to: 1950, coat: COAT_A, mood: "worried", look: [0, 0], camFrom: 1.0, camTo: 1.06 },
  // 10 · kelihatan nggak punya hal lain
  { from: 1950, to: 2150, coat: COAT_A, mood: "sad", look: [6, 6], sweat: 0.4, camFrom: 1.06, camTo: 1.0 },
  // 11 · tiga hal — angkat tangan
  { from: 2150, to: 2300, coat: COAT_A, mood: "neutral", armR: -120, camFrom: 1.0, camTo: 1.04 },
  // 12 · scroll boleh, like jangan
  { from: 2300, to: 2450, coat: COAT_A, mood: "neutral", armR: 30, hold: <Phone glow={0.9} />, camFrom: 1.04, camTo: 1.0 },
  // 13 · tanya langsung
  { from: 2450, to: 2620, coat: COAT_A, mood: "happy", armR: -60, camFrom: 1.0, camTo: 1.06 },
  // 14 · tutup IG, cari cerita
  { from: 2620, to: 2820, coat: COAT_A, mood: "happy", armR: 20, hold: <Phone glow={0} />, camFrom: 1.06, camTo: 1.0 },
  // 15 · insight
  { from: 2820, to: 3000, coat: COAT_A, mood: "happy", look: [0, -6], camFrom: 1.0, camTo: 1.08 },
  // 16 · CTA
  { from: 3000, to: FILM_FRAMES, coat: COAT_A, mood: "happy", armR: -40, camFrom: 1.08, camTo: 1.0 },
];

export const StalkingFilm: React.FC = () => {
  const f = useCurrentFrame();
  const b = BEATS.find((x) => f >= x.from && f < x.to) ?? BEATS[BEATS.length - 1];
  const k = BEATS.indexOf(b);
  // transisi: kedip cahaya tiap ganti adegan (whip feel tanpa geser kamera)
  const edge = Math.min(ramp(f, b.from, b.from + 6), 1);
  return (
    <AbsoluteFill style={{ backgroundColor: NIGHT }}>
      <svg width={VW} height={VH} viewBox={`0 0 ${VW} ${VH}`}>
        <Room f={f} />
        <Scene f={f} b={b} k={k} />
        <rect width={VW} height={VH} fill="#000" opacity={(1 - edge) * 0.35} />
      </svg>
      <Captions f={f} words={WORDS} chunks={CHUNKS} y={1580} />
      <Sequence from={15} durationInFrames={FILM_FRAMES - 15}>
        <Audio src={staticFile("projects/stalking/narration.wav")} />
      </Sequence>
    </AbsoluteFill>
  );
};

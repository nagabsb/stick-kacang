import React from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame, Sequence } from "remotion";
import { Captions, Figure, Grain, VH, VW, blinkAt, clamp01, eio, eout, lerp, ramp } from "../../kit";
import { CHUNKS, VOICE_END, WORDS } from "./words";

export const FILM_FRAMES = VOICE_END + 90;

/* ============================================================
   GAYA: stick-figure-shorts — kepala bulat putih, badan satu warna,
   tangan-kaki garis tinta, latar gelap satu sorot lampu.
   Semua ide DIPERANKAN. Hanya subtitle biasa.

   ATURAN ANTI-MONOTON (dari keluhan owner):
   - tiap adegan punya LATAR berbeda (kamar / cermin / kafe / taman / halte / atap)
   - tiap adegan punya SKALA + POSISI kamera berbeda (close / medium / wide)
   - 1–2 tokoh per adegan, bukan selalu satu orang di tengah
   ============================================================ */

const INK2 = "#16161d";
const COAT_A = "#e5674a";   // cowok
const COAT_B = "#7f8f5b";   // cewek
const COAT_C = "#5b6f8f";   // teman

type Mood = "neutral" | "worried" | "sly" | "happy" | "surprised" | "sad";

/* ---------- latar: satu fungsi per tempat ---------- */
type BgProps = { f: number };
const Base: React.FC<{ children: React.ReactNode; sky: string; floor: string; ground: number; warm?: number; f: number }> =
  ({ children, sky, floor, ground, warm = 1, f }) => {
    const fl = 0.95 + Math.sin(f * 0.19) * 0.04 + Math.sin(f * 0.07) * 0.02;
    return (
      <g>
        <rect width={VW} height={VH} fill={sky} />
        {children}
        <rect y={ground} width={VW} height={VH - ground} fill={floor} />
        <rect y={ground} width={VW} height={4} fill="#2a3350" opacity={0.9} />
        <ellipse cx={VW / 2} cy={ground + 54} rx={300} ry={46} fill="#ffeec8" opacity={0.06 * warm * fl} />
        <Grain id={`g${ground}`} opacity={0.05} />
      </g>
    );
  };

const Kamar: React.FC<BgProps> = ({ f }) => (
  <Base sky="#101728" floor="#0a0f1c" ground={1500} f={f}>
    <rect y={160} width={VW} height={1340} fill="#18203a" />
    <rect x={90} y={300} width={330} height={430} fill="#0d1428" stroke="#2a3350" strokeWidth={6} />
    <circle cx={250} cy={430} r={52} fill="#ffeec8" opacity={0.85} />
    <circle cx={250} cy={430} r={130} fill="#ffeec8" opacity={0.1} />
    {[[160, 360], [340, 420], [200, 620], [380, 300], [130, 520]].map(([x, y], i) => (
      <circle key={i} cx={x} cy={y} r={2.6} fill="#fff" opacity={0.6} />
    ))}
    <rect x={790} y={1030} width={180} height={470} fill="#141b30" stroke="#2a3350" strokeWidth={5} />
    <rect x={830} y={940} width={100} height={92} fill="#ffd36b" opacity={0.9} />
    <circle cx={880} cy={986} r={210} fill="#ffd36b" opacity={0.1} />
  </Base>
);

const Cermin: React.FC<BgProps> = ({ f }) => (
  <Base sky="#0f1a20" floor="#0a1418" ground={1520} f={f}>
    <rect y={160} width={VW} height={1360} fill="#16262c" />
    {Array.from({ length: 12 }).map((_, i) => (
      <rect key={i} x={(i % 4) * 270} y={160 + Math.floor(i / 4) * 300} width={268} height={298} fill="none" stroke="#22363e" strokeWidth={3} />
    ))}
    <rect x={230} y={300} width={620} height={720} rx={14} fill="#0b1a22" stroke="#31474f" strokeWidth={8} />
    <rect x={250} y={320} width={580} height={680} rx={10} fill="#1d3a44" opacity={0.55} />
    <rect x={250} y={320} width={190} height={680} rx={10} fill="#8fd0ff" opacity={0.06} />
    <rect x={330} y={1060} width={420} height={40} fill="#243840" />
    <rect x={420} y={1000} width={240} height={62} rx={8} fill="#0e2028" stroke="#31474f" strokeWidth={5} />
  </Base>
);

const Kafe: React.FC<BgProps> = ({ f }) => (
  <Base sky="#150f1c" floor="#0d0912" ground={1490} f={f}>
    <rect y={160} width={VW} height={1330} fill="#241a2c" />
    <rect x={60} y={280} width={420} height={520} fill="#0f1424" stroke="#33253f" strokeWidth={7} />
    <rect x={90} y={310} width={360} height={460} fill="#1a2740" />
    {[0, 1, 2].map((i) => (
      <g key={i}>
        <rect x={150 + i * 260} y={-40} width={7} height={280} fill="#3a2c48" />
        <path d={`M ${118 + i * 260},240 L ${196 + i * 260},240 L ${176 + i * 260},180 L ${138 + i * 260},180 Z`} fill="#ffd36b" opacity={0.85} />
        <circle cx={157 + i * 260} cy={230} r={150} fill="#ffd36b" opacity={0.09} />
      </g>
    ))}
    <rect x={0} y={1160} width={VW} height={44} rx={8} fill="#3d2a20" />
    <rect x={140} y={1204} width={36} height={300} fill="#2a1c16" />
    <rect x={880} y={1204} width={36} height={300} fill="#2a1c16" />
  </Base>
);

const Taman: React.FC<BgProps> = ({ f }) => (
  <Base sky="#0c1520" floor="#08100c" ground={1520} f={f}>
    <rect y={160} width={VW} height={1360} fill="#132030" />
    {[[-30, 1.15], [300, 0.85], [880, 1.0]].map(([x, s], i) => (
      <g key={i} transform={`translate(${x} 1200) scale(${s})`}>
        <rect x={-16} y={-260} width={32} height={280} fill="#14251c" />
        <ellipse cx={0} cy={-330} rx={150} ry={120} fill="#16281e" />
      </g>
    ))}
    <rect x={690} y={620} width={9} height={880} fill="#2a3350" />
    <circle cx={694} cy={600} r={38} fill="#ffeec8" opacity={0.9} />
    <circle cx={694} cy={600} r={200} fill="#ffeec8" opacity={0.1} />
    <rect x={330} y={1330} width={420} height={34} rx={6} fill="#2f2a26" />
    <rect x={370} y={1364} width={26} height={160} fill="#231f1c" />
    <rect x={684} y={1364} width={26} height={160} fill="#231f1c" />
  </Base>
);

const Halte: React.FC<BgProps> = ({ f }) => (
  <Base sky="#0b1119" floor="#080c11" ground={1540} f={f}>
    <rect y={160} width={VW} height={1380} fill="#141a22" />
    {Array.from({ length: 9 }).map((_, r) =>
      Array.from({ length: 7 }).map((__, c) => (
        <rect key={`${r}-${c}`} x={c * 170 - (r % 2) * 85} y={200 + r * 120} width={158} height={108} fill="none" stroke="#1c242e" strokeWidth={3} />
      ))
    )}
    <rect x={760} y={540} width={10} height={1000} fill="#242c38" />
    <circle cx={765} cy={520} r={42} fill="#cfe4ff" opacity={0.9} />
    <circle cx={765} cy={520} r={230} fill="#cfe4ff" opacity={0.1} />
    <rect y={1470} width={VW} height={70} fill="#141a22" />
  </Base>
);

const Atap: React.FC<BgProps> = ({ f }) => (
  <Base sky="#080d1c" floor="#0a0f18" ground={1530} f={f}>
    {Array.from({ length: 26 }).map((_, i) => (
      <circle key={i} cx={(i * 137) % VW} cy={200 + ((i * 91) % 700)} r={1.8 + (i % 3)} fill="#fff" opacity={0.5 + (i % 4) * 0.12} />
    ))}
    <circle cx={820} cy={330} r={70} fill="#f4f0dc" opacity={0.92} />
    <circle cx={820} cy={330} r={190} fill="#f4f0dc" opacity={0.08} />
    {[[0, 700], [180, 620], [420, 760], [580, 660], [790, 720], [980, 640]].map(([x, y], i) => (
      <rect key={i} x={x} y={y} width={150} height={1530 - y} fill="#111a2c" />
    ))}
  </Base>
);

const BGS: Record<string, React.FC<BgProps>> = { kamar: Kamar, cermin: Cermin, kafe: Kafe, taman: Taman, halte: Halte, atap: Atap };

/* ---------- properti kecil ---------- */
const Phone: React.FC<{ glow?: number }> = ({ glow = 1 }) => (
  <g>
    <rect x={-28} y={-48} width={56} height={96} rx={10} fill="#141a2a" stroke={INK2} strokeWidth={6} />
    <rect x={-21} y={-41} width={42} height={82} rx={6} fill="#8fd0ff" opacity={glow} />
    <rect x={-21} y={-41} width={16} height={82} rx={6} fill="#fff" opacity={0.3 * glow} />
  </g>
);
const Cangkir: React.FC = () => (
  <g>
    <rect x={-26} y={-34} width={52} height={44} rx={6} fill="#e8e2d4" stroke={INK2} strokeWidth={5} />
    <path d="M 26,-24 q 20,4 0,20" fill="none" stroke={INK2} strokeWidth={5} />
    <ellipse cx={0} cy={-34} rx={26} ry={7} fill="#5a3b28" stroke={INK2} strokeWidth={4} />
  </g>
);

/* notifikasi like beruntun — muncul satu per satu, bukan blok sekaligus */
const Notif: React.FC<{ n: number; at: number; f: number }> = ({ n, at, f }) => (
  <g>
    {Array.from({ length: n }).map((_, i) => {
      const k = ramp(f, at + i * 9, at + i * 9 + 8);
      if (k <= 0) return null;
      return (
        <g key={i} opacity={k} transform={`translate(${70 + (i % 2) * 132} ${-520 + Math.floor(i / 2) * 76}) translate(0 ${(1 - k) * -16}) scale(${0.92 + (i % 3) * 0.05})`}>
          <rect x={-56} y={-26} width={112} height={52} rx={13} fill="#ff4d6d" opacity={0.92} />
          <text x={0} y={11} textAnchor="middle" fontFamily="Inter, sans-serif" fontWeight={800} fontSize={27} fill="#fff">♥</text>
        </g>
      );
    })}
  </g>
);

/* ---------- satu adegan ---------- */
type Actor = {
  x: number; coat: string; mood: Mood; look?: [number, number];
  armR?: number; armL?: number; headTilt?: number; sweat?: number;
  hair?: "tuft" | "bun" | "none"; glasses?: boolean;
  hold?: React.ReactNode; scale?: number; facing?: 1 | -1;
};
type Beat = {
  from: number; to: number; bg: string;
  camFrom: number; camTo: number; camX?: number; camY?: number;
  actors: Actor[]; prop?: React.ReactNode;
};

const Scene: React.FC<{ f: number; b: Beat; k: number }> = ({ f, b, k }) => {
  const p = ramp(f, b.from, b.to);
  const cam = lerp(b.camFrom, b.camTo, eio(p));
  const Bg = BGS[b.bg];
  const cx = b.camX ?? VW / 2, cy = b.camY ?? VH * 0.55;
  return (
    <g transform={`translate(${cx} ${cy}) scale(${cam}) translate(${-cx} ${-cy})`}>
      <Bg f={f} />
      {b.prop}
      {b.actors.map((a, i) => {
        const enter = eout(ramp(f, b.from + i * 4, b.from + 18 + i * 4));
        return (
          <Figure
            key={i}
            x={a.x} y={1560 + (1 - enter) * 50} s={a.scale ?? 1.28}
            coat={a.coat}
            mood={a.mood}
            look={a.look ?? [0, 0]}
            blink={blinkAt(f, k * 7 + i)}
            armR={a.armR} armL={a.armL}
            headTilt={a.headTilt}
            sweat={a.sweat}
            hair={a.hair ?? "tuft"}
            glasses={a.glasses}
            holdR={a.hold}
            facing={a.facing ?? 1}
          />
        );
      })}
    </g>
  );
};

/* ---------- BEATS: satu baris VO = satu adegan, latar & kamera beda ---------- */
const BEATS: Beat[] = [
  // 1 · jam 2 pagi, jempol ke bawah — close-up kamar
  { from: 0, to: 200, bg: "kamar", camFrom: 1.52, camTo: 1.36, camX: VW / 2, camY: 620,
    actors: [{ x: VW / 2, coat: COAT_A, mood: "neutral", look: [4, 8], armR: 44, hold: <Phone />, scale: 2.7 }] },
  // 2 · ketemu foto 2019 — kaget, medium cermin
  { from: 200, to: 420, bg: "cermin", camFrom: 1.16, camTo: 1.3, camX: VW * 0.46, camY: 780,
    actors: [{ x: VW * 0.5, coat: COAT_A, mood: "surprised", look: [0, -6], armR: 50, hold: <Phone />, sweat: 0.5, scale: 2.0 }] },
  // 3 · pasti lo pernah — kafe, dua tokoh + cangkir
  { from: 420, to: 640, bg: "kafe", camFrom: 1.0, camTo: 1.07, camY: VH * 0.58,
    actors: [
      { x: VW * 0.32, coat: COAT_A, mood: "worried", look: [-6, 2], armR: 40, hold: <Phone glow={0.8} />, sweat: 0.6, scale: 1.1 },
      { x: VW * 0.72, coat: COAT_C, mood: "sly", look: [-6, 0], armR: 34, scale: 1.1, facing: -1, glasses: true },
    ],
    prop: <g transform={`translate(${VW * 0.5} 1360) scale(1.5)`}><Cangkir /></g> },
  // 4 · foto seragam, zoom — close ekstrem, kamera geser kanan
  { from: 640, to: 860, bg: "kamar", camFrom: 1.62, camTo: 1.44, camX: VW * 0.58, camY: 640,
    actors: [{ x: VW * 0.5, coat: COAT_A, mood: "surprised", look: [0, 6], armR: 56, hold: <Phone />, scale: 2.8 }] },
  // 5 · foto sama mantan, berhenti — sedih, taman
  { from: 860, to: 1080, bg: "taman", camFrom: 1.12, camTo: 1.0, camY: VH * 0.6,
    actors: [{ x: VW * 0.46, coat: COAT_A, mood: "sad", look: [0, 10], armR: 30, hold: <Phone glow={0.4} />, scale: 1.24 }] },
  // 6 · notifikasi: dia tahu — cewek di cermin, close
  { from: 1080, to: 1330, bg: "cermin", camFrom: 1.2, camTo: 1.34, camX: VW * 0.52, camY: 760,
    actors: [{ x: VW * 0.5, coat: COAT_B, mood: "surprised", look: [0, 0], hair: "bun", armR: 46, hold: <Phone />, scale: 2.0 }],
    prop: <Notif n={3} at={1085} f={0} /> },
  // 7 · bukan satu, tiga puluh — notifikasi beruntun
  { from: 1330, to: 1550, bg: "kamar", camFrom: 1.1, camTo: 1.2, camX: VW * 0.44,
    actors: [{ x: VW * 0.46, coat: COAT_B, mood: "worried", look: [0, 4], hair: "bun", armR: 40, hold: <Phone />, sweat: 0.9, scale: 1.36 }],
    prop: <Notif n={8} at={1335} f={0} /> },
  // 8 · dia tahu lo ngulik sampai mana — halte, dua tokoh berjauhan
  { from: 1550, to: 1760, bg: "halte", camFrom: 1.0, camTo: 1.06, camY: VH * 0.6,
    actors: [
      { x: VW * 0.3, coat: COAT_A, mood: "worried", look: [8, 0], scale: 1.16 },
      { x: VW * 0.75, coat: COAT_B, mood: "sad", look: [-8, 0], hair: "bun", scale: 1.16, facing: -1 },
    ] },
  // 9 · masalahnya bukan penasaran — atap, sendirian, wide
  { from: 1760, to: 1950, bg: "atap", camFrom: 1.0, camTo: 1.09, camY: VH * 0.58,
    actors: [{ x: VW * 0.5, coat: COAT_A, mood: "worried", look: [0, 0], scale: 1.2 }] },
  // 10 · kelihatan nggak punya hal lain — kafe, dua tokoh
  { from: 1950, to: 2140, bg: "kafe", camFrom: 1.08, camTo: 1.0, camX: VW * 0.56,
    actors: [
      { x: VW * 0.38, coat: COAT_A, mood: "sad", look: [6, 6], sweat: 0.4, scale: 1.14 },
      { x: VW * 0.74, coat: COAT_C, mood: "happy", look: [-4, 0], armR: -50, scale: 1.14, facing: -1 },
    ] },
  // 11 · tiga hal — angkat tangan, taman close
  { from: 2140, to: 2300, bg: "taman", camFrom: 1.2, camTo: 1.06, camY: VH * 0.54,
    actors: [{ x: VW * 0.5, coat: COAT_A, mood: "neutral", armR: -120, scale: 1.4 }] },
  // 12 · scroll boleh, like jangan — kamar close
  { from: 2300, to: 2450, bg: "kamar", camFrom: 1.56, camTo: 1.4, camX: VW * 0.56, camY: 640,
    actors: [{ x: VW * 0.5, coat: COAT_A, mood: "neutral", armR: 34, hold: <Phone glow={0.9} />, scale: 2.7 }] },
  // 13 · tanya langsung — dua tokoh berhadapan, halte
  { from: 2450, to: 2620, bg: "halte", camFrom: 1.0, camTo: 1.08, camY: VH * 0.58,
    actors: [
      { x: VW * 0.36, coat: COAT_A, mood: "happy", armR: -60, scale: 1.18 },
      { x: VW * 0.7, coat: COAT_B, mood: "happy", hair: "bun", armR: -40, scale: 1.18, facing: -1 },
    ] },
  // 14 · tutup IG, cari cerita — atap wide
  { from: 2620, to: 2800, bg: "atap", camFrom: 1.1, camTo: 1.0, camY: VH * 0.6,
    actors: [{ x: VW * 0.44, coat: COAT_A, mood: "happy", armR: 18, hold: <Phone glow={0} />, scale: 1.22 }] },
  // 15 · insight — cermin, close pelan
  { from: 2800, to: 2980, bg: "cermin", camFrom: 1.34, camTo: 1.54, camY: 620,
    actors: [{ x: VW * 0.5, coat: COAT_A, mood: "happy", look: [0, -8], scale: 2.7 }] },
  // 16 · CTA — kafe, dua tokoh
  { from: 2980, to: FILM_FRAMES, bg: "kafe", camFrom: 1.12, camTo: 1.0, camY: VH * 0.58,
    actors: [
      { x: VW * 0.38, coat: COAT_A, mood: "happy", armR: -40, scale: 1.16 },
      { x: VW * 0.72, coat: COAT_B, mood: "happy", hair: "bun", scale: 1.16, facing: -1 },
    ] },
];

export const StalkingFilm: React.FC = () => {
  const f = useCurrentFrame();
  const idx = BEATS.findIndex((x) => f >= x.from && f < x.to);
  const k = idx < 0 ? BEATS.length - 1 : idx;
  const b = BEATS[k];
  const edge = clamp01(ramp(f, b.from, b.from + 6));
  return (
    <AbsoluteFill style={{ backgroundColor: "#101728" }}>
      <svg width={VW} height={VH} viewBox={`0 0 ${VW} ${VH}`}>
        <Scene f={f} b={b} k={k} />
        <rect width={VW} height={VH} fill="#000" opacity={(1 - edge) * 0.3} />
      </svg>
      <Captions f={f} words={WORDS} chunks={CHUNKS} y={1640} />
      <Sequence from={15} durationInFrames={FILM_FRAMES - 15}>
        <Audio src={staticFile("projects/stalking/narration.wav")} />
      </Sequence>
    </AbsoluteFill>
  );
};

import React from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame, Sequence } from "remotion";
import { Captions, Figure, Grain, VH, VW, blinkAt, clamp01, eio, eout, lerp, ramp } from "../../kit";
import { KartuDM, KartuGrid, KartuStory, KartuChat, Chip, Plakat } from "../../cards";
import { tokoh } from "../../tokoh";
import { CHUNKS, VOICE_END, WORDS } from "./words";

export const FILM_FRAMES = VOICE_END + 90;

/* ============================================================
   "STALKING 2019" — script dari sosmed, digambar ulang gaya stick figure.

   Pemetaan script -> adegan (tiap kalimat VO satu adegan):
   1  jam 2 pagi, jempol ke bawah        kamar   · kartu GRID 2019
   2  sampai ketemu foto 2019            kamar   · grid zoom
   3  pasti lo pernah                    kafe    · dua tokoh + DM
   4  lo nemu foto pakai seragam, zoom   kamar   · grid close
   5  lo nemu foto sama mantan, berhenti taman   · HP redup
   6  yang lo nggak sadar: notifikasi    cermin  · SINTA + notif
   7  bukan satu, tiga puluh             kamar   · notif beruntun
   8  dia tahu lo ngulik sampai mana     halte   · dua tokoh berjauhan
   9  masalahnya bukan penasaran         atap    · sendirian
   10 kelihatan nggak punya hal lain     kafe    · dua tokoh kontras
   11 tiga hal                           taman   · angkat tangan
   12 satu: scroll boleh, like jangan    kamar   · grid + HP
   13 dua: tanya langsung                halte   · dua tokoh
   14 tiga: tutup IG, cari cerita        atap    · HP mati
   15 insight                            cermin  · close
   16 CTA simpan                         kafe    · dua tokoh
   ============================================================ */

const INK2 = "#16161d";

type Mood = "neutral" | "worried" | "sly" | "happy" | "surprised" | "sad";

/* ---------- latar ---------- */
type BgProps = { f: number };
const Base: React.FC<{ children: React.ReactNode; sky: string; floor: string; ground: number; f: number }> =
  ({ children, sky, floor, ground, f }) => {
    const fl = 0.95 + Math.sin(f * 0.19) * 0.04 + Math.sin(f * 0.07) * 0.02;
    return (
      <g>
        <rect width={VW} height={VH} fill={sky} />
        {children}
        <rect y={ground} width={VW} height={VH - ground} fill={floor} />
        <rect y={ground} width={VW} height={4} fill="#2a3350" opacity={0.9} />
        <ellipse cx={VW / 2} cy={ground + 54} rx={300} ry={46} fill="#ffeec8" opacity={0.06 * fl} />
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
      <rect key={i} x={(i % 4) * 270} y={160 + Math.floor(i / 4) * 300} width={268} height={298}
        fill="none" stroke="#22363e" strokeWidth={3} />
    ))}
    <rect x={230} y={300} width={620} height={720} rx={14} fill="#0b1a22" stroke="#31474f" strokeWidth={8} />
    <rect x={250} y={320} width={580} height={680} rx={10} fill="#1d3a44" opacity={0.55} />
    <rect x={250} y={320} width={190} height={680} rx={10} fill="#8fd0ff" opacity={0.06} />
    <rect x={330} y={1060} width={420} height={40} fill="#243840" />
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
  </Base>
);

const Halte: React.FC<BgProps> = ({ f }) => (
  <Base sky="#0b1119" floor="#080c11" ground={1540} f={f}>
    <rect y={160} width={VW} height={1380} fill="#141a22" />
    {Array.from({ length: 9 }).map((_, r) =>
      Array.from({ length: 7 }).map((__, c) => (
        <rect key={`${r}-${c}`} x={c * 170 - (r % 2) * 85} y={200 + r * 120} width={158} height={108}
          fill="none" stroke="#1c242e" strokeWidth={3} />
      ))
    )}
    <rect x={760} y={540} width={10} height={1000} fill="#242c38" />
    <circle cx={765} cy={520} r={42} fill="#cfe4ff" opacity={0.9} />
    <circle cx={765} cy={520} r={230} fill="#cfe4ff" opacity={0.1} />
  </Base>
);

const Atap: React.FC<BgProps> = ({ f }) => (
  <Base sky="#080d1c" floor="#0a0f18" ground={1530} f={f}>
    {Array.from({ length: 26 }).map((_, i) => (
      <circle key={i} cx={(i * 137) % VW} cy={200 + ((i * 91) % 700)} r={1.8 + (i % 3)}
        fill="#fff" opacity={0.5 + (i % 4) * 0.12} />
    ))}
    <circle cx={820} cy={330} r={70} fill="#f4f0dc" opacity={0.92} />
    <circle cx={820} cy={330} r={190} fill="#f4f0dc" opacity={0.08} />
    {[[0, 700], [180, 620], [420, 760], [580, 660], [790, 720], [980, 640]].map(([x, y], i) => (
      <rect key={i} x={x} y={y} width={150} height={1530 - y} fill="#111a2c" />
    ))}
  </Base>
);

const BGS: Record<string, React.FC<BgProps>> = { kamar: Kamar, cermin: Cermin, kafe: Kafe, taman: Taman, halte: Halte, atap: Atap };

/* ---------- properti ---------- */
const Phone: React.FC<{ glow?: number }> = ({ glow = 1 }) => (
  <g>
    <rect x={-26} y={-44} width={52} height={88} rx={9} fill="#141a2a" stroke={INK2} strokeWidth={6} />
    <rect x={-19} y={-37} width={38} height={74} rx={5} fill="#8fd0ff" opacity={glow} />
  </g>
);
const Notif: React.FC<{ n: number; at: number; f: number; x?: number; y?: number }> = ({ n, at, f, x = 90, y = -470 }) => (
  <g>
    {Array.from({ length: n }).map((_, i) => {
      const k = ramp(f, at + i * 8, at + i * 8 + 7);
      if (k <= 0) return null;
      return (
        <g key={i} opacity={k} transform={`translate(${x + (i % 2) * 128} ${y + Math.floor(i / 2) * 72}) translate(0 ${(1 - k) * -14})`}>
          <rect x={-54} y={-25} width={108} height={50} rx={12} fill="#ff4d6d" opacity={0.94} />
          <text x={0} y={10} textAnchor="middle" fontFamily="Inter, sans-serif" fontWeight={800} fontSize={26} fill="#fff">♥</text>
        </g>
      );
    })}
  </g>
);

/* ---------- adegan ---------- */
type Actor = {
  nama: string; x: number; mood: Mood; look?: [number, number];
  armR?: number; armL?: number; headTilt?: number; sweat?: number;
  scale?: number; facing?: 1 | -1; hold?: React.ReactNode; glasses?: boolean;
};
type Beat = {
  from: number; to: number; bg: string;
  camFrom: number; camTo: number; camX?: number; camY?: number;
  actors: Actor[]; kartu?: React.ReactNode; prop?: React.ReactNode;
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
        const enter = eout(ramp(f, b.from + i * 4, b.from + 16 + i * 4));
        return (
          <Figure
            key={i}
            {...tokoh(a.nama)}
            x={a.x} y={1560 + (1 - enter) * 46} s={a.scale ?? 1.25}
            mood={a.mood}
            look={a.look ?? [0, 0]}
            blink={blinkAt(f, k * 7 + i)}
            armR={a.armR} armL={a.armL}
            headTilt={a.headTilt}
            sweat={a.sweat}
            glasses={a.glasses}
            holdR={a.hold}
            facing={a.facing ?? 1}
          />
        );
      })}
      {b.kartu}
    </g>
  );
};

const BEATS: Beat[] = [
  // 1 · jam 2 pagi, jempol ke bawah — close kamar + grid 2019
  { from: 0, to: 200, bg: "kamar", camFrom: 1.1, camTo: 1.0, camY: VH * 0.52,
    actors: [{ nama: "raka", x: VW * 0.3, mood: "neutral", look: [6, 8], armR: 44, hold: <Phone />, scale: 1.15 }],
    kartu: <KartuGrid x={VW * 0.68} y={VH * 0.42} w={470} judul="Posts · 2019" isi={9} baris={3} jam="02.13" rot={3} /> },

  // 2 · sampai ketemu foto 2019 — grid membesar, kaget
  { from: 200, to: 420, bg: "cermin", camFrom: 1.0, camTo: 1.14, camX: VW * 0.56,
    actors: [{ nama: "raka", x: VW * 0.68, mood: "surprised", look: [-8, 0], armR: 52, sweat: 0.4, scale: 1.1, facing: -1 }],
    kartu: <KartuGrid x={VW * 0.66} y={VH * 0.44} w={540} judul="Posts · 2019" isi={9} baris={3} jam="02.14" rot={2} /> },

  // 3 · pasti lo pernah — kafe, dua tokoh + DM
  { from: 420, to: 640, bg: "kafe", camFrom: 1.0, camTo: 1.08, camY: VH * 0.56,
    actors: [
      { nama: "raka", x: VW * 0.22, mood: "worried", look: [4, 2], armR: 36, hold: <Phone glow={0.8} />, sweat: 0.5, scale: 0.95 },
      { nama: "bima", x: VW * 0.5, mood: "sly", look: [4, 0], armR: 34, scale: 0.95, facing: -1, glasses: true },
    ],
    kartu: <KartuDM x={VW * 0.72} y={VH * 0.3} w={520} pesan="ngulik IG dia ya?" nama="bima" ket="Active now" jam="02.20" dari="dia" scale={1} /> },

  // 4 · foto seragam, lo zoom — close grid
  { from: 640, to: 860, bg: "halte", camFrom: 1.16, camTo: 1.3, camX: VW * 0.6,
    actors: [{ nama: "raka", x: VW * 0.5, mood: "surprised", look: [0, 4], armR: 56, sweat: 0.7, scale: 1.18 }],
    kartu: <KartuGrid x={VW * 0.68} y={VH * 0.44} w={600} judul="seragam · 2019" isi={9} baris={3} jam="02.16" rot={-2} /> },

  // 5 · foto sama mantan, berhenti — taman, HP redup
  { from: 860, to: 1080, bg: "taman", camFrom: 1.14, camTo: 1.0, camY: VH * 0.58,
    actors: [{ nama: "raka", x: VW * 0.46, mood: "sad", look: [0, 10], armR: 30, hold: <Phone glow={0.35} />, scale: 1.15 }] },

  // 6 · yang lo nggak sadar: notifikasi — SINTA di cermin
  { from: 1080, to: 1330, bg: "cermin", camFrom: 1.02, camTo: 1.12, camX: VW * 0.5,
    actors: [{ nama: "sinta", x: VW * 0.5, mood: "surprised", look: [0, 0], armR: 46, hold: <Phone />, scale: 1.15 }],
    kartu: <Notif n={4} at={1090} f={0} x={110} y={-430} /> },

  // 7 · bukan satu, tiga puluh — notif beruntun, SINTA panik
  { from: 1330, to: 1550, bg: "taman", camFrom: 1.06, camTo: 1.18, camX: VW * 0.46,
    actors: [{ nama: "sinta", x: VW * 0.5, mood: "worried", look: [0, 4], armR: 40, hold: <Phone />, sweat: 0.95, scale: 1.16 }],
    kartu: <Notif n={10} at={1335} f={0} x={130} y={-470} /> },

  // 8 · dia tahu lo ngulik sampai mana — halte, berjauhan
  { from: 1550, to: 1760, bg: "halte", camFrom: 1.0, camTo: 1.06, camY: VH * 0.58,
    actors: [
      { nama: "raka", x: VW * 0.26, mood: "worried", look: [8, 0], scale: 1.05 },
      { nama: "sinta", x: VW * 0.76, mood: "sad", look: [-8, 0], scale: 1.05, facing: -1 },
    ] },

  // 9 · masalahnya bukan penasaran — atap, sendirian
  { from: 1760, to: 1950, bg: "atap", camFrom: 1.0, camTo: 1.1, camY: VH * 0.56,
    actors: [{ nama: "raka", x: VW * 0.5, mood: "worried", scale: 1.1 }] },

  // 10 · kelihatan nggak punya hal lain — kafe, kontras dua tokoh
  { from: 1950, to: 2140, bg: "kafe", camFrom: 1.08, camTo: 1.0, camX: VW * 0.56,
    actors: [
      { nama: "raka", x: VW * 0.3, mood: "sad", look: [6, 6], sweat: 0.35, scale: 1.0 },
      { nama: "nadia", x: VW * 0.74, mood: "happy", look: [-4, 0], armR: -52, scale: 1.0, facing: -1 },
    ] },

  // 11 · tiga hal — angkat tangan
  { from: 2140, to: 2300, bg: "taman", camFrom: 1.16, camTo: 1.04, camY: VH * 0.52,
    actors: [{ nama: "raka", x: VW * 0.5, mood: "neutral", armR: -120, scale: 1.28 }],
    kartu: <Plakat x={VW * 0.5} y={VH * 0.2} teks="3 HAL" gaya="pink" ukuran={86} rot={-4} /> },

  // 12 · satu: scroll boleh, like jangan — grid + HP
  { from: 2300, to: 2450, bg: "cermin", camFrom: 1.12, camTo: 1.0, camX: VW * 0.54,
    actors: [{ nama: "raka", x: VW * 0.24, mood: "neutral", armR: 34, hold: <Phone glow={0.9} />, scale: 1.1 }],
    kartu: <KartuGrid x={VW * 0.68} y={VH * 0.42} w={480} judul="Posts · 2019" isi={9} baris={3} jam="02.30" rot={3} /> },

  // 13 · dua: tanya langsung — dua tokoh berhadapan
  { from: 2450, to: 2620, bg: "halte", camFrom: 1.0, camTo: 1.08, camY: VH * 0.56,
    actors: [
      { nama: "raka", x: VW * 0.3, mood: "happy", armR: -60, scale: 1.08 },
      { nama: "sinta", x: VW * 0.72, mood: "happy", armR: -40, scale: 1.08, facing: -1 },
    ],
    kartu: <KartuChat x={VW * 0.5} y={VH * 0.26} w={680} pesan="eh, foto 2019 lo di pantai itu di mana?" nama="sinta" dari="aku" scale={1} /> },

  // 14 · tiga: tutup IG, cari cerita — HP mati
  { from: 2620, to: 2800, bg: "atap", camFrom: 1.1, camTo: 1.0, camY: VH * 0.58,
    actors: [{ nama: "raka", x: VW * 0.44, mood: "happy", armR: 16, hold: <Phone glow={0} />, scale: 1.12 }] },

  // 15 · insight — cermin close
  { from: 2800, to: 2980, bg: "cermin", camFrom: 1.06, camTo: 1.2, camY: VH * 0.52,
    actors: [{ nama: "raka", x: VW * 0.5, mood: "happy", look: [0, -8], scale: 1.3 }] },

  // 16 · CTA simpan — kafe, dua tokoh
  { from: 2980, to: FILM_FRAMES, bg: "kafe", camFrom: 1.1, camTo: 1.0, camY: VH * 0.56,
    actors: [
      { nama: "raka", x: VW * 0.34, mood: "happy", armR: -40, scale: 1.05 },
      { nama: "sinta", x: VW * 0.72, mood: "happy", scale: 1.05, facing: -1 },
    ],
    kartu: <Plakat x={VW * 0.5} y={VH * 0.24} teks="SIMPEN" gaya="biru" ukuran={100} rot={-5} /> },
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

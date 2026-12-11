import React from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame, Sequence } from "remotion";
import { Captions, Figure, Grain, VH, VW, blinkAt, clamp01, eio, eout, lerp, ramp } from "../../kit";
import { KartuDM, Chip, Plakat } from "../../cards";
import { KartuObrolan } from "./ChatAlur";
import { tokoh } from "../../tokoh";
import { CHUNKS, VOICE_END, WORDS } from "./words";

export const FILM_FRAMES = VOICE_END + 30;

/* ============================================================
   "LO MUJI 10 KALI / MAKASIH / OBROLAN MATI" — naskah sosmed, gaya stick figure.

   Pemetaan 8 klip VO -> 8 bagian naskah (satu bagian = satu adegan):
   1 HOOK      kamar   raka         close 2.6  worried  ponsel    (vo-01, f15)
   2 GEJALA    cermin  raka          med 2.0   sad      KartuObrolan (vo-02, f211)
   3 JANJI     halte   dimas         med 2.0   happy    isyarat   (vo-03, f511)
   4 ALAT      taman   raka+sinta    wide 1.2  neutral  KartuDM   (vo-04, f684)
   5 CARA BACA kafe    bima+sinta    med 1.9   sly      Chip x2   (vo-05, f938)
   6 LARANGAN  atap    arya          wide 1.0  sad                (vo-06, f1195)
   7 INSIGHT   kamar   raka         close 2.7  neutral            (vo-07, f1377)
   8 CTA       halte   nadia         wide 1.2  happy    Plakat    (vo-08, f1539)

   Latar berurutan: kamar · cermin · halte · taman · kafe · atap · kamar · halte
   -> 6 latar unik, 0 pasangan berdampingan yang kembar.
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

/* ---------- adegan ---------- */
type Actor = {
  nama: string; x: number; mood: Mood; look?: [number, number];
  armR?: number; armL?: number; elbowR?: number; headTilt?: number; sweat?: number;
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
            armR={a.armR} armL={a.armL} elbowR={a.elbowR}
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

/* Batas adegan dari timing.json (words_muji.py, GAP 0.12):
   vo-01 f15 · vo-02 f211 · vo-03 f511 · vo-04 f684 · vo-05 f938 · vo-06 f1195
   vo-07 f1377 · vo-08 f1539 · VOICE_END 1680 frame (55,50 dtk).

   Angka kamera dihitung, bukan ditebak (sama dengan proyek yang sudah lolos review):
   close: s=2.6 kepala Y=343 -> zoom 2.15 + camY=100 menaruh kepala di y≈622, bust penuh.
   medium: s=2.0 kepala Y=624 -> zoom 1.3 + camY=700, kepala y≈601, pinggang 1324.
   wide: s=1.2 kepala Y=998 -> zoom 1.16 + camY=1150, kaki 1625 (di atas subtitle 1710). */
const BEATS: Beat[] = [
  // 1 HOOK · kamar · CLOSE-UP BUST · push-in dari wide ke wajah · ponsel di tangan
  { from: 0, to: 211, bg: "kamar", camFrom: 1.0, camTo: 2.15, camY: 100,
    actors: [{ nama: "raka", x: VW * 0.5, mood: "worried", look: [4, 8], armR: 42, hold: <Phone />, scale: 2.6 }] },

  // 2 GEJALA · cermin · MEDIUM · raka + kartu obrolan dua putaran (Raka kanan, Sinta kiri)
  // Hitungan (zoom 1.06, camY 700, camX 540): kartu x=560 w=520 h=760 y=690
  //   tepi atas 330 -> y'=307 (aman > 230) · tepi kanan 820 -> x'=837 (margin 243 > 230)
  //   raka x=130 s=1.7: badan 59..201; tangan kiri (armL 4) di x≈70, tangan kanan (armR 6)
  //   di x≈235, ponsel 191..279 -> seluruh tangan + ponsel di KIRI tepi kartu (300).
  //   Kepala y 764 (r 92) -> y'=672 · kaki 1543 -> y'=1594 (di atas subtitle 1710).
  { from: 211, to: 511, bg: "cermin", camFrom: 1.0, camTo: 1.06, camX: VW * 0.5, camY: 700,
    actors: [{ nama: "raka", x: VW * 0.12, mood: "sad", look: [7, 6], armR: 6, elbowR: -6, armL: 4, hold: <Phone glow={0.6} />, scale: 1.7 }],
    kartu: (
      <KartuObrolan x={VW * 0.5185} y={690} w={520} h={760} jam="20.14"
        pesan={[
          { dari: "raka", teks: "Kamu cantik.", jam: "20.12", frame: 214 },
          { dari: "sinta", teks: "Makasih.", jam: "20.12", frame: 242 },
          { dari: "raka", teks: "Kamu beda.", jam: "20.13", frame: 273 },
          { dari: "sinta", teks: "Makasih.", jam: "20.13", frame: 309 },
        ]}
        ketik={[336, 511]} />
    ) },

  // 3 JANJI · halte · MEDIUM · dimas angkat tangan memberi isyarat
  { from: 511, to: 684, bg: "halte", camFrom: 1.0, camTo: 1.3, camX: VW * 0.55, camY: 700,
    actors: [{ nama: "dimas", x: VW * 0.62, mood: "happy", look: [-6, -2], armR: 152, elbowR: -18, scale: 2.0, facing: -1 }] },

  // 4 ALAT · taman · WIDE · raka + sinta, kartu DM berisi satu detail + satu tanya
  { from: 684, to: 938, bg: "taman", camFrom: 1.0, camTo: 1.18, camY: 1150,
    actors: [
      { nama: "raka", x: VW * 0.30, mood: "neutral", look: [6, 0], armR: 34, hold: <Phone glow={0.8} />, scale: 1.2 },
      { nama: "sinta", x: VW * 0.70, mood: "surprised", look: [-6, 4], armR: -30, hold: <Phone glow={0.8} />, scale: 1.2, facing: -1 },
    ],
    kartu: <KartuDM x={VW * 0.5} y={680} w={560} pesan="Pantainya di mana? Fotonya bagus, langitnya pas banget." nama="sinta" dari="aku" jam="19.12" /> },

  // 5 CARA BACA · kafe · MEDIUM · bima + sinta, dua chip hasil baca jawaban
  // chip y 380/500 + camY 760 zoom 1.12 -> chip teratas tepi atas y≈302 (aman, > 230)
  { from: 938, to: 1195, bg: "kafe", camFrom: 1.0, camTo: 1.12, camX: VW * 0.5, camY: 760,
    actors: [
      { nama: "bima", x: VW * 0.32, mood: "sly", look: [8, -2], armR: 30, scale: 1.7 },
      { nama: "sinta", x: VW * 0.72, mood: "neutral", look: [-8, 0], armR: -24, scale: 1.7, facing: -1 },
    ],
    kartu: (
      <g>
        <Chip x={VW * 0.5} y={380} teks="cerita lanjut" warna="#C9E4CF" ukuran={32} />
        <Chip x={VW * 0.5} y={500} teks="jawab singkat" warna="#DDD6F3" ukuran={32} />
      </g>
    ) },

  // 6 LARANGAN · atap · WIDE · arya berhenti mengetik, kamera mundur pelan
  { from: 1195, to: 1377, bg: "atap", camFrom: 1.15, camTo: 1.0, camY: 1150,
    actors: [{ nama: "arya", x: VW * 0.5, mood: "sad", look: [0, 10], armR: 14, hold: <Phone glow={0.35} />, scale: 1.0 }] },

  // 7 INSIGHT · kamar · CLOSE-UP BUST · push-in, ekspresi tenang
  { from: 1377, to: 1539, bg: "kamar", camFrom: 1.0, camTo: 2.15, camY: 100,
    actors: [{ nama: "raka", x: VW * 0.5, mood: "neutral", look: [0, -6], scale: 2.7 }] },

  // 8 CTA · halte · WIDE · nadia simpan contoh + plakat
  { from: 1539, to: FILM_FRAMES, bg: "halte", camFrom: 1.0, camTo: 1.2, camY: 1150,
    actors: [{ nama: "nadia", x: VW * 0.62, mood: "happy", look: [-6, 0], armR: -44, hold: <Phone glow={0.9} />, scale: 1.2, facing: -1 }],
    kartu: <Plakat x={VW * 0.5} y={560} teks="SIMPEN CONTOHNYA" gaya="pink" ukuran={76} maks={12} rot={-4} /> },
];

export const MujiMakasihFilm: React.FC = () => {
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
      {/* scrim: gradien gelap tipis di area subtitle supaya teks putih tetap terbaca
          saat adegan close-up (dada kaos mengisi bawah layar) */}
      <div style={{ position: "absolute", left: 0, right: 0, top: VH - 420, height: 420,
        background: "linear-gradient(to bottom, rgba(4,6,16,0) 0%, rgba(4,6,16,0.55) 55%, rgba(4,6,16,0.72) 100%)" }} />
      <Captions f={f} words={WORDS} chunks={CHUNKS} y={1710} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 1852, textAlign: "center",
        fontFamily: "Inter, sans-serif", fontWeight: 700, fontSize: 30, letterSpacing: 1.5,
        color: "#ffffff", opacity: 0.42 }}>nagabook.id</div>
      <Sequence from={15} durationInFrames={FILM_FRAMES - 15}>
        <Audio src={staticFile("projects/muji-makasih-obrolan-mati/narration.wav")} />
      </Sequence>
    </AbsoluteFill>
  );
};

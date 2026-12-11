import React from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame, Sequence } from "remotion";
import { Captions, Figure, Grain, VH, VW, blinkAt, clamp01, eio, eout, lerp, ramp } from "../../kit";
import { KartuDM, Chip, Plakat } from "../../cards";
import { KartuObrolan } from "./ChatAlur";
import { tokoh } from "../../tokoh";
import { CHUNKS, VOICE_END, WORDS } from "./words";

export const FILM_FRAMES = VOICE_END + 30;

/* ============================================================
   "LO MUJI 10 KALI / MAKASIH / OBROLAN MATI" — versi FINAL.
   Brief: 2026-12-11_muji-makasih-final (sosmed). Hook diperbaiki.

   Perubahan utama dibanding versi sebelumnya:
   - LATAR DOMINAN TERANG. Semua 6 latar digambar ulang dengan palet
     krem/putih/siang (brief: "latar dominan terang, bukan gelap").
     Konsekuensinya subtitle pakai tinta gelap + scrim krem, bukan
     teks putih + scrim gelap.
   - Hook diucapkan urut sesuai brief: [tegas] Lo muji 10 kali, dibales
     makasih. [penasaran] Pernah nggak sih lo muji cewek incaran lo,
     habis itu obrolannya malah mati?
   - Adegan 2: EMPAT bubble terpisah bergantian (Raka kanan biru,
     Sinta kiri abu), jeda mengetik setelah balasan kedua, Raka
     kehabisan kata.

   Pemetaan 8 klip VO -> 8 adegan:
   1 HOOK      kamar   raka         close 2.6  worried  ponsel    (vo-01, f15)
   2 GEJALA    cermin  raka          med 1.7   sad      KartuObrolan (vo-02, f240)
   3 JANJI     halte   dimas         med 2.0   happy    isyarat   (vo-03, f561)
   4 ALAT      taman   raka+sinta    wide 1.2  neutral  KartuDM   (vo-04, f721)
   5 CARA BACA kafe    bima+sinta    med 1.7   sly      Chip x2   (vo-05, f1004)
   6 LARANGAN  atap    arya          wide 1.0  sad                (vo-06, f1251)
   7 INSIGHT   kamar   raka         close 2.7  neutral            (vo-07, f1435)
   8 CTA       halte   nadia         wide 1.2  happy    Plakat    (vo-08, f1626)

   Latar berurutan: kamar · cermin · halte · taman · kafe · atap · kamar · halte
   -> 6 latar unik, 0 pasangan berdampingan kembar.
   ============================================================ */

const INK2 = "#22222b";

type Mood = "neutral" | "worried" | "sly" | "happy" | "surprised" | "sad";

/* ---------- latar TERANG ---------- */
type BgProps = { f: number };
const Base: React.FC<{ children: React.ReactNode; sky: string; floor: string; ground: number; f: number }> =
  ({ children, sky, floor, ground, f }) => {
    const fl = 0.94 + Math.sin(f * 0.19) * 0.04 + Math.sin(f * 0.07) * 0.02;
    return (
      <g>
        <rect width={VW} height={VH} fill={sky} />
        {children}
        <rect y={ground} width={VW} height={VH - ground} fill={floor} />
        <rect y={ground} width={VW} height={5} fill="#C9B79B" opacity={0.85} />
        <ellipse cx={VW / 2} cy={ground + 46} rx={330} ry={44} fill="#ffffff" opacity={0.35 * fl} />
        <Grain id={`g${ground}`} opacity={0.045} />
      </g>
    );
  };

/* kamar terang pagi — dinding krem, jendela besar, cahaya matahari lembut */
const Kamar: React.FC<BgProps> = ({ f }) => (
  <Base sky="#FDF5E8" floor="#EFDCC0" ground={1500} f={f}>
    <rect y={150} width={VW} height={1350} fill="#FBF0DC" />
    {/* jendela besar kiri */}
    <rect x={80} y={280} width={360} height={470} rx={10} fill="#E7D3B4" />
    <rect x={98} y={298} width={324} height={434} rx={6} fill="#D3EBF9" />
    <circle cx={250} cy={420} r={58} fill="#FFEFB4" />
    <circle cx={250} cy={420} r={150} fill="#FFEFB4" opacity={0.34} />
    <path d="M 98,298 L 422,298" stroke="#E7D3B4" strokeWidth={12} />
    <path d="M 260,298 L 260,732" stroke="#E7D3B4" strokeWidth={10} />
    {/* berkas cahaya */}
    <path d="M 120,740 L 470,1200 L 300,1200 L 40,800 Z" fill="#FFF3CE" opacity={0.34} />
    {/* meja + lampu kanan */}
    <rect x={760} y={1040} width={230} height={20} rx={6} fill="#E2C79C" />
    <rect x={800} y={1060} width={16} height={440} fill="#D8BC90" />
    <rect x={930} y={1060} width={16} height={440} fill="#D8BC90" />
    <rect x={840} y={960} width={70} height={84} rx={8} fill="#FFD98A" />
    <circle cx={875} cy={1000} r={180} fill="#FFD98A" opacity={0.16} />
    {/* bingkai foto di dinding */}
    <rect x={640} y={330} width={170} height={130} rx={6} fill="#F6E2C8" stroke="#E0C9A6" strokeWidth={7} />
    <rect x={658} y={348} width={134} height={94} rx={4} fill="#CDE7F5" />
  </Base>
);

/* kamar mandi terang — ubin putih, cermin, cahaya siang bersih */
const Cermin: React.FC<BgProps> = ({ f }) => (
  <Base sky="#F7FBFC" floor="#E7EFF1" ground={1520} f={f}>
    <rect y={150} width={VW} height={1370} fill="#F3F9FA" />
    {Array.from({ length: 16 }).map((_, i) => (
      <rect key={i} x={(i % 4) * 270} y={150 + Math.floor(i / 4) * 340} width={268} height={338}
        fill="none" stroke="#DFEAED" strokeWidth={4} />
    ))}
    {/* cermin besar */}
    <rect x={230} y={290} width={620} height={740} rx={16} fill="#EFCBA6" />
    <rect x={252} y={312} width={576} height={696} rx={10} fill="#E4F2F8" />
    <path d="M 300,1008 L 380,312 L 470,312 L 400,1008 Z" fill="#FFFFFF" opacity={0.42} />
    {/* wastafel */}
    <rect x={300} y={1070} width={480} height={34} rx={8} fill="#F7F2E9" stroke="#DCCFBB" strokeWidth={4} />
    <ellipse cx={540} cy={1072} rx={86} ry={18} fill="#E9EFF1" />
    <rect x={520} y={1000} width={14} height={54} rx={6} fill="#CFC3B2" />
  </Base>
);

/* kafe terang dekat jendela — cahaya siang hangat, meja kayu muda */
const Kafe: React.FC<BgProps> = ({ f }) => (
  <Base sky="#FDF3E2" floor="#F1E1C9" ground={1490} f={f}>
    <rect y={150} width={VW} height={1340} fill="#FCF2E0" />
    {/* jendela kiri */}
    <rect x={50} y={260} width={430} height={560} rx={10} fill="#E3CBA8" />
    <rect x={68} y={278} width={394} height={524} rx={6} fill="#DCEFFA" />
    <rect x={68} y={520} width={394} height={282} fill="#EAF6FD" />
    <path d="M 265,278 L 265,802" stroke="#E3CBA8" strokeWidth={10} />
    {/* lampu gantung */}
    {[0, 1, 2].map((i) => (
      <g key={i}>
        <rect x={640 + i * 150} y={-20} width={5} height={250} fill="#DCCBB2" />
        <path d={`M ${610 + i * 150},232 L ${672 + i * 150},232 L ${656 + i * 150},180 L ${626 + i * 150},180 Z`} fill="#FFD98A" />
        <circle cx={641 + i * 150} cy={224} r={130} fill="#FFD98A" opacity={0.14} />
      </g>
    ))}
    {/* meja kayu muda */}
    <rect x={0} y={1150} width={VW} height={46} rx={10} fill="#E5C79A" />
    <rect x={0} y={1196} width={VW} height={16} fill="#D8B98B" />
  </Base>
);

/* taman pantai cerah sore — langit biru muda, dedaunan hijau natural */
const Taman: React.FC<BgProps> = ({ f }) => (
  <Base sky="#D8F0FB" floor="#F7E8C8" ground={1520} f={f}>
    <rect y={150} width={VW} height={1370} fill="#E6F6FD" />
    {/* matahari */}
    <circle cx={800} cy={430} r={86} fill="#FFF2B8" />
    <circle cx={800} cy={430} r={230} fill="#FFF2B8" opacity={0.34} />
    {/* pohon */}
    {[[-40, 1.15], [250, 0.9], [900, 1.0]].map(([x, s], i) => (
      <g key={i} transform={`translate(${x} 1210) scale(${s})`}>
        <rect x={-18} y={-250} width={36} height={270} rx={8} fill="#D9BE9A" />
        <ellipse cx={0} cy={-320} rx={155} ry={126} fill="#BFE3B8" />
        <ellipse cx={-40} cy={-360} rx={96} ry={78} fill="#CFEDC8" />
      </g>
    ))}
    {/* tiang lampu taman */}
    <rect x={690} y={620} width={10} height={900} fill="#CBB79C" />
    <circle cx={695} cy={600} r={40} fill="#FFF6D2" />
    <circle cx={695} cy={600} r={170} fill="#FFF6D2" opacity={0.3} />
    {/* bangku */}
    <rect x={330} y={1330} width={420} height={36} rx={8} fill="#DCBE99" />
    <rect x={360} y={1366} width={18} height={110} fill="#CFB08A" />
    <rect x={700} y={1366} width={18} height={110} fill="#CFB08A" />
  </Base>
);

/* halte terbuka siang — langit terang, cahaya matahari lembut */
const Halte: React.FC<BgProps> = ({ f }) => (
  <Base sky="#D9EFFB" floor="#EBE6DB" ground={1540} f={f}>
    <rect y={150} width={VW} height={1390} fill="#E9F4FB" />
    {/* ubin dinding belakang */}
    {Array.from({ length: 7 }).map((_, r) =>
      Array.from({ length: 8 }).map((__, c) => (
        <rect key={`${r}-${c}`} x={c * 150 - (r % 2) * 75} y={190 + r * 130} width={142} height={118}
          fill="none" stroke="#DCE6EA" strokeWidth={3} />
      ))
    )}
    {/* tiang lampu halte */}
    <rect x={760} y={520} width={12} height={1020} fill="#CBB79C" />
    <circle cx={766} cy={500} r={44} fill="#FFF6D2" />
    <circle cx={766} cy={500} r={200} fill="#FFF6D2" opacity={0.3} />
    {/* kanopi halte */}
    <path d="M 60,470 L 620,470 L 620,510 L 60,510 Z" fill="#F7F1E6" stroke="#DFD2BC" strokeWidth={5} />
    <rect x={90} y={510} width={14} height={430} fill="#DCCFB8" />
    <rect x={580} y={510} width={14} height={430} fill="#DCCFB8" />
  </Base>
);

/* rooftop terang menjelang senja — langit biru-oranye lembut */
const Atap: React.FC<BgProps> = ({ f }) => (
  <Base sky="#FBE4C9" floor="#EADFD1" ground={1530} f={f}>
    <rect y={150} width={VW} height={1390} fill="#FCEBD6" />
    <rect y={150} width={VW} height={420} fill="#CFE4F4" opacity={0.85} />
    <circle cx={820} cy={520} r={78} fill="#FFD9A0" />
    <circle cx={820} cy={520} r={230} fill="#FFD9A0" opacity={0.3} />
    {/* gedung-gedung kota */}
    {[[0, 720], [180, 640], [420, 780], [580, 680], [790, 740], [980, 660]].map(([x, y], i) => (
      <g key={i}>
        <rect x={x} y={y} width={150} height={1530 - y} fill={i % 2 ? "#E4DCE8" : "#EFE2CE"} />
        {[0, 1, 2].map((r) =>
          [0, 1, 2].map((c) => (
            <rect key={`${r}${c}`} x={x + 18 + c * 42} y={y + 26 + r * 60} width={26} height={34}
              rx={3} fill="#FFFFFF" opacity={0.55} />
          ))
        )}
      </g>
    ))}
    {/* pagar rooftop */}
    <rect x={0} y={1440} width={VW} height={10} fill="#D6C6AE" />
    {Array.from({ length: 18 }).map((_, i) => (
      <rect key={i} x={i * 62} y={1440} width={7} height={100} fill="#D6C6AE" />
    ))}
  </Base>
);

const BGS: Record<string, React.FC<BgProps>> = { kamar: Kamar, cermin: Cermin, kafe: Kafe, taman: Taman, halte: Halte, atap: Atap };

/* ---------- properti ---------- */
const Phone: React.FC<{ glow?: number }> = ({ glow = 1 }) => (
  <g>
    <rect x={-26} y={-44} width={52} height={88} rx={9} fill="#2A2A33" stroke={INK2} strokeWidth={5} />
    <rect x={-19} y={-37} width={38} height={74} rx={5} fill="#8FD4FF" opacity={glow} />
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

/* Batas adegan dari timing.json (words_final.py, GAP 0.10):
   vo-01 f15 · vo-02 f240 · vo-03 f561 · vo-04 f721 · vo-05 f1004 · vo-06 f1251
   vo-07 f1435 · vo-08 f1626 · VOICE_END 1772 frame (59,0 dtk). */
const BEATS: Beat[] = [
  // 1 HOOK · kamar terang · CLOSE-UP BUST · push-in · ponsel TERLIHAT utuh
  // Dihitung (origin tokoh y=1560, transform y' = camY + (y-camY)*zoom):
  //   s=2.2, zoom 1.7, camY=620 -> kepala y'≈467 (r 202, tepi atas 265 > 230),
  //   dagu ≈669, pinggul y'≈1507 (di atas subtitle 1710) = bust shot, kaki keluar frame.
  //   tangan kanan (armR 25, elbow -30) x'≈812, ponsel ±57 -> tepi 869 < 1080 (tidak terpotong).
  { from: 0, to: 240, bg: "kamar", camFrom: 1.0, camTo: 1.7, camY: 620,
    actors: [{ nama: "raka", x: VW * 0.5, mood: "worried", look: [4, 8], armR: 25, elbowR: -30, hold: <Phone />, scale: 2.2 }] },

  // 2 GEJALA · cermin · MEDIUM · 4 bubble terpisah bergantian (Raka kanan, Sinta kiri)
  // zoom 1.04, camY 700, camX 540: kartu x=560 w=520 h=760 y=690
  //   tepi atas 310 -> y'=294 (aman > 230) · tepi kanan 820 -> x'=831 (margin 249)
  //   raka x=157 s=1.7: badan 75..239; tangan kiri (armL 4) + ponsel berakhir di x~53
  //   -> x'=33 di zoom penuh, tidak terpotong. Seluruh tangan di KIRI tepi kartu (286).
  { from: 240, to: 561, bg: "cermin", camFrom: 1.0, camTo: 1.04, camX: VW * 0.5, camY: 700,
    actors: [{ nama: "raka", x: VW * 0.145, mood: "sad", look: [7, 6], armR: 6, elbowR: -6, armL: 4, hold: <Phone glow={0.6} />, scale: 1.7 }],
    kartu: (
      <KartuObrolan x={VW * 0.5185} y={690} w={520} h={760} jam="20.14"
        pesan={[
          { dari: "raka", teks: "Kamu cantik.", jam: "20.12", frame: 246 },
          { dari: "sinta", teks: "Makasih.", jam: "20.12", frame: 284 },
          { dari: "raka", teks: "Kamu beda.", jam: "20.13", frame: 320 },
          { dari: "sinta", teks: "Makasih.", jam: "20.13", frame: 359 },
        ]}
        ketik={[392, 500]} />
    ) },

  // 3 JANJI · halte · MEDIUM · dimas memberi isyarat satu jari
  { from: 561, to: 721, bg: "halte", camFrom: 1.0, camTo: 1.3, camX: VW * 0.55, camY: 700,
    actors: [{ nama: "dimas", x: VW * 0.62, mood: "happy", look: [-6, -2], armR: 152, elbowR: -18, scale: 2.0, facing: -1 }] },

  // 4 ALAT · taman · WIDE · raka + sinta, kartu DM satu detail + satu tanya
  { from: 721, to: 1004, bg: "taman", camFrom: 1.0, camTo: 1.18, camY: 1150,
    actors: [
      { nama: "raka", x: VW * 0.30, mood: "neutral", look: [6, 0], armR: 34, hold: <Phone glow={0.8} />, scale: 1.2 },
      { nama: "sinta", x: VW * 0.70, mood: "surprised", look: [-6, 4], armR: -30, hold: <Phone glow={0.8} />, scale: 1.2, facing: -1 },
    ],
    kartu: <KartuDM x={VW * 0.5} y={680} w={560} pesan="Pantainya di mana? Fotonya bagus, langitnya pas banget." nama="sinta" dari="aku" jam="19.12" /> },

  // 5 CARA BACA · kafe · MEDIUM · bima + sinta, dua chip hasil baca jawaban
  { from: 1004, to: 1251, bg: "kafe", camFrom: 1.0, camTo: 1.12, camX: VW * 0.5, camY: 760,
    actors: [
      { nama: "bima", x: VW * 0.32, mood: "sly", look: [8, -2], armR: 30, scale: 1.7 },
      { nama: "sinta", x: VW * 0.72, mood: "neutral", look: [-8, 0], armR: -24, scale: 1.7, facing: -1 },
    ],
    kartu: (
      <g>
        <Chip x={VW * 0.5} y={380} teks="cerita lanjut" warna="#CDEBD5" ukuran={32} />
        <Chip x={VW * 0.5} y={500} teks="jawab singkat" warna="#E1DAF6" ukuran={32} />
      </g>
    ) },

  // 6 LARANGAN · atap · WIDE · arya berhenti mengetik, kamera mundur pelan
  { from: 1251, to: 1435, bg: "atap", camFrom: 1.15, camTo: 1.0, camY: 1150,
    actors: [{ nama: "arya", x: VW * 0.5, mood: "sad", look: [0, 10], armR: 14, hold: <Phone glow={0.35} />, scale: 1.0 }] },

  // 7 INSIGHT · kamar · CLOSE-UP BUST · push-in, ekspresi tenang
  { from: 1435, to: 1626, bg: "kamar", camFrom: 1.0, camTo: 2.15, camY: 100,
    actors: [{ nama: "raka", x: VW * 0.5, mood: "neutral", look: [0, -6], scale: 2.7 }] },

  // 8 CTA · halte · WIDE · nadia simpan contoh + plakat
  { from: 1626, to: FILM_FRAMES, bg: "halte", camFrom: 1.0, camTo: 1.2, camY: 1150,
    actors: [{ nama: "nadia", x: VW * 0.62, mood: "happy", look: [-6, 0], armR: -44, hold: <Phone glow={0.9} />, scale: 1.2, facing: -1 }],
    kartu: <Plakat x={VW * 0.5} y={560} teks="SIMPEN CONTOHNYA" gaya="pink" ukuran={72} maks={12} rot={-4} /> },
];

export const MujiFinalFilm: React.FC = () => {
  const f = useCurrentFrame();
  const idx = BEATS.findIndex((x) => f >= x.from && f < x.to);
  const k = idx < 0 ? BEATS.length - 1 : idx;
  const b = BEATS[k];
  const edge = clamp01(ramp(f, b.from, b.from + 6));
  return (
    <AbsoluteFill style={{ backgroundColor: "#FDF5E8" }}>
      <svg width={VW} height={VH} viewBox={`0 0 ${VW} ${VH}`}>
        <Scene f={f} b={b} k={k} />
        <rect width={VW} height={VH} fill="#FFFFFF" opacity={(1 - edge) * 0.34} />
      </svg>
      {/* scrim TERANG di area subtitle: latar dominan terang, jadi teks pakai tinta gelap
          dan gradasi krem tipis supaya tetap terbaca saat badan tokoh masuk area bawah */}
      <div style={{ position: "absolute", left: 0, right: 0, top: VH - 430, height: 430,
        background: "linear-gradient(to bottom, rgba(255,250,240,0) 0%, rgba(255,250,240,0.62) 52%, rgba(255,250,240,0.94) 100%)" }} />
      <Captions f={f} words={WORDS} chunks={CHUNKS} y={1710} dark />
      <div style={{ position: "absolute", left: 0, right: 0, top: 1852, textAlign: "center",
        fontFamily: "Inter, sans-serif", fontWeight: 700, fontSize: 30, letterSpacing: 1.5,
        color: "#2A2A33", opacity: 0.5 }}>nagabook.id</div>
      <Sequence from={15} durationInFrames={FILM_FRAMES - 15}>
        <Audio src={staticFile("projects/muji-makasih-final/narration.wav")} />
      </Sequence>
    </AbsoluteFill>
  );
};

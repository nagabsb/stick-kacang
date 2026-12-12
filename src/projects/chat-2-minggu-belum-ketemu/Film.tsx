import React from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame, Sequence } from "remotion";
import { Captions, Figure, Grain, VH, VW, blinkAt, clamp01, eio, eout, lerp, ramp } from "../../kit";
import { Chip, Plakat } from "../../cards";
import { tokoh } from "../../tokoh";
import { CHUNKS, VOICE_END, WORDS } from "./words";

export const FILM_FRAMES = VOICE_END + 30;

/* ============================================================
   "CHAT DUA MINGGU, DIA CUMA BILANG KAPAN-KAPAN" — stick-kacang.
   Brief: 2026-12-12_chat-2-minggu-belum-ketemu (sosmed). 8 adegan, urutan apa adanya.

   Pemetaan 8 klip VO -> 8 adegan (frame mulai dari timing.json):
   1 HOOK      kamar       raka          bust 2.6  worried  ponsel nyala   (vo-01 f15)
   2 GEJALA    kafe        bima + sinta  med  2.0  sad      dua ponsel    (vo-02 f200)
   3 JANJI     cermin      dimas         med  2.0  happy    satu jari     (vo-03 f563)
   4 ALAT      taman       raka + sinta  wide 1.2  neutral  ngetik        (vo-04 f706)
   5 CARA BACA halte       arya + nadia  med  1.7  sly      3 chip jawaban (vo-05 f947)
   6 LARANGAN  atap        bima          wide 1.0  neutral  tangan nahan  (vo-06 f1341)
   7 INSIGHT   kamar-siang raka          bust 2.7  happy    ponsel dibalik (vo-07 f1544)
   8 CTA       cermin      nadia         wide 1.2  happy    plakat        (vo-08 f1674)

   Latar berurutan: kamar · kafe · cermin · taman · halte · atap · kamar-siang · cermin
   -> 7 latar unik, 0 pasangan berdampingan kembar.

   KAMERA DIHITUNG, BUKAN DISALIN MENTAH DARI BRIEF.
   Transform di Scene: y' = camY + (y - camY) * zoom, origin tokoh y=1560,
   kepala di 1560 - 468*s. Angka brief (camY 630 untuk s=2.6, camY 700 untuk
   s=1.2) memotong kepala kalau dipakai apa adanya: pada s=2.6 kepala ada di
   y=343, jadi zoom di sekitar camY=630 justru MENDORONG kepala keluar atas.
   Karena itu camY digeser (bukan zoom), framing per adegan:
   - bust  : s=2.6 camY=100 zoom 2.15 -> kepala y'≈622 (r 302, tepi 320 > 230)
             s=2.7 camY=0   zoom 1.95 -> kepala y'≈577 (r 284, tepi 293)
   - medium: s=2.0 camY=770 zoom 1.0-1.3 -> kepala 624..566, kaki ≤1797
   - wide  : s=1.0-1.2 camY=1050-1150 zoom 1.0-1.3 -> kaki ≤1713 (di atas subtitle 1720)
   ============================================================ */

const INK2 = "#16161d";

type Mood = "neutral" | "worried" | "sly" | "happy" | "surprised" | "sad";
type Transisi = "fade" | "slide" | "cut";

/* ---------- latar (gelap, satu sumber cahaya) ---------- */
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

/* kamar malam — lampu tidur kanan, jendela gelap, ponsel menyala menerangi wajah */
const Kamar: React.FC<BgProps> = ({ f }) => (
  <Base sky="#101728" floor="#0a0f1c" ground={1500} f={f}>
    <rect y={160} width={VW} height={1340} fill="#18203a" />
    <rect x={90} y={300} width={330} height={430} fill="#0d1428" stroke="#2a3350" strokeWidth={6} />
    <circle cx={250} cy={430} r={52} fill="#ffeec8" opacity={0.85} />
    <circle cx={250} cy={430} r={130} fill="#ffeec8" opacity={0.1} />
    {[[160, 360], [340, 420], [200, 620], [380, 300], [130, 520]].map(([x, y], i) => (
      <circle key={i} cx={x} cy={y} r={2.6} fill="#fff" opacity={0.6} />
    ))}
    {/* kasur di belakang tokoh */}
    <rect x={-20} y={1310} width={VW + 40} height={210} rx={26} fill="#1b2540" />
    <rect x={-20} y={1290} width={VW + 40} height={44} rx={22} fill="#223054" />
    <rect x={790} y={1030} width={180} height={470} fill="#141b30" stroke="#2a3350" strokeWidth={5} />
    <rect x={830} y={940} width={100} height={92} fill="#ffd36b" opacity={0.9} />
    <circle cx={880} cy={986} r={210} fill="#ffd36b" opacity={0.1} />
  </Base>
);

/* kamar siang — versi terang dari kamar yang sama, sinar masuk dari jendela */
const KamarSiang: React.FC<BgProps> = ({ f }) => (
  <Base sky="#dceaf8" floor="#c8d6e6" ground={1500} f={f}>
    <rect y={160} width={VW} height={1340} fill="#e8f2fb" />
    <rect x={80} y={280} width={370} height={450} rx={8} fill="#b9d6ee" />
    <rect x={98} y={298} width={334} height={414} rx={5} fill="#cfe9ff" />
    <circle cx={250} cy={420} r={58} fill="#fff6cc" />
    <circle cx={250} cy={420} r={150} fill="#fff6cc" opacity={0.34} />
    <path d="M 98,298 L 432,298" stroke="#b9d6ee" strokeWidth={12} />
    <path d="M 265,298 L 265,712" stroke="#b9d6ee" strokeWidth={10} />
    <path d="M 120,740 L 470,1200 L 300,1200 L 40,800 Z" fill="#ffffff" opacity={0.42} />
    <rect x={-20} y={1310} width={VW + 40} height={210} rx={26} fill="#f2f7fc" />
    <rect x={-20} y={1290} width={VW + 40} height={44} rx={22} fill="#e2edf7" />
    <rect x={790} y={1030} width={180} height={470} fill="#dbe7f2" stroke="#c2d3e2" strokeWidth={5} />
    <rect x={830} y={960} width={100} height={80} rx={8} fill="#ffe9a8" />
  </Base>
);

/* kamar mandi — ubin, cermin besar */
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

/* kafe malam — jendela gelap, tiga lampu gantung */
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

/* taman malam — lampu jalan, pohon */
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

/* halte — ubin dinding, kanopi, lampu */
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
    <path d="M 60,470 L 620,470 L 620,510 L 60,510 Z" fill="#1b2430" stroke="#2b3542" strokeWidth={5} />
    <rect x={90} y={510} width={14} height={430} fill="#242c38" />
    <rect x={580} y={510} width={14} height={430} fill="#242c38" />
  </Base>
);

/* atap — langit malam, gedung kota */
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
    <rect x={0} y={1440} width={VW} height={8} fill="#2a3350" />
  </Base>
);

const BGS: Record<string, React.FC<BgProps>> = {
  kamar: Kamar, "kamar-siang": KamarSiang, cermin: Cermin, kafe: Kafe, taman: Taman, halte: Halte, atap: Atap,
};

/* ---------- properti ---------- */
const Phone: React.FC<{ glow?: number }> = ({ glow = 1 }) => (
  <g>
    <rect x={-26} y={-44} width={52} height={88} rx={9} fill="#141a2a" stroke={INK2} strokeWidth={6} />
    <rect x={-19} y={-37} width={38} height={74} rx={5} fill="#8fd0ff" opacity={glow} />
  </g>
);

/* chip yang muncul bergantian mengikuti frame komposisi, supaya tidak menongol sekaligus */
const ChipMuncul: React.FC<{ at: number; children: React.ReactNode }> = ({ at, children }) => {
  const f = useCurrentFrame();
  const p = clamp01(ramp(f, at, at + 12));
  if (p <= 0) return null;
  return <g opacity={p} transform={`translate(0 ${(1 - eout(p)) * 22})`}>{children}</g>;
};

/* kursi kafe di BELAKANG tokoh (digambar sebelum aktor): sandaran yang menyembul
   di kiri-kanan badan. Ini yang membuat dua tokoh di depan meja terbaca DUDUK,
   bukan berdiri di balik kounter. */
const KursiKafe: React.FC<{ x: number }> = ({ x }) => (
  <g>
    <rect x={x - 132} y={880} width={264} height={330} rx={30} fill="#2a1c12" stroke="#4a3222" strokeWidth={7} />
    <rect x={x - 108} y={908} width={216} height={14} rx={7} fill="#4a3222" />
  </g>
);

/* meja kafe di DEPAN tokoh (digambar setelah aktor): permukaan setinggi pinggang +
   apron yang menutupi paha. Kaki tokoh tetap terlihat di bawah meja (kaki di lantai) —
   itu wajar untuk orang duduk, dan justru itu yang membuat adegan tidak terbaca berdiri.
   Brief: "Bima duduk di meja kafe ... Sinta di seberang meja". */
const MejaKafe: React.FC<{ x: number; y: number; w: number }> = ({ x, y, w }) => (
  <g>
    {/* apron meja: dari bawah permukaan sampai lantai — menutupi kaki, seperti meja restoran */}
    <rect x={x - w / 2} y={y + 20} width={w} height={420} fill="#3a2618" />
    <rect x={x - w / 2} y={y + 20} width={w} height={14} fill="#4a3222" />
    {/* permukaan meja */}
    <rect x={x - w / 2} y={y} width={w} height={22} rx={7} fill="#6b4a31" />
    <rect x={x - w / 2} y={y + 22} width={w} height={7} fill="#2c1d12" />
    {/* dua cangkir kopi dengan gagang, satu di depan masing-masing tokoh */}
    {[-1, 1].map((s) => (
      <g key={s}>
        <ellipse cx={x + s * w * 0.26} cy={y - 2} rx={40} ry={13} fill="#e8dccb" />
        <ellipse cx={x + s * w * 0.26} cy={y - 9} rx={33} ry={11} fill="#7d4f2c" />
        <ellipse cx={x + s * w * 0.26} cy={y - 11} rx={25} ry={7} fill="#2e1c10" />
        <path d={`M ${x + s * w * 0.26 + s * 30},${y - 16} q ${s * 22},6 0,18`}
          fill="none" stroke="#e8dccb" strokeWidth={7} strokeLinecap="round" />
        {/* uap */}
        <path d={`M ${x + s * w * 0.26 - 8},${y - 26} q 10,-14 0,-26 M ${x + s * w * 0.26 + 10},${y - 26} q 10,-14 0,-26`}
          fill="none" stroke="#d8cfc2" strokeWidth={4} strokeLinecap="round" opacity={0.35} />
      </g>
    ))}
  </g>
);

/* ---------- adegan ---------- */
type Actor = {
  nama: string; x: number; mood: Mood; look?: [number, number];
  armR?: number; armL?: number; elbowR?: number; headTilt?: number; sweat?: number;
  scale?: number; facing?: 1 | -1; hold?: React.ReactNode; glasses?: boolean;
};
type Beat = {
  from: number; to: number; bg: string; transisi: Transisi;
  camFrom: number; camTo: number; camX?: number; camY?: number;
  actors: Actor[]; kartu?: React.ReactNode; prop?: React.ReactNode;
  depan?: React.ReactNode;   // digambar SETELAH tokoh (meja, benda yang menutupi kaki)
};

const Scene: React.FC<{ f: number; b: Beat; k: number }> = ({ f, b, k }) => {
  const p = ramp(f, b.from, b.to);
  const cam = lerp(b.camFrom, b.camTo, eio(p));
  const Bg = BGS[b.bg];
  const cx = b.camX ?? VW / 2, cy = b.camY ?? VH * 0.55;
  // transisi: slide = masuk dari kanan sedikit, fade = kartu biasa, cut = langsung
  const masuk = b.transisi === "slide" ? (1 - eout(ramp(f, b.from, b.from + 12))) * 90 : 0;
  return (
    <g transform={`translate(${masuk} 0) translate(${cx} ${cy}) scale(${cam}) translate(${-cx} ${-cy})`}>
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
      {b.depan}
      {b.kartu}
    </g>
  );
};

const BEATS: Beat[] = [
  // 1 HOOK · kamar · BUST · push-in ke wajah, ponsel menyala di tangan
  // s=2.2 kepala world 530 · zoom 1.15->1.7 di camY=620 -> kepala y' 517..468 (tepi atas 380..265)
  // tangan+ponsel x' 812, tepi kanan 909 (tidak terpotong)
  { from: 0, to: 200, bg: "kamar", transisi: "fade", camFrom: 1.15, camTo: 1.7, camY: 620,
    actors: [{ nama: "raka", x: VW * 0.5, mood: "worried", look: [4, 9], armR: 25, elbowR: -30, hold: <Phone />, scale: 2.2 }] },

  // 2 GEJALA · kafe · MEDIUM dua orang berhadapan, zoom MUNDUR (1.2 -> 1.0)
  // camY 770 s=2.0: kepala 595..624 · kaki 1694..1540 (di atas subtitle 1720)
  { from: 200, to: 563, bg: "kafe", transisi: "slide", camFrom: 1.2, camTo: 1.0, camX: VW * 0.5, camY: 770,
    actors: [
      { nama: "bima", x: VW * 0.32, mood: "sad", look: [9, 4], armR: 58, elbowR: -34, hold: <Phone glow={0.9} />, scale: 2.0 },
      { nama: "sinta", x: VW * 0.68, mood: "happy", look: [-4, 8], armR: 44, elbowR: -30, hold: <Phone glow={0.75} />, scale: 2.0, facing: -1 },
    ],
    prop: (
      <g>
        <KursiKafe x={VW * 0.32} />
        <KursiKafe x={VW * 0.68} />
      </g>
    ),
    depan: <MejaKafe x={VW * 0.5} y={1195} w={960} /> },

  // 3 JANJI · cermin · MEDIUM · dimas angkat satu jari, push-in 1.0 -> 1.2
  // kaki 1540 -> 1694, kepala 624 -> 595, tepi atas 465
  { from: 563, to: 706, bg: "cermin", transisi: "fade", camFrom: 1.0, camTo: 1.2, camX: VW * 0.55, camY: 770,
    actors: [{ nama: "dimas", x: VW * 0.62, mood: "happy", look: [-6, -2], armR: 152, elbowR: -18, scale: 2.0, facing: -1 }] },

  // 4 ALAT · taman · WIDE · raka mengetik, sinta jalan bawa kopi
  // camY 1150 zoom 1.3 -> kepala 952, kaki 1683 (di atas subtitle 1720)
  { from: 706, to: 947, bg: "taman", transisi: "slide", camFrom: 1.0, camTo: 1.3, camY: 1150,
    actors: [
      { nama: "raka", x: VW * 0.30, mood: "neutral", look: [7, 6], armR: 62, elbowR: -40, hold: <Phone glow={0.9} />, scale: 1.2 },
      { nama: "sinta", x: VW * 0.70, mood: "neutral", look: [-7, 4], armR: 30, elbowR: -26, hold: <Phone glow={0.6} />, scale: 1.2, facing: -1 },
    ] },

  // 5 CARA BACA · halte · MEDIUM · arya baca balasan, nadia melirik; tiga chip jawaban
  // s=1.7 kepala world 764 -> y'=770 (tepi 669) · chip y 340/460/580 -> 304..568 (di atas kepala)
  { from: 947, to: 1341, bg: "halte", transisi: "cut", camFrom: 1.0, camTo: 1.10, camX: VW * 0.5, camY: 700,
    actors: [
      { nama: "arya", x: VW * 0.30, mood: "sly", look: [6, 10], armR: 54, elbowR: -38, hold: <Phone glow={0.95} />, scale: 1.7 },
      { nama: "nadia", x: VW * 0.74, mood: "neutral", look: [-8, 8], armL: 26, scale: 1.7, facing: -1 },
    ],
    kartu: (
      <g>
        <ChipMuncul at={1017}>
          <Chip x={VW * 0.5} y={340} teks="Boleh, jam empat ya" warna="#C9E4CF" ukuran={30} />
        </ChipMuncul>
        <ChipMuncul at={1093}>
          <Chip x={VW * 0.5} y={460} teks="Minggu depan gimana?" warna="#DDD6F3" ukuran={30} />
        </ChipMuncul>
        <ChipMuncul at={1208}>
          <Chip x={VW * 0.5} y={580} teks="Kapan-kapan ya" warna="#E7E2DA" ukuran={30} />
        </ChipMuncul>
      </g>
    ) },

  // 6 LARANGAN · atap · WIDE · bima menahan diri, kamera mundur 1.3 -> 1.0
  { from: 1341, to: 1544, bg: "atap", transisi: "fade", camFrom: 1.3, camTo: 1.0, camY: 1050,
    actors: [{ nama: "bima", x: VW * 0.5, mood: "neutral", look: [0, 4], armR: 128, elbowR: -46, hold: <Phone glow={0.3} />, scale: 1.0 }] },

  // 7 INSIGHT · kamar siang · BUST · push-in, ponsel diletakkan menghadap bawah
  // s=2.6 kepala world 343 · zoom 1.3->1.5 di camY=60 -> kepala 428..485 (tepi atas 245..305)
  { from: 1544, to: 1674, bg: "kamar-siang", transisi: "fade", camFrom: 1.3, camTo: 1.5, camY: 60,
    actors: [{ nama: "raka", x: VW * 0.5, mood: "happy", look: [0, -4], armR: 20, elbowR: -10, scale: 2.6 }] },

  // 8 CTA · cermin · WIDE · nadia simpan ponsel + plakat
  // camY 800 zoom 1.0->1.12: kepala 998 -> 1022 (tepi atas 957) · kaki 1548 -> 1638
  // plakat y 354 ukuran 58 -> y' 354..300 (tepi atas 259) · x' 104..976, di ATAS kepala (957)
  { from: 1674, to: FILM_FRAMES, bg: "cermin", transisi: "fade", camFrom: 1.0, camTo: 1.12, camY: 800,
    actors: [{ nama: "nadia", x: VW * 0.62, mood: "happy", look: [-6, 0], armR: -46, hold: <Phone glow={0.85} />, scale: 1.2, facing: -1 }],
    kartu: <Plakat x={VW * 0.5} y={354} teks="MULAI PUNYA TANGGAL" gaya="pink" ukuran={58} maks={12} rot={-4} /> },
];

export const Chat2MingguFilm: React.FC = () => {
  const f = useCurrentFrame();
  const idx = BEATS.findIndex((x) => f >= x.from && f < x.to);
  const k = idx < 0 ? BEATS.length - 1 : idx;
  const b = BEATS[k];
  const edge = b.transisi === "cut" ? 1 : clamp01(ramp(f, b.from, b.from + 6));
  return (
    <AbsoluteFill style={{ backgroundColor: "#101728" }}>
      <svg width={VW} height={VH} viewBox={`0 0 ${VW} ${VH}`}>
        <Scene f={f} b={b} k={k} />
        <rect width={VW} height={VH} fill="#000" opacity={(1 - edge) * 0.3} />
      </svg>
      {/* scrim gelap di area subtitle: adegan bust membuat dada kaos mengisi bawah layar,
          teks putih tanpa scrim kontrasnya jatuh */}
      <div style={{ position: "absolute", left: 0, right: 0, top: VH - 420, height: 420,
        background: "linear-gradient(to bottom, rgba(4,6,16,0) 0%, rgba(4,6,16,0.55) 55%, rgba(4,6,16,0.72) 100%)" }} />
      <Captions f={f} words={WORDS} chunks={CHUNKS} y={1720} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 1852, textAlign: "center",
        fontFamily: "Inter, sans-serif", fontWeight: 700, fontSize: 30, letterSpacing: 1.5,
        color: "#ffffff", opacity: 0.42 }}>nagabook.id</div>
      <Sequence from={15} durationInFrames={FILM_FRAMES - 15}>
        <Audio src={staticFile("projects/chat-2-minggu-belum-ketemu/narration.wav")} />
      </Sequence>
    </AbsoluteFill>
  );
};

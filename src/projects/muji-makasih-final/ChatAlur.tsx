import React from "react";
import { useCurrentFrame } from "remotion";
import { loadFont } from "@remotion/google-fonts/Roboto";
import { eback, ramp, clamp01 } from "../../kit";

/* ============================================================
   KartuObrolan — kartu DM realistis (gaya Instagram DM), khusus proyek ini.

   Kenapa file sendiri, bukan src/cards.tsx: owner minta JANGAN mengubah
   font/aset global yang berdampak ke proyek lain. KartuChat/KartuDM di
   cards.tsx dipakai proyek tanda-dia-suka dan like-jam-2-pagi, jadi
   keduanya tidak disentuh sama sekali. Komponen ini hanya dipakai Film
   muji-makasih-obrolan-mati.

   Yang diperbaiki dibanding KartuChat lama:
   - SATU gelembung per pesan. Dulu empat kalimat digabung jadi satu
     gumpalan biru milik satu orang, jadi tidak terbaca siapa menjawab siapa.
   - Sisi pesan benar seperti DM asli: Raka (pemilik ponsel) di kanan,
     biru, sudut ekor kanan-bawah; Sinta di kiri, abu-abu, ekor kiri-bawah.
   - Font Roboto (font bawaan DM Android/IG), isi pesan bobot 500, jam
     kecil di dalam gelembung, garis pemisah header, kolom ketik.
   - Gelembung ditambatkan ke bawah: pesan baru masuk dari bawah dan
     mendorong yang lama ke atas dengan geseran halus (bukan lompatan).
   - Indikator "sedang mengetik" tiga titik untuk jeda setelah balasan
     kedua — visual Raka kehabisan kata.
   ============================================================ */

const { fontFamily: CHAT } = loadFont("normal", { weights: ["400", "500", "700"], subsets: ["latin"] });

const TINTA = "#101828";
const REDUP = "#8A8FA3";
const BIRU = "#3D5BFF";
const ABU = "#EDEFF7";
const GARIS = "#E7E9F2";

/* lebar teks Roboto: perkiraan per karakter, cukup akurat untuk ukuran gelembung */
const lebarHuruf = (c: string) => {
  if (c === " ") return 0.26;
  if ("iljtfrI.,!:'|;".includes(c)) return 0.31;
  if ("mwMW".includes(c)) return 0.88;
  if (c >= "A" && c <= "Z") return 0.68;
  if (c >= "0" && c <= "9") return 0.57;
  if (c === "-" || c === "?") return 0.5;
  return 0.55;
};
const lebar = (s: string, uk: number) => [...s].reduce((n, c) => n + lebarHuruf(c), 0) * uk;

const bungkus = (teks: string, uk: number, maksW: number): string[] => {
  const kata = String(teks).split(/\s+/).filter(Boolean);
  const out: string[] = [];
  let cur = "";
  for (const w of kata) {
    const coba = cur ? cur + " " + w : w;
    if (lebar(coba, uk) > maksW && cur) {
      out.push(cur);
      cur = w;
    } else cur = coba;
  }
  if (cur) out.push(cur);
  return out.length ? out : [""];
};

/* kotak dengan sudut berbeda per pojok: [kiri-atas, kanan-atas, kanan-bawah, kiri-bawah] */
const kotak = (x: number, y: number, w: number, h: number, r: [number, number, number, number]) => {
  const [tl, tr, br, bl] = r;
  return [
    `M ${x + tl},${y}`,
    `L ${x + w - tr},${y}`, `Q ${x + w},${y} ${x + w},${y + tr}`,
    `L ${x + w},${y + h - br}`, `Q ${x + w},${y + h} ${x + w - br},${y + h}`,
    `L ${x + bl},${y + h}`, `Q ${x},${y + h} ${x},${y + h - bl}`,
    `L ${x},${y + tl}`, `Q ${x},${y} ${x + tl},${y}`, "Z",
  ].join(" ");
};

export type Pesan = { dari: "raka" | "sinta"; teks: string; jam: string; frame: number };

const UK = 34;          // ukuran font isi pesan
const UKJAM = 21;       // ukuran jam di dalam gelembung
const PADX = 26;        // padding kiri/kanan dalam gelembung
const PADY = 16;
const GAP = 18;         // jarak antar gelembung
const MAKS_G = 468;     // lebar maksimum gelembung
const TINGGI_KETIK = 58;

const barisPesan = (m: Pesan) => bungkus(m.teks, UK, MAKS_G - PADX * 2 - lebar(m.jam, UKJAM) - 16);
const tinggiPesan = (m: Pesan) => barisPesan(m).length * UK * 1.32 + PADY * 2;

const Gelembung: React.FC<{ x0: number; x1: number; y: number; m: Pesan; p: number }> = ({ x0, x1, y, m, p }) => {
  if (p <= 0) return null;
  const aku = m.dari === "raka";
  const baris = barisPesan(m);
  const bw = Math.min(MAKS_G, Math.max(...baris.map((b) => lebar(b, UK))) + lebar(m.jam, UKJAM) + 16 + PADX * 2);
  const bh = baris.length * UK * 1.32 + PADY * 2;
  const bx = aku ? x1 - bw : x0;

  const op = clamp01(p * 1.6);
  const pop = eback(clamp01(p));
  const dy = (1 - clamp01(pop)) * 12;

  const bg = aku ? BIRU : ABU;
  const fg = aku ? "#FFFFFF" : TINTA;
  const fj = aku ? "rgba(255,255,255,.80)" : REDUP;
  const r: [number, number, number, number] = aku ? [26, 26, 8, 26] : [26, 26, 26, 8];
  const dasarTeks = y + PADY + UK * 0.99;

  return (
    <g opacity={op} transform={`translate(0 ${dy})`}>
      <path d={kotak(bx, y, bw, bh, r)} fill={bg} />
      {baris.map((b, i) => (
        <text key={i} x={bx + PADX} y={dasarTeks + i * UK * 1.32} fontFamily={CHAT} fontWeight={500}
          fontSize={UK} fill={fg}>{b}</text>
      ))}
      <text x={bx + bw - PADX} y={dasarTeks + (baris.length - 1) * UK * 1.32} textAnchor="end"
        fontFamily={CHAT} fontWeight={400} fontSize={UKJAM} fill={fj}>{m.jam}</text>
    </g>
  );
};

/* tiga titik "sedang mengetik" di sisi Raka */
const Ketik: React.FC<{ x1: number; y: number; f: number; mulai: number; selesai: number }> = ({ x1, y, f, mulai, selesai }) => {
  const masuk = clamp01(ramp(f, mulai, mulai + 7));
  const keluar = 1 - clamp01(ramp(f, selesai - 9, selesai));
  const op = masuk * keluar;
  if (op <= 0.01) return null;
  const bw = 104, bh = TINGGI_KETIK;
  const bx = x1 - bw;
  return (
    <g opacity={op} transform={`translate(0 ${(1 - masuk) * 10})`}>
      <path d={kotak(bx, y, bw, bh, [26, 26, 8, 26])} fill={ABU} />
      {[0, 1, 2].map((i) => {
        const q = Math.sin((f - mulai) * 0.3 - i * 0.7);
        return <circle key={i} cx={bx + 28 + i * 24} cy={y + bh / 2} r={6.5} fill={REDUP}
          opacity={0.35 + 0.65 * clamp01(q)} />;
      })}
    </g>
  );
};

export const KartuObrolan: React.FC<{
  x: number; y: number; f?: number; nama?: string; ket?: string; jam?: string;
  w?: number; h?: number; pesan: Pesan[]; ketik?: [number, number];
}> = ({ x, y, f: fMasuk, nama = "sinta", ket = "Active now", jam = "20.14", w = 560, h = 780, pesan, ketik }) => {
  const frame = useCurrentFrame();
  const f = fMasuk ?? frame;

  const y0 = -h / 2;
  const xL = -w / 2 + 26;
  const xR = w / 2 - 26;

  const yStatus = y0 + 44;
  const yHead = y0 + 106;
  const yGaris = y0 + 154;

  // munculnya tiap gelembung (0..1), dipakai untuk tinggi blok dan animasi
  const muncul = pesan.map((m) => clamp01(ramp(f, m.frame, m.frame + 10)));
  // tinggi blok bertambah halus -> gelembung lama tergeser ke atas tanpa lompatan
  const jumlahMuncul = muncul.reduce((a, b) => a + b, 0);
  const tinggiBlok = Math.max(0,
    pesan.reduce((n, m, i) => n + tinggiPesan(m) * muncul[i], 0) + GAP * (jumlahMuncul - 1));

  const zonaKetik = ketik ? TINGGI_KETIK + GAP : 0;
  const dasar = h / 2 - 104 - 22 - zonaKetik;   // dasar = tepi bawah gelembung terakhir

  let akum = 0;
  const posisi = pesan.map((m, i) => {
    const yb = dasar - tinggiBlok + akum;
    akum += (tinggiPesan(m) + GAP) * muncul[i];
    return { m, y: yb, p: muncul[i] };
  });
  const yKetik = dasar + GAP;

  return (
    <g transform={`translate(${x} ${y})`}>
      {/* bayangan + badan kartu */}
      <rect x={-w / 2 + 7} y={y0 + 12} width={w} height={h} rx={34} fill="#070a1a" opacity={0.38} />
      <rect x={-w / 2} y={y0} width={w} height={h} rx={34} fill="#FFFFFF" />

      {/* status bar */}
      <text x={-w / 2 + 30} y={yStatus} fontFamily={CHAT} fontWeight={700} fontSize={24} fill={TINTA}>{jam}</text>
      <g fill={TINTA} opacity={0.85}>
        {[0, 1, 2, 3].map((i) => (
          <rect key={i} x={w / 2 - 134 + i * 9} y={yStatus - 6 - i * 4} width={6} height={8 + i * 4} rx={2} />
        ))}
        <rect x={w / 2 - 84} y={yStatus - 17} width={34} height={17} rx={4} fill="none" stroke={TINTA} strokeWidth={2.4} />
        <rect x={w / 2 - 80} y={yStatus - 13} width={22} height={9} rx={2} />
      </g>

      {/* header percakapan */}
      <path d={`M ${-w / 2 + 34},${yHead - 13} l -13,13 l 13,13`} fill="none" stroke={TINTA}
        strokeWidth={5.5} strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={-w / 2 + 96} cy={yHead} r={27} fill="#FFC2D6" />
      <circle cx={-w / 2 + 96} cy={yHead - 6} r={8.5} fill="#fff" />
      <ellipse cx={-w / 2 + 96} cy={yHead + 13} rx={16} ry={10} fill="#fff" />
      <text x={-w / 2 + 136} y={yHead - 4} fontFamily={CHAT} fontWeight={700} fontSize={29} fill={TINTA}>{nama}</text>
      <text x={-w / 2 + 136} y={yHead + 23} fontFamily={CHAT} fontWeight={400} fontSize={22} fill={REDUP}>{ket}</text>
      <rect x={-w / 2} y={yGaris} width={w} height={2} fill={GARIS} />

      {/* gelembung pesan, berurutan: Raka kanan, Sinta kiri */}
      {posisi.map(({ m, y: yb, p }, i) => (
        <Gelembung key={i} x0={xL} x1={xR} y={yb} m={m} p={p} />
      ))}

      {/* jeda setelah balasan kedua: Raka mengetik lalu berhenti */}
      {ketik && <Ketik x1={xR} y={yKetik} f={f} mulai={ketik[0]} selesai={ketik[1]} />}

      {/* kolom ketik */}
      <rect x={-w / 2 + 28} y={h / 2 - 104} width={w - 56} height={62} rx={31} fill="#F2F3F9" />
      <circle cx={-w / 2 + 64} cy={h / 2 - 73} r={15} fill="none" stroke="#B9BDCE" strokeWidth={3} />
      <text x={-w / 2 + 98} y={h / 2 - 63} fontFamily={CHAT} fontWeight={400} fontSize={25} fill="#A8ABC8">Message...</text>
      <circle cx={w / 2 - 64} cy={h / 2 - 73} r={22} fill={BIRU} />
      <path d={`M ${w / 2 - 73},${h / 2 - 73} l 18,0 M ${w / 2 - 62},${h / 2 - 81} l 8,8 l -8,8`}
        fill="none" stroke="#fff" strokeWidth={3.4} strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
};

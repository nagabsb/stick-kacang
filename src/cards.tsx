import React from "react";
import { INK } from "./kit";

/* ============================================================
   KARTU UI — dipindah dari skill lama (kartun-bust/lib/kartu.js, canvas)
   ke React/SVG supaya bisa dipakai di Remotion.
   Jenis: dm · chat · grid · story · chip · plakat
   Semua digambar di koordinat layar 1080x1920.
   ============================================================ */

const PAPER = "#FFFFFF";
const TXT = "#1D1B3A";
const MUTED = "#8A8DA8";
const FONT = "Inter, 'DejaVu Sans', sans-serif";

const bungkus = (teks: string, maks: number): string[] => {
  const ws = String(teks).split(/\s+/);
  const out: string[] = [];
  let cur = "";
  for (const w of ws) {
    const coba = cur ? cur + " " + w : w;
    if (coba.length > maks && cur) {
      out.push(cur);
      cur = w;
    } else cur = coba;
  }
  if (cur) out.push(cur);
  return out;
};

const Kartu: React.FC<{
  x: number; y: number; w: number; h: number; rot?: number; scale?: number; children: React.ReactNode;
}> = ({ x, y, w, h, rot = 0, scale = 1, children }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${scale})`}>
    <rect x={-w / 2 + 6} y={-h / 2 + 10} width={w} height={h} rx={34} fill="#0a0a28" opacity={0.34} />
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={34} fill={PAPER} />
    {children}
  </g>
);

const StatusBar: React.FC<{ w: number; h: number; jam: string }> = ({ w, h, jam }) => (
  <g>
    <text x={-w / 2 + 30} y={-h / 2 + 44} fontFamily={FONT} fontWeight={600} fontSize={26} fill={TXT}>{jam}</text>
    {[0, 1, 2].map((i) => (
      <circle key={i} cx={w / 2 - 70 + i * 16} cy={-h / 2 + 36} r={4} fill={TXT} />
    ))}
  </g>
);

const Kepala: React.FC<{ w: number; y: number; nama: string; ket?: string }> = ({ w, y, nama, ket }) => (
  <g>
    <path d={`M ${-w / 2 + 40},${y - 12} l -12,12 l 12,12`} fill="none" stroke={TXT} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
    <circle cx={-w / 2 + 100} cy={y} r={29} fill="#FFC2D6" />
    <circle cx={-w / 2 + 100} cy={y - 6} r={9} fill="#fff" />
    <ellipse cx={-w / 2 + 100} cy={y + 14} rx={17} ry={11} fill="#fff" />
    <text x={-w / 2 + 144} y={y - 4} fontFamily={FONT} fontWeight={800} fontSize={32} fill={TXT}>{nama}</text>
    {ket && <text x={-w / 2 + 144} y={y + 22} fontFamily={FONT} fontWeight={600} fontSize={24} fill={MUTED}>{ket}</text>}
  </g>
);

const Bubble: React.FC<{
  w: number; y: number; teks: string; dari: "aku" | "dia"; warna?: string; maks?: number; uk?: number;
}> = ({ w, y, teks, dari, warna = "#3D5BFF", maks = 34, uk = 32 }) => {
  const L = bungkus(teks, maks);
  const bw = Math.min(maks * 15, Math.max(...L.map((l) => l.length)) * uk * 0.56) + 56;
  const bh = L.length * (uk + 12) + 30;
  const x0 = dari === "dia" ? -w / 2 + 30 : w / 2 - 30 - bw;
  return (
    <g>
      <rect x={x0} y={y} width={bw} height={bh} rx={26} fill={dari === "dia" ? "#E4E6F4" : warna} />
      {L.map((l, i) => (
        <text key={i} x={x0 + 26} y={y + uk + 12 + i * (uk + 12)} fontFamily={FONT} fontWeight={600}
          fontSize={uk} fill={dari === "dia" ? TXT : "#fff"}>{l}</text>
      ))}
    </g>
  );
};

const KolomKetik: React.FC<{ w: number; y: number; teks?: string }> = ({ w, y, teks = "Message..." }) => (
  <g>
    <rect x={-w / 2 + 28} y={y} width={w - 56} height={58} rx={29} fill="#F1F2F8" />
    <text x={-w / 2 + 56} y={y + 38} fontFamily={FONT} fontWeight={600} fontSize={26} fill="#A8ABC8">{teks}</text>
  </g>
);

/* ---------- DM ---------- */
export const KartuDM: React.FC<{
  x: number; y: number; pesan: string; nama?: string; ket?: string; jam?: string;
  dari?: "aku" | "dia"; w?: number; rot?: number; scale?: number;
}> = ({ x, y, pesan, nama = "sinta", ket = "Active now", jam = "20.01", dari = "dia", w = 780, rot, scale }) => {
  const L = bungkus(pesan, 28);
  const h = 300 + L.length * 46;
  return (
    <Kartu x={x} y={y} w={w} h={h} rot={rot} scale={scale}>
      <StatusBar w={w} h={h} jam={jam} />
      <Kepala w={w} y={-h / 2 + 100} nama={nama} ket={ket} />
      <Bubble w={w} y={-h / 2 + 150} teks={pesan} dari={dari} />
      <KolomKetik w={w} y={h / 2 - 88} />
    </Kartu>
  );
};

/* ---------- CHAT (dengan gambar opsional) ---------- */
export const KartuChat: React.FC<{
  x: number; y: number; pesan: string; nama?: string; ket?: string;
  dari?: "aku" | "dia"; w?: number; rot?: number; scale?: number;
}> = ({ x, y, pesan, nama = "sinta", ket = "Active now", dari = "aku", w = 760, rot, scale }) => {
  const L = bungkus(pesan, 28);
  const h = 270 + L.length * 44;
  return (
    <Kartu x={x} y={y} w={w} h={h} rot={rot} scale={scale}>
      <Kepala w={w} y={-h / 2 + 66} nama={nama} ket={ket} />
      <Bubble w={w} y={-h / 2 + 120} teks={pesan} dari={dari} maks={30} uk={30} />
      <KolomKetik w={w} y={h / 2 - 88} />
    </Kartu>
  );
};

/* ---------- GRID postingan (IG) ---------- */
const WARNA_GRID = ["#FBD3C6", "#CFE1F2", "#EFE0D2", "#C9E4CF", "#F8D4E4", "#DDD6F3", "#F6E0C5", "#D5ECEF", "#E8F4D0"];
const Hati: React.FC<{ x: number; y: number; r: number; warna: string }> = ({ x, y, r, warna }) => (
  <path
    d={`M ${x},${y + r * 0.9} C ${x - r * 1.5},${y - r * 0.1} ${x - r * 0.8},${y - r * 1.2} ${x},${y - r * 0.4} C ${x + r * 0.8},${y - r * 1.2} ${x + r * 1.5},${y - r * 0.1} ${x},${y + r * 0.9} Z`}
    fill={warna} />
);
export const KartuGrid: React.FC<{
  x: number; y: number; judul?: string; isi?: number; baris?: number; w?: number;
  jam?: string; rot?: number; scale?: number;
}> = ({ x, y, judul = "Posts · 2019", isi = 9, baris = 3, w = 640, jam = "02.13", rot, scale }) => {
  const s = w / 3;
  const h = 130 + baris * (s - 2) + 18;
  return (
    <Kartu x={x} y={y} w={w} h={h} rot={rot} scale={scale}>
      <StatusBar w={w} h={h} jam={jam} />
      <path d={`M ${-w / 2 + 44},${-h / 2 + 76} l -11,11 l 11,11`} fill="none" stroke={TXT} strokeWidth={4.5} strokeLinecap="round" strokeLinejoin="round" />
      <text x={-w / 2 + 66} y={-h / 2 + 91} fontFamily={FONT} fontWeight={800} fontSize={30} fill={TXT}>{judul}</text>
      {Array.from({ length: baris * 3 }).map((_, i) => {
        const r = Math.floor(i / 3), q = i % 3;
        const gx = -w / 2 + q * s, gy = -h / 2 + 118 + r * (s - 2);
        return (
          <g key={i}>
            <rect x={gx} y={gy} width={s - 4} height={s - 6} fill={WARNA_GRID[i % WARNA_GRID.length]} />
            {i < isi && <Hati x={gx + s / 2 - 2} y={gy + s / 2 - 4} r={30} warna={i === 4 ? "#FF2E7A" : "#FF3B6B"} />}
          </g>
        );
      })}
    </Kartu>
  );
};

/* ---------- STORY ---------- */
export const KartuStory: React.FC<{
  x: number; y: number; nama?: string; w?: number; h?: number; rot?: number; scale?: number;
}> = ({ x, y, nama = "sinta", w = 600, h = 860, rot, scale }) => (
  <Kartu x={x} y={y} w={w} h={h} rot={rot} scale={scale}>
    {/* foto kopi */}
    <rect x={-w / 2 + 8} y={-h / 2 + 96} width={w - 16} height={h - 300} fill="#CFE8F2" />
    <rect x={-w / 2 + 8} y={-h / 2 + 96 + (h - 300) * 0.55} width={w - 16} height={(h - 300) * 0.45} fill="#E9D2B0" />
    <rect x={-w * 0.28} y={-h * 0.1} width={w * 0.56} height={h * 0.34} rx={10} fill="#F5E6D2" />
    <rect x={-w * 0.24} y={-h * 0.04} width={w * 0.48} height={h * 0.22} rx={6} fill="#B0724A" />
    <ellipse cx={0} cy={-h * 0.04} rx={w * 0.24} ry={12} fill="#8E5435" />
    {/* progress + nama */}
    <rect x={-w / 2 + 22} y={-h / 2 + 22} width={w - 44} height={6} rx={3} fill="#E4E6F4" />
    <rect x={-w / 2 + 22} y={-h / 2 + 22} width={(w - 44) * 0.45} height={6} rx={3} fill="#FF2E7A" />
    <circle cx={-w / 2 + 60} cy={-h / 2 + 70} r={25} fill="#FFC2D6" />
    <text x={-w / 2 + 98} y={-h / 2 + 78} fontFamily={FONT} fontWeight={800} fontSize={26} fill={TXT}>{nama}</text>
    <KolomKetik w={w} y={h / 2 - 86} teks="Kirim pesan" />
  </Kartu>
);

/* ---------- CHIP (kapsul kecil) ---------- */
export const Chip: React.FC<{
  x: number; y: number; teks: string; warna?: string; ukuran?: number; scale?: number;
}> = ({ x, y, teks, warna = "#EEF0F7", ukuran = 32, scale = 1 }) => {
  const w = teks.length * ukuran * 0.56 + 52;
  const h = ukuran + 32;
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h / 2} fill={warna} stroke="rgba(29,27,58,.45)" strokeWidth={3} />
      <text x={0} y={ukuran * 0.36} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={ukuran} fill={TXT}>{teks}</text>
    </g>
  );
};

/* ---------- PLAKAT (label miring besar) ---------- */
const GAYA: Record<string, [string, string]> = {
  hitam: ["#111118", "#FFFFFF"],
  putih: ["#FFFFFF", "#111118"],
  pink: ["#FF2E93", "#111118"],
  biru: ["#2D5BFF", "#FFFFFF"],
  kuning: ["#FFD23F", "#111118"],
  garis: ["rgba(255,255,255,.9)", "#FF2E93"],
};
export const Plakat: React.FC<{
  x: number; y: number; teks: string; gaya?: keyof typeof GAYA | string; ukuran?: number;
  rot?: number; scale?: number; maks?: number;
}> = ({ x, y, teks, gaya = "hitam", ukuran = 88, rot = -4, scale = 1, maks }) => {
  const [bg, fg] = GAYA[gaya] ?? GAYA.hitam;
  const baris = maks ? bungkus(teks, maks) : [teks];
  const panjang = Math.max(...baris.map((b) => b.length));
  // huruf KAPITAL bold Inter ~0,66 em; faktor 0,56 membuat teks meluber keluar kotak
  const LEBAR_HURUF = 0.66;
  // teks panjang: kecilkan ukuran supaya tetap masuk layar 1080
  const uk = Math.min(ukuran, (1080 * 0.86) / (panjang * LEBAR_HURUF + 1.6));
  const w = panjang * uk * LEBAR_HURUF + uk * 0.9;
  const h = uk * 1.4 * baris.length;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${scale})`}>
      <rect x={-w / 2 + 8} y={-h / 2 + 10} width={w} height={h} rx={8} fill="#0a0a28" opacity={0.32} />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={8} fill={bg}
        stroke={gaya === "garis" ? "#FF2E93" : "none"} strokeWidth={gaya === "garis" ? 7 : 0} />
      {baris.map((b, i) => (
        <text key={i} x={0} y={-h / 2 + uk * 1.05 + i * uk * 1.4} textAnchor="middle" fontFamily={FONT}
          fontWeight={900} fontSize={uk} fill={fg}>{b}</text>
      ))}
    </g>
  );
};

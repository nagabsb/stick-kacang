/* ============================================================
   KARAKTER — stock tetap, dipakai lewat nama, bukan prop warna manual.

   Kenapa ada file ini: versi pertama kit.tsx hanya menerima prop `coat`
   dan `hair`, jadi tiap video orangnya beda-beda dan tidak ada cewek sama
   sekali. Sekarang karakter punya identitas tetap (nama, warna kulit,
   rambut, baju) sehingga konsisten antar video dan antar adegan.

   Pakai:
     import { TOKOH, tokoh } from "../../tokoh";
     <Figure {...tokoh("sinta")} mood="happy" />
     // atau tambah pose/ekspresi:
     <Figure {...tokoh("raka", { armR: -40, mood: "sly" })} />

   Semua rambut: cowok = tuft/ponytail; cewek = long/bob/ponytail.
   ============================================================ */

export type TokohDef = {
  nama: string;
  tipe: "cowok" | "cewek";
  coat: string;          // warna baju utama
  coatDark?: string;     // garis saku/kerah
  hair: "tuft" | "bun" | "none" | "long" | "bob" | "ponytail";
  hairColor: string;
  skin?: string;         // (belum dipakai Figure: kepala putih gaya stik)
  catatan?: string;
};

export const TOKOH: Record<string, TokohDef> = {
  /* ---------------- COWOK ---------------- */
  raka: {
    nama: "RAKA", tipe: "cowok", coat: "#e5674a", coatDark: "#a8462f",
    hair: "tuft", hairColor: "#2b2540",
    catatan: "tokoh utama cowok, jaket koral, rambut poni",
  },
  bima: {
    nama: "BIMA", tipe: "cowok", coat: "#4a6fa8", coatDark: "#2f4a75",
    hair: "ponytail", hairColor: "#1b1b22",
    catatan: "cowok tenang, rambut diikat, baju biru",
  },
  arya: {
    nama: "ARYA", tipe: "cowok", coat: "#8a7a4e", coatDark: "#5f5334",
    hair: "none", hairColor: "#4a3324",
    catatan: "cowok botak/cepak, baju khaki",
  },
  dimas: {
    nama: "DIMAS", tipe: "cowok", coat: "#b87333", coatDark: "#7d4c1f",
    hair: "tuft", hairColor: "#3b2a1e",
    catatan: "cowok rambut cokelat, baju oranye tua",
  },

  /* ---------------- CEWEK ---------------- */
  sinta: {
    nama: "SINTA", tipe: "cewek", coat: "#9c7bf0", coatDark: "#6a4fc0",
    hair: "long", hairColor: "#5a3a4c",
    catatan: "cewek utama, rambut panjang ungu-gelap, baju lavender",
  },
  nadia: {
    nama: "NADIA", tipe: "cewek", coat: "#f06ba0", coatDark: "#b03f70",
    hair: "bob", hairColor: "#2b2540",
    catatan: "cewek rambut bob hitam, baju pink",
  },
  laras: {
    nama: "LARAS", tipe: "cewek", coat: "#3fbf92", coatDark: "#258a65",
    hair: "ponytail", hairColor: "#241a16",
    catatan: "cewek rambut diikat, baju hijau mint",
  },
  maya: {
    nama: "MAYA", tipe: "cewek", coat: "#e8853a", coatDark: "#b25c1e",
    hair: "long", hairColor: "#8a4a2a",
    catatan: "cewek rambut panjang cokelat, baju oranye",
  },
  dina: {
    nama: "DINA", tipe: "cewek", coat: "#7fb6ff", coatDark: "#4f8ceb",
    hair: "bob", hairColor: "#3a2b22",
    catatan: "cewek rambut bob cokelat, baju biru muda",
  },
  rani: {
    nama: "RANI", tipe: "cewek", coat: "#d4b83f", coatDark: "#a08a1e",
    hair: "ponytail", hairColor: "#1f1a18",
    catatan: "cewek rambut kuncir, baju kuning",
  },
};

/** Ambil prop siap-pakai untuk <Figure>, dengan override opsional. */
export function tokoh(nama: string, extra: Record<string, unknown> = {}) {
  const t = TOKOH[nama];
  if (!t) throw new Error(`tokoh tidak dikenal: ${nama} (ada: ${Object.keys(TOKOH).join(", ")})`);
  return {
    coat: t.coat,
    coatDark: t.coatDark,
    hair: t.hair,
    hairColor: t.hairColor,
    ...extra,
  } as any;
}

export const CEWEK = Object.keys(TOKOH).filter((k) => TOKOH[k].tipe === "cewek");
export const COWOK = Object.keys(TOKOH).filter((k) => TOKOH[k].tipe === "cowok");

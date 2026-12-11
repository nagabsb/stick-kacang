# stick-kacang

Video stick figure 9:16 (Reels/TikTok/Shorts) yang dirender di **GitHub Actions**, bukan di server.
Gaya dari [deenukhan/stick-figure-shorts](https://github.com/deenukhan/stick-figure-shorts) (Remotion).

## Kenapa di Actions
Remotion butuh Node + Chromium + ffmpeg (~400 MB). Server produksi cuma 3,6 GB dan dipakai
gateway + 14 agent — render lokal bikin server mati. Actions gratis untuk repo publik.

## Struktur
```
src/kit.tsx                 mesin: Figure, Face, Captions, Room (9:16)
src/projects/<slug>/        satu video = satu folder
  Film.tsx                  adegan (BEATS), properti, narasi
  index.tsx                 Composition (1080x1920, 30fps)
  entry.tsx                 registerRoot
  words.ts                  WORDS/CHUNKS hasil timing ElevenLabs
public/projects/<slug>/     narration.wav + aset
.github/workflows/render.yml
```

## Bikin video baru
1. Salin `src/projects/stalking/` → `src/projects/<slug>/`, ganti id `stalking-FILM`.
2. Taruh `narration.wav` di `public/projects/<slug>/`.
3. Generate `words.ts` dari alignment ElevenLabs (lihat `scripts/words.py`).
4. Push → Actions render otomatis → ambil artifact `<slug>-mp4`.

## Aturan gaya
- Kepala bulat putih, badan SATU warna, tangan-kaki garis tinta.
- Wajah minimalis: mata titik, alis garis, mulut garis. Ekspresi lewat pose, bukan detail.
- Latar gelap + SATU sumber cahaya. Kontras tinggi.
- Semua ide diperankan. Tidak ada kartu fakta / teks dekoratif — hanya subtitle biasa.
- Subtitle 1 baris pendek, satu warna, tanpa highlight karaoke.

## Spesifikasi output
1080x1920 · 30 fps · H.264 · `yuv420p` (wajib, kalau tidak IG menolak) · AAC.

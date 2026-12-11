#!/usr/bin/env python3
"""Bikin words.ts dari alignment ElevenLabs (.json di samping tiap klip VO).

Pemakaian:
    python3 scripts/words.py <folder-proyek> <public-proyek> [--lead 15]

<folder-proyek>  = src/projects/<slug>
<public-proyek>  = public/projects/<slug>  (berisi vo-01.mp3 + vo-01.json ...)

Menulis:
    <folder-proyek>/words.ts     WORDS, CHUNKS, VOICE_END
    <public-proyek>/narration.wav  gabungan semua klip

Kenapa ada: caption harus jatuh tepat di kata yang diucapkan. Timing per huruf dari
ElevenLabs jauh lebih akurat daripada menebak dari durasi mp3.
"""
import json
import pathlib
import subprocess
import sys

FPS = 30
LEAD = 15  # frame diam sebelum suara mulai (sama seperti template asli)


def durasi(path: pathlib.Path) -> float:
    out = subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration",
         "-of", "default=nw=1:nk=1", str(path)],
        capture_output=True, text=True, check=True).stdout.strip()
    return float(out)


def kata_dari_alignment(js: pathlib.Path):
    d = json.loads(js.read_text(encoding="utf-8"))
    d = d.get("alignment", d)
    ch = d["characters"]
    s0 = d["character_start_times_seconds"]
    s1 = d["character_end_times_seconds"]
    keluar, cur = [], None
    for c, a, b in zip(ch, s0, s1):
        if c.isspace():
            if cur:
                keluar.append(cur)
                cur = None
            continue
        cur = [cur[0] + c, cur[1], b] if cur else [c, a, b]
    if cur:
        keluar.append(cur)
    return keluar


def main():
    if len(sys.argv) < 3:
        sys.exit(__doc__)
    proyek = pathlib.Path(sys.argv[1])
    publik = pathlib.Path(sys.argv[2])
    lead = LEAD
    if "--lead" in sys.argv:
        lead = int(sys.argv[sys.argv.index("--lead") + 1])

    klip = sorted(publik.glob("vo-*.mp3"))
    if not klip:
        sys.exit(f"tidak ada vo-*.mp3 di {publik}")

    words, at = [], 0.0
    for f in klip:
        js = f.with_suffix(".json")
        if not js.exists():
            sys.exit(f"{js.name} tidak ada — alignment ElevenLabs wajib untuk caption akurat")
        for w, a, b in kata_dari_alignment(js):
            words.append([round((at + a) * FPS) + lead, round((at + b) * FPS) + lead, w])
        at += durasi(f)

    # satu baris caption: pecah di tanda baca dulu, maksimal 4 kata.
    # Potong buta tiap 3 kata membuat baris berakhir di tengah kalimat
    # ("lo penasaran. Masalahnya") — itu yang bikin subtitle terasa berantakan.
    chunks, i = [], 0
    while i < len(words):
        j, n = i, 0
        while j < len(words) and n < 4:
            n += 1
            w = words[j][2]
            j += 1
            if w and w[-1] in ",.!?;:…":
                break
        chunks.append([i, j - 1])
        i = j

    (proyek / "words.ts").write_text(
        "// dibuat scripts/words.py dari alignment ElevenLabs\n"
        "export const WORDS: [number, number, string][] = " + json.dumps(words, ensure_ascii=False) + ";\n"
        "export const CHUNKS: [number, number][] = " + json.dumps(chunks) + ";\n"
        f"export const VOICE_END = {round(at * FPS) + lead};\n",
        encoding="utf-8")

    daftar = pathlib.Path("/tmp/vo-list.txt")
    daftar.write_text("".join(f"file '{f.resolve()}'\n" for f in klip))
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "concat", "-safe", "0",
                    "-i", str(daftar), "-ar", "44100", "-ac", "2",
                    str(publik / "narration.wav")], check=True)

    print(f"{len(words)} kata · {at:.2f} dtk · {len(klip)} klip")
    print(f"-> {proyek/'words.ts'}  dan  {publik/'narration.wav'}")


if __name__ == "__main__":
    main()

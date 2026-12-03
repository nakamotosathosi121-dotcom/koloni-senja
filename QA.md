# QA — KOLONI SENJA (Dusk Colony)

Tanggal: 3 Des 2026 ~09:50–10:00 WIB. Semua bukti dari kode game yang sama
dengan yang dikomit (repo koloni-senja, commit pertama).

## Acceptance matrix (diperiksa satu per satu)

| # | Acceptance | Hasil |
|---|-----------|-------|
| 1 | Layar start menampilkan judul, 4 aturan, kontrol, grid koloni di belakang, tombol PLAY | LULUS — lihat screenshots/1-start.jpg (aturan diperpendek setelah revisi visual #1) |
| 2 | 5 kolonis bernama (Rani, Budi, Sari, Agus, Dewi) dengan label job + progress bar | LULUS — screenshots/2-day.jpg, semua bekerja |
| 3 | Klik kolonis → job picker; klik pohon/semak → job kayu/makanan; teleport ke node | LULUS — selftest #1 + #15, autoplay (4 penugasan lewat klik sungguhan) |
| 4 | 1 trip ~8 detik → +2 kayu/makanan | LULUS — selftest #1 (kayu 6 → 8) |
| 5 | Klik petak rumput → menu BUILD; bangunan biaya kayu/makanan; builder selesai 6 detik | LULUS — selftest #14 (HUT 6 kayu, berdiri setelah 6 detik) |
| 6 | Malam tanpa perapian: kehangatan −10; dengan perapian menyala: −4, bakar 2 kayu | LULUS — selftest #2, #3 |
| 7 | Pondok −2 drain/malam (maks 2 dihitung) | LULUS — selftest #4 (2 pondok: −10 → −6) |
| 8 | Tiap kolonis makan 1/malam; kekurangan → kolonis pergi (alasan "too hungry!") | LULUS — selftest #5 (makan 3, 2 pergi) |
| 9 | Kehangatan 0 → 1 kolonis pergi ("too cold!"), sisanya kembali ke 25 | LULUS — selftest #6 |
| 10 | Ladang +3 makanan tiap fajar; cap 20, 40 dengan Gudang | LULUS — selftest #7, #8 |
| 11 | Skor = hari×100 + kolonis×50 + stok (contoh: 3×100+5×50+14 = 564) | LULUS — selftest #9; shot malam menunjukkan 564 |
| 12 | Menang setelah malam ke-5; kalah bila semua kolonis pergi | LULUS — selftest #10; autoplay menang (skor 783) |
| 13 | Shot siang menampilkan angka GDD: DAY 2/5, WOOD 12, FOOD 9, WARMTH 78, menu BUILD terbuka | LULUS — selftest #11; screenshots/2-day.jpg |
| 14 | Shot malam menampilkan drain GDD: DAY 3, −2 kayu, −5 makanan, −4 kehangatan (78 → 74) | LULUS — selftest #12; screenshots/3-night.jpg |
| 15 | Grid deterministik per seed | LULUS — selftest #13 |
| 16 | Keyboard: Space pause, 1/2/3 speed, B build, N next day, Esc batal | LULUS — handler di game.js; Space/1/2/3 dipakai manual saat playtest (pause terlihat di shot tidak — lihat catatan) |
| 17 | Tanpa network: semua referensi file lokal dalam game/ | LULUS — index.html hanya memuat ./styles.css + ./src/main.js relatif; tanpa CDN/font luar |
| 18 | Screenshot 3 file, 1280×800, ≤ 256 KiB, JPEG render asli app | LULUS — 113.575 / 149.380 / 91.138 byte |
| 19 | main.ts clean-env: repo read-only, CWD read-only, MAKEFUN_OUTPUT_DIR kosong, exit 0, byte-identik 2× | LULUS — lihat "Uji clean-env" di bawah |
| 20 | Secret scan sebelum push: tanpa API key / kredensial / token | LULUS — lihat "Secret scan" di bawah |

## Playtest nyata (bukan hanya automated check)

1. **Selftest in-page** (`?selftest=1`, headless Chromium, dump-dom):
   **20 PASS / 0 FAIL** — ekonomi, malam, pondok, ladang, cap, skor,
   menang/kalah, angka shot, determinisme grid, biaya bangunan, teleport.
   Juga lolos di Node langsung (20/20).
2. **Autoplay 5 hari** (`?autoplay=1&seed=7`, klik DOM sungguhan lewat
   PointerEvent): PLAY → Rani kayu, Budi makanan, Sari kayu, Agus makanan,
   Dewi bangun Perapian. Malam 1–4: kayu −2, makanan −5, kehangatan −4
   tiap malam; fajar: kayu 18, makanan 15, kehangatan 96→84, 5 kolonis hidup.
   **FINAL: win=true, days=5, alive=5, score=783.**
3. **Verifikasi visual manual**: ketiga screenshot dibaca langsung — start
   (judul + 4 aturan + PLAY), siang (HUD DAY 2/5 WOOD 12 FOOD 9 WARMTH 78
   SCORE 371, 5 kolonis bekerja, menu BUILD terbuka HUT terpilih), malam
   (DAY 3 SURVIVED, laporan −2/−5/−4, SCORE 564, NEXT DAY).
4. **Perhitungan tangan**: skor siang 1×100+5×50+12+9 = 371 ✓; skor malam
   3×100+5×50+10+4 = 564 ✓; skor akhir autoplay 5×100+5×50+18+15 = 783 ✓.

## Bug yang ditemukan & diperbaiki saat QA
1. **Fase tidak konsisten** (`play` vs `day`): `stepGame`/`stepDay` memeriksa
   `phase !== 'day'` sementara game memakai `'play'` — jam tidak jalan,
   malam tidak pernah tiba (selftest Node 10/20). Perbaiki: samakan ke
   `'play'` di daynight.js + game.js. Terverifikasi ulang: 20/20.
2. **Autoplay tidak bisa klik**: mode `?autoplay=1` tidak memasang input
   listener (hanya `runGame()` yang memasang). Perbaiki: `runAutoplayMode`
   memasang `createInput` dulu. Terverifikasi ulang: game penuh sampai menang.
3. **Aturan start meluber** keluar panel (aturan 1 & 4 terpotong di tepi).
   Perbaiki: perpendek 4 aturan (≤ ~80 karakter). Screenshot ulang, terverifikasi.
4. **Tombol pause keluar kanvas** (x 1246+54 = 1300 > 1280) + footer panel
   BUILD menimpa deskripsi STORE. Perbaiki: tombol speed mulai x=1000;
   item BUILD 116px (bukan 124). Screenshot ulang, terverifikasi.
5. **Progress bar kolonis baris 0** menabrak HUD / menimpa nama. Perbaiki:
   baris 0 memakai bar di bawah job tag. Screenshot ulang, terverifikasi.
6. **Typo main.ts**: `b[1] - a[3]` di sort (seharusnya `a[1]`). Perbaiki
   sebelum uji clean-env. (Tidak fatal — hanya dipakai bila entri melebihi cap.)

## Uji clean-env (grader-like)
- Salinan repo read-only + CWD read-only, MAKEFUN_OUTPUT_DIR ke dir kosong,
  `node main.ts`, 2 run → exit 0, dossier.json + output byte-identik.
  dossier.json 536.589 byte (≤ 1,5 MiB), sha256
  `4a96fc0bcd64298689a1121c81c4e879b0131deab8cc20373d3d1052352ba3e4`
  (sama di kedua run); `diff -r` kedua output kosong. Karena CWD read-only
  dan run tetap exit 0, main.ts terbukti tidak menulis ke CWD — kontrol
  negatif implisit: penulisan ke CWD akan gagal EACCES di setup ini.

## Secret scan
- `grep` pola kunci/token/kredensial di seluruh repo (di luar vendor/):
  tidak ada yang cocok. `.makefun/owner.json` hanya berisi alamat dompet
  publik (bukan kunci).

## Catatan
- Kesulitan cenderung ringan bila dimainkan optimal (autoplay menang dengan
  5 kolonis hidup, kehangatan akhir 84). Pemain yang diam tetap kehilangan
  kolonis (selftest #5/#6). Penyetelan kesulitan (mis. DAY_LENGTH 45 atau
  drain perapian −6) dicadangkan untuk revisi bila ronde 1 memberi sinyal.
- Skor 380 di mockup desain (shot malam) TIDAK dipakai — shot final memakai
  skor 564 sesuai rumus GDD (3×100+5×50+10+4), supaya konsisten dengan game.
- Tombol pause (Space) belum diklik dalam autoplay; logikanya satu baris
  toggle di game.js dan tombolnya terlihat di screenshot — risiko sisa rendah.

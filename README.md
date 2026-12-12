# LOMBA 17AN! — Pesta Rakyat RT

Game turnamen pesta rakyat 17 Agustus untuk HP: pilih satu dari empat warga RT, lalu
bertanding melawan tiga warga lainnya di tiga lomba paling legendaris — **Makan
Kerupuk**, **Balap Karung**, dan **Panjat Pinang**. Tiap lomba mekaniknya beda total
(timing gigitan, ritme lompatan, tahan-lepas cengkeraman), poinnya dijumlahkan, dan di
akhir panitia mengumumkan gelar + hadiahmu: dari Penonton Setia (Es Teh + Kerupuk)
sampai Juara Umum RT (Sepeda).

Artifact: `lomba-17an-pesta-rakyat-rt` (dibuka lewat kartu artifact di app Muse) ·
Rilis: 13 Desember 2026 · Repo: https://github.com/junanda24/daily-lomba-17an

## Kenapa ide ini

Semua orang Indonesia pernah ikut atau nonton tiga lomba ini, tapi di program
"1 Hari 1 Project" belum pernah ada yang menggarapnya (yang sudah ada: congklak,
gobak sodor, layangan). Bukan game juragan/tycoon lagi — ini turnamen tiga mini-game
dengan tiga skill berbeda dalam satu alur, lengkap dengan pilihan karakter yang
berpengaruh, lawan AI, komentar Pak RT, dan hadiah khas panitia (kipas angin, rice
cooker, sembako). Detailnya yang bikin senyum: kerupuk berayun makin kencang kalau
gigitanmu meleset, karung bikin oleng kalau kaki salah urutan, pinang licin oli plus
hembusan angin yang menguras pegangan.

## Fitur

- **4 warga pilihan** dengan keunggulan nyata: Pak RT (seimbang), Bu Ani (zona gigitan
  kerupuk paling lebar), Mas Dimas (lompatan karung terjauh, pegangan pinang lemah),
  Mbak Sari (pegangan pinang terkuat). Tiga warga lain jadi lawan AI-mu.
- **Makan Kerupuk** — kerupuk berayun seperti pendulum; tekan GIGIT saat masuk zona
  mulut. Gigitan tepat tengah = PAS (bonus poin). Meleset = ayunan makin kencang.
  Target 14 gigitan dalam 45 detik, kerupuk menyusut tiap gigitan.
- **Balap Karung** — 60 meter, 4 lintasan, lawan AI melompat bersamaan. Tekan KIRI dan
  KANAN bergantian; sisi yang sama dua kali = oleng. Posisi live tampil terus.
- **Panjat Pinang** — tahan PANJAT buat naik, lepas buat memulihkan cengkeraman.
  Cengkeraman habis = melorot turun. Angin berkala (ada peringatannya) menguras
  pegangan lebih cepat. Hadiah kecil di ketinggian 25/50/75% memberi bonus.
- **Sistem poin & gelar** — posisi 1/2/3/4 = 100/75/50/30 poin + bonus performa.
  Gelar akhir: Juara Umum RT (Sepeda), Bintang Lapangan (Kipas Angin), Warga
  Berprestasi (Rice Cooker), Semangat 45 (Paket Sembako), Penonton Setia
  (Es Teh + Kerupuk).
- **Rekor persisten** — total poin + gelar terbaik tersimpan di localStorage, tampil
  di menu, badge REKOR BARU saat terpecahkan.
- Komentar Pak RT berganti tiap beberapa detik, confetti, screen shake, suara
  WebAudio (bisa dimatikan), tombol jeda, hitung mundur tiap lomba.

## Cara main

- **HP (touch):** tombol besar di bawah layar — GIGIT; KIRI/KANAN bergantian;
  tahan-lepas PANJAT. Tap layar juga menggigit di lomba kerupuk.
- **Keyboard:** Spasi (gigit / tahan untuk memanjat), panah kiri/kanan (lompat),
  P atau Esc (jeda).

## Menjalankan dari source

Game ini satu file statis, tanpa build step dan tanpa dependensi:

```bash
# buka langsung
open src/index.html
# atau sajikan lokal
python3 -m http.server 8000 --directory src
```

Verifikasi mandiri (jsdom, alur penuh menu → final + jalur timeout, 43 pemeriksaan):

```bash
node tests/verify.js   # butuh jsdom; path di skrip menunjuk instalasi lokal penulis
```

## Tech stack

- HTML + CSS + JavaScript vanilla, canvas 2D (semua visual digambar prosedural,
  tanpa aset eksternal), DOM untuk HUD/menu/tombol.
- Satu loop `requestAnimationFrame` dengan delta time; state machine eksplisit
  (menu → intro → countdown → playing → celebrate → result → final); satu objek
  state `window.S`; localStorage hanya lewat modul `store`.
- Tanpa backend: rekor cukup disimpan di perangkat. Suara WebAudio oscillator.

## Struktur folder

```
2026-12-13-lomba-17an/
├── README.md
├── src/
│   └── index.html        # game lengkap (hasil export artifact)
├── tests/
│   └── verify.js         # harness verifikasi jsdom (43 pemeriksaan)
└── openspec/
    └── changes/archive/2026-12-13-lomba-17an/
        ├── proposal.md   # apa & kenapa
        ├── design.md     # arsitektur, angka balance, visual
        ├── tasks.md
        └── specs/lomba-17an/spec.md
```

## Catatan saat build

- Verifikasi pertama menemukan AI terlalu lambat: bot main sempurna menyapu posisi 1
  di tiga lomba (325 poin, gelar tertinggi terlalu gampang). AI dipercepat di ketiga
  lomba (kerupuk 12,5–22 dtk; karung 2,55–3,25 m/dtk × faktor lompat; pinang
  23–42 dtk) — bot yang sama kini finis 2/2/3 dengan 225 poin, jadi Juara Umum
  benar-benar harus diperjuangkan.
- Posisi saat waktu habis dihitung dari progres nyata (gigitan vs gigitan lawan;
  ketinggian tertinggi vs progres lawan), bukan angka mati.
- Sengaja tidak dibuat: lomba tarik tambang/bakiak (tiga lomba sudah padat untuk satu
  sesi), mode dua pemain, dan leaderboard online (butuh backend; rekor lokal cukup).
- Semua aset visual original hasil gambar kode; tidak ada sprite/karakter pihak ketiga.

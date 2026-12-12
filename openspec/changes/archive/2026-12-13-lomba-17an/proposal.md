# Proposal — LOMBA 17AN! Pesta Rakyat RT

## Apa
Game turnamen pesta rakyat 17 Agustus: pemain memilih 1 dari 4 warga RT (masing-masing
punya keunggulan berbeda), lalu bertanding melawan 3 warga lain di TIGA lomba legendaris
berurutan — Makan Kerupuk, Balap Karung, Panjat Pinang. Tiap lomba punya mekanik input
yang benar-benar berbeda. Poin dari posisi finis + bonus performa dijumlahkan; di akhir
ada podium, gelar (Juara Umum RT sampai Penonton Setia), dan hadiah khas lomba
(sepeda, kipas angin, rice cooker, sembako).

## Kenapa ide ini (efek kejut)
- Semua orang Indonesia pernah ikut/nonton tiga lomba ini; belum ada di daftar BUILT.md
  (yang ada: congklak, gobak sodor, layangan — permainan tradisional lain).
- Bukan tycoon/juragan lagi: rotasi bentuk. Tiga mini-game dengan tiga skill berbeda
  (timing, ritme, manajemen grip) dalam satu turnamen = terasa seperti produk beneran,
  bukan satu mekanik diulang.
- Detail yang bikin senyum: kerupuk berayun kena angin, karung bikin oleng kalau kaki
  salah urutan, pinang licin oli + hembusan angin, komentar Pak RT, hadiah kipas angin.
- Riset: makan kerupuk (tangan di belakang, kerupuk digantung tali), balap karung
  (lompat dalam karung goni), panjat pinang (batang dilumuri oli, hadiah di puncak:
  sepeda/rice cooker/ember) adalah tiga lomba 17an paling ikonik; hadiah dewasa khas:
  kipas angin, peralatan dapur, sembako (bhinneka.com, umsu.ac.id, blog.hemat.id).

## Bentuk output & backend
Game web artifact static (HTML5 canvas + DOM HUD), mobile-first, touch + keyboard.
Tanpa backend: skor terbaik cukup localStorage. Semua aset digambar prosedural via
canvas (original, tanpa sprite pihak ketiga). Copy Bahasa Indonesia natural, tanpa
emoji di label UI.

## Uji bar scope
Bukan utilitas satu fungsi. Ada state turnamen yang bertahan antar-lomba, pilihan
karakter yang memengaruhi gameplay, lawan AI, sistem poin/gelar/hadiah, rekor persisten.
Selevel patokan game harian sebelumnya. Lolos.

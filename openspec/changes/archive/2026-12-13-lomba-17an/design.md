# Design — LOMBA 17AN!

## Stack
Web artifact static satu file: HTML + CSS + JS vanilla, canvas 2D untuk adegan lomba,
DOM untuk HUD/menu/tombol. Tanpa backend, tanpa aset eksternal (semua digambar kode).

## Arsitektur (ARCHITECTURE.md §1 + §5 game)
- Satu objek state `S` (diekspos `window.S` untuk verifikasi), data konstanta terpisah
  (WARGA, LOMBA, HADIAH), render murni dari state, handler tipis.
- Satu loop `requestAnimationFrame` + delta time (frame-rate independent).
- State machine: `menu → intro → playing → result → final`, sub-state lomba 0/1/2.
- localStorage hanya lewat modul `store` (kunci `lomba17an-best`).
- Partikel confetti dengan pool sederhana; screen shake kecil saat melorot/oleng.
- State buckets: turnamen = global client state (satu objek S); rekor = localStorage;
  tidak ada server state / URL state / form state.

## Visual
Lapangan RT siang hari: langit biru, bunting merah-putih melengkung di atas, rumput,
penonton warga bobbing di pinggir, spanduk "PESTA RAKYAT RT 05". Palet: merah
kemerdekaan #D62828, putih krem #FFF6E5, hijau lapangan #3E9B4F, cokelat karung/pinang.
Tipografi tebal membulat (system stack). Karakter digambar prosedural: badan, kepala,
kaos warna berbeda per warga; kerupuk putih bergerigi; karung goni cokelat; pinang
cokelat licin mengkilap dengan hadiah tergantung di puncak.

## Mekanik & angka (balance)
- Warga: Pak RT (seimbang), Bu Ani (zona gigitan lebar), Mas Dimas (lompat jauh,
  grip lemah), Mbak Sari (grip kuat, lompat sedang).
- Kerupuk: 14 gigitan / 45 dtk; ayunan sinus, kecepatan naik tiap gigitan;
  zona kena ±0.32 rad (Bu Ani ±0.42), zona PAS ±0.10; meleset: ayunan +40% selama 1.2 dtk.
  Waktu AI: 12,5–22 dtk acak berbobot (dipercepat setelah verify: bot sempurna sapu bersih 325 poin).
- Karung: 60 m; lompat benar 1.1–1.5 m (per warga); oleng 0.7 dtk bila sisi sama;
  AI kecepatan 2,55–3,25 m/dtk × faktor lompat dengan variasi + sesekali oleng.
- Pinang: tinggi 0–100; panjat 6.5%/dtk saat tahan; grip 100, kuras 16/dtk
  (Dimas 22, Sari 12), pulih 26/dtk saat lepas; grip 0 = melorot 18% + grip reset 55;
  angin tiap ~9 dtk selama 2.5 dtk (peringatan 1 dtk): kuras grip ×1.8;
  hadiah di 25/50/75% (+5 poin bonus masing-masing); batas 75 dtk.
  AI pembanding: waktu puncak 23–42 dtk; timeout: posisi dari ketinggian tertinggi vs progres AI.
- Poin posisi 100/75/50/30; bonus: PAS ×2 (maks 10), hadiah pinang ×5 (maks 15).
  Gelar: ≥285 Juara Umum RT (Sepeda), ≥240 Bintang Lapangan (Kipas Angin),
  ≥190 Warga Berprestasi (Rice Cooker), ≥140 Semangat 45 (Paket Sembako),
  selain itu Penonton Setia (Es Teh + Kerupuk).

## Audio
WebAudio oscillator pendek: gigit, lompat, oleng, melorot, fanfare finis. Toggle suara.

## IP check
Semua visual original prosedural; tidak ada karakter/merek pihak ketiga.
"Lomba 17an" adalah tradisi publik. Anti-AI-slop: copy Indonesia santai khas RT.

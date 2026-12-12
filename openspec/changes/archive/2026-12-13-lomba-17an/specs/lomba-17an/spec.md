# Spec — LOMBA 17AN!

## Requirement: Turnamen tiga lomba
Game SHALL menjalankan turnamen berurutan: Makan Kerupuk → Balap Karung → Panjat Pinang,
lalu layar hasil akhir (podium/gelar/hadiah). State machine eksplisit:
MENU → INTRO_LOMBA → PLAYING → HASIL_LOMBA → (lomba berikut) → FINAL.

### Scenario: Alur penuh
- WHEN pemain memilih warga dan menekan "Mulai Pesta"
- THEN lomba 1 dimulai setelah hitung mundur; sesudah hasil lomba 1 tampil,
  tombol lanjut membawa ke lomba 2, lalu 3, lalu final; tidak ada softlock.

## Requirement: Pilihan warga berpengaruh
Game SHALL menawarkan 4 warga dengan stat berbeda yang benar-benar memengaruhi gameplay:
zona gigitan kerupuk, kecepatan lompat karung, kekuatan grip pinang.
- WHEN warga dipilih THEN stat-nya dipakai di ketiga lomba.

## Requirement: Makan Kerupuk (timing)
Kerupuk SHALL berayun seperti pendulum; pemain menekan tombol/Spasi/tap untuk menggigit.
Gigitan kena hanya bila kerupuk berada di zona mulut; gigitan tepat tengah = "PAS!"
(combo). Gigitan meleset membuat ayunan makin kencang sebentar. Target 14 gigitan,
batas 45 detik. Lawan AI punya waktu finis pembanding.
- WHEN 14 gigitan tercapai THEN lomba selesai dengan catatan waktu.
- WHEN waktu habis THEN lomba selesai berdasarkan gigitan terkumpul.

## Requirement: Balap Karung (ritme bergantian)
Pemain SHALL melompat dengan menekan tombol kiri/kanan (atau panah) BERGANTIAN.
Menekan sisi yang sama dua kali membuat oleng (jeda singkat). Jarak 60 meter,
3 lawan AI melompat bersamaan di lintasan masing-masing.
- WHEN pemain mencapai finis THEN posisi ditentukan dari urutan finis nyata.
- WHEN semua lawan finis duluan / waktu 60 detik habis THEN lomba berakhir.

## Requirement: Panjat Pinang (tahan-lepas grip)
Pemain SHALL menahan tombol/Spasi untuk memanjat; grip berkurang saat menahan dan
pulih saat melepas. Grip habis = melorot turun. Hembusan angin berkala (dengan
peringatan visual) mempercepat pengurangan grip. Hadiah kecil di ketinggian tertentu
terkumpul saat dilewati. Target puncak 100%, batas 75 detik.
- WHEN puncak tercapai THEN lomba selesai dengan catatan waktu + hadiah terkumpul.
- WHEN waktu habis THEN hasil berdasarkan ketinggian tertinggi.

## Requirement: Poin, gelar, hadiah, rekor
Posisi 1/2/3/4 SHALL memberi 100/75/50/30 poin ditambah bonus performa terbatas
(combo PAS, hadiah pinang). Total menentukan gelar dan hadiah akhir. Rekor total
terbaik + gelar terbaik SHALL tersimpan di localStorage dan tampil di menu.
- WHEN final tampil THEN total, rincian per lomba, gelar, hadiah, dan status rekor baru terlihat.

## Requirement: Kontrol & akses
Game SHALL bisa dimainkan penuh dengan touch (tombol besar) dan keyboard
(Spasi, panah kiri/kanan). Ada tombol jeda dan tombol suara on/off (WebAudio sederhana).
Tidak ada label UI ber-emoji. Layout mobile-first, canvas responsif dengan DPR.

## Requirement: Verifiabilitas
Game SHALL mengekspos `window.S` (state) dan memakai satu loop requestAnimationFrame
dengan delta time, sehingga harness jsdom bisa mengemudikan alur penuh secara
deterministik lewat event DOM asli.

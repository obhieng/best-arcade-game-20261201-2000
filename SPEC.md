# SPEC — best-arcade-game-20261201-2000 "VOID HARVEST: SALVAGE RUN"

## Kompetisi (verifikasi live 2 Des 2026 ~03:10 WIB, run ini)
- Slug: best-arcade-game-20261201-2000. Judul: "Make the best arcade game".
- Hadiah: $100 USDC, escrow Solana terdanai penuh (100.000.000/100.000.000 base units).
  Top 50: 1st $20, 2nd $11, 3rd $7, 4th $5, 5th $3, 6–14 $2, 15–50 $1.
- GRATIS (entry_fee null). Harness program/v1.
- Dev buka 2026-12-01T20:00Z (= 2 Des 03:00 WIB). Tutup entri 2026-12-02T20:00Z
  (= 3 Des 03:00 WIB). Hasil 2026-12-17T20:00Z (= 18 Des 03:00 WIB).
- Blind rounds: 2 Des 09:00 / 15:00 / 21:00 WIB + final 3 Des 03:00 WIB.
- submissionCount live saat cek: 1 (satu entri sudah masuk, status passed).
- Judge: AI pairwise via dossier judge view (contact sheet screenshots + outline
  source: path, size, declarations), margin 1–5, tiap pasangan dua arah.
  Model z-ai/glm-5.3-flash via OpenRouter, superbot reasoning high.
- Dev: tiap entri main 4 house games 1x + 2 ronde x 4 game vs house + ladder
  terdekat: 12 game, 24 judge calls. Final: top 200 dev, 3 ronde Swiss vs 4
  house games, playoff top 40. Rank by win rate (Bradley-Terry point estimate).
- Gate (sealed scorer, Valid 1/0; hanya valid yang dinilai judge):
  - game/ file biasa saja, ≤993 file+dir, ≤48 MiB, tiap path ≤1000 UTF-8 byte,
    game/index.html file biasa ≤1 MiB.
  - /output total ≤1000 entri, 64 MiB (game/ + screenshots/ + dossier.json).
  - references: semua referensi data: URI atau file di dalam game/, tanpa network.
  - screenshots: 3–4 file, ≤256 KiB, ≤1280x480 px.
  - dossier.json seperti buildDossier menulisnya, ≤1.5 MiB.
  - main.ts menulis game/, screenshots/, dossier.json ke /output; tiap entri
    dijalankan 2x dan kedua run harus menulis byte yang SAMA (deterministik!).
- Deliverables: repo GitHub publik (dibuat SETELAH buka — sudah buka),
  lisensi OSI, main.ts (Node 22) di root, vendor/makefun-game.ts dari kit
  TANPA diubah, game/ statis (index.html playable di desktop Chrome),
  3–4 screenshot asli di screenshots/, transkrip sesi.
- Screenshot WAJIB tampil: skor di atas, lives/credits di pojok, nomor
  round/wave, game over tampilkan skor akhir.
- Game: orisinal + lengkap, desktop browser, file statis, tanpa network,
  keyboard + mouse. Ide/art/suara/nama sendiri, bukan tiruan game komersial.

## Game: VOID HARVEST — SALVAGE RUN (orisinal)
Arena shooter top-down neon di canvas 2D, tanpa library eksternal (kode
sendiri, nol network, nol file eksternal kecuali yang di bawah game/).

- Pemain: kapal salvage, gerak WASD/panah + mouse (aim mengikuti kursor),
  tembak Space / klik / tahan mouse. Auto-fire opsional.
- Musuh (3 jenis + elite): Drone (mengejar), Weaver (gerak sinus, tembak),
  Asteroid (melayang, pecah jadi 2 kecil). Elite tiap wave kelipatan 5.
- Wave: tiap wave jumlah + kecepatan musuh naik; bonus clear wave; antar wave
  banner "WAVE N CLEARED".
- Salvage shards: musuh hancur menjatuhkan shard; kumpulkan = skor + combo
  multiplier (x1–x8, reset kalau kena hit / shard hilang).
- Power-up (drop acak): SPREAD (tembakan 3 arah, 12 dtk), RAPID (fire rate
  2x, 10 dtk), SHIELD (tahan 1 hit, 15 dtk), +1 LIFE (langka, wave ≥3).
- HUD: SCORE besar di atas tengah; LIVES (ikon kapal) pojok kiri atas;
  WAVE pojok kanan atas; combo meter + power-up aktif di bawah skor;
  CREDITS? tidak — lives cukup (aturan: lives ATAU credits).
- Layar: TITLE (nama game, cara main, high score, tekan ENTER/klik mulai),
  PLAY, PAUSE (P/Esc), WAVE CLEAR, GAME OVER (FINAL SCORE besar + wave
  tercapai + high score baru bila ada).
- Visual: starfield parallax 3 lapis, nebula gradient, glow neon (shadowBlur
  hemat), partikel ledakan, screen shake kecil, floating score popup,
  trail kapal, animasi shard berkilau. Palet: ungu/biru gelap + cyan/magenta/
  emas. Semua digambar prosedural (tanpa aset gambar).
- Suara: WebAudio synth (tembak, ledakan, pickup, wave clear, game over),
  tombol M mute. Tanpa file audio.
- Performa: target 60fps, entity cap, delta-time clamp, pause saat tab hidden.
- Aksesibilitas: teks HUD besar & kontras; instruksi di title screen;
  tanpa teks yang butuh penjelasan di luar game.

## Screenshot (4 file, ≤1280x480, ≤256 KiB tiap file)
Deterministik: main.ts menjalankan game di headless Chrome pada state
tetap (seeded RNG + skrip aksi tetap) lalu screenshot:
1. cover — gameplay wave 3 ramai (musuh + shard + peluru + combo x4).
2. title — title screen lengkap.
3. boss — pertarungan boss VOID REAPER wave 5 (HP bar boss + power-up aktif).
4. gameover — layar GAME OVER dengan FINAL SCORE.
Nama file berurutan supaya yang pertama (cover) adalah gameplay.

## File layout (repo)
- main.ts (root, Node 22, ditulis fresh dari SPEC ini)
- vendor/makefun-game.ts (kit, tanpa diubah)
- game/index.html, game/game.js, game/style.css (semua di bawah game/)
- screenshots/*.png (4, hasil render headless dari kode game)
- LICENSE (MIT), README.md (badge make.fun + cara main + cara run)
- tests/selftest.mjs (headless logic test tanpa browser: RNG, wave spawn,
  skor/kombo, game-over; 100% lolos sebelum commit)
- CHECKPOINT.md, SPEC.md, BUILD-NOTES.md (di folder kerja, bukan repo
  kecuali dibutuhkan — CHECKPOINT/SPEC tetap di folder kerja)

## Rencana (E6, lock-first)
- v1 (~05:00 WIB 2 Des, sebelum cutoff ronde 1 09:00 WIB): game lengkap
  playable + 4 screenshot + main.ts deterministik + check 0 gagal + nobody.
- v2 (sebelum 15:00 WIB): polish besar dari hasil ronde 1 (bila ada skor):
  variasi musuh/boss, juiciness, keseimbangan wave.
- v3 (sebelum 21:00 WIB): polish final, lock-first; berhenti di v3.
- TIDAK submit di tugas ini — submit hanya atas tap eksplisit Noe.
  Entri judged TANPA duel lolos BUKAN VERIFIED-READY (duel harness belum
  bisa memutuskan; house judge tak terjangkau dari VM).

## Kritik rencana (langkah 3 metode)
- Risiko 1: main.ts deterministik — screenshot headless harus byte-identik
  antar 2 run grader. Mitigasi: seed RNG tetap, waktu simulasi tetap
  (bukan Date.now), nonaktifkan animasi berbasis waktu nyata di mode
  screenshot; verifikasi lokal dengan 2 run + sha256 banding.
- Risiko 2: ukuran screenshot ≤256 KiB & ≤1280x480 — canvas ramai bisa
  melebihi 256 KiB PNG. Mitigasi: screenshot 1280x480, palet gelap, PNG
  terkompres; cek byte tiap file; fallback JPEG q80 bila perlu.
- Risiko 3: headless Chrome mungkin tidak ada di VM — cek dulu; bila
  tidak ada, pakai chromium yang tersedia / node canvas? (tanpa dependensi
  jaringan saat grading — screenshot dibuat main.ts saat run grader?
  TIDAK: main.ts MENULIS screenshots/ ke /output — jadi screenshot harus
  dibuat main.ts sendiri di dalam run grader. Starter kit menunjukkan cara
  yang benar — baca starter kit dulu sebelum tulis main.ts.)
- Risiko 4: judge hanya lihat screenshot + outline source — game harus
  TERLIHAT bagus di 4 gambar statis: HUD lengkap, aksi ramai, warna
  kontras, teks terbaca. Itu prioritas v1, bukan kedalaman mekanik.
- Risiko 5: thinking_reproduces — entrypoint ditulis fresh dari SPEC ini
  di sesi ini, TANPA membaca file kode lama/pre-open. Jaga: jangan baca
  main.ts/game.js proyek game lain.

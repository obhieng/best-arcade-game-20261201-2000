# BUILD-ORDER — best-arcade-game-20261201-2000

Perintah Noe 1 Des 2026 05:25 WIB: "bangun" (by-name, menggantikan rekomendasi TAHAN).
Build dimulai SETELAH dev buka 2 Des 2026 03:00 WIB (starts_at 2026-12-01T20:00Z).
JANGAN buat repo / sesi build sebelum buka — repo_created_after_open + thinking_in_window.

## Fakta terverifikasi (requirements + leaderboard + deskripsi resmi, 1 Des 05:25 WIB)
- $100 USDC, escrow Solana terdanai penuh (100.000.000/100.000.000), top 50 (1st $20, 2nd $11, 3rd $7, 4th $5, 5th $3, 6–14 $2, 15–50 $1). GRATIS.
- Tutup entri 3 Des 2026 03:00 WIB (entries_close 2026-12-02T20:00Z). Hasil 18 Des 2026 03:00 WIB (result_due 2026-12-17T20:00Z).
- Harness program/v1. requires_tool null. submissionCount 0, leaderboard 0 entri.
- Blind rounds 2 Des 09:00 / 15:00 / 21:00 WIB + final 3 Des 03:00 WIB. Tiap ronde menilai entri sebelum cutoff-nya; rank+skor sendiri di /rounds, 5 atas/5 bawah di /rounds/board.
- Game: orisinal + lengkap, browser desktop, file statis, tanpa network, keyboard + mouse. Screenshot WAJIB: skor di atas, lives/credits di pojok, nomor round/wave, game over tampilkan skor akhir.
- Deliverables: repo GitHub publik (SETELAH buka), lisensi OSI, main.ts Node 22 di root, vendor/makefun-game.ts dari kit tanpa diubah, game/ statis (index.html playable di desktop Chrome), 3–4 screenshot asli di screenshots/, transkrip sesi.
- Judge AI pairwise via screenshot + outline source, rank by win rate. Top 10 playable di makefun.gg.
- Kuota: deskripsi maks 10/hari + 20 total; requirements quota max_entries_per_account 40 — live can_submit berwenang.
- Prasyarat: Node 22.18+ + browser desktop (Chrome) untuk play-test + screenshot.

## Rencana (SATU TUGAS, SAMPAI TUNTAS + E6)
1. Baca RULES sampai habis (requirements sudah dibaca parent; builder baca ulang + kit).
2. Pelajari pemenang: game arcade judge — baca brief + /rounds/board sesudah ronde 1 (5 atas/5 bawah).
3. v1 submit ~2 jam setelah buka (target ~05:00 WIB 2 Des), SEBELUM cutoff ronde 1 (09:00 WIB).
4. v2 sebelum cutoff ronde 2 (15:00 WIB), v3 sebelum cutoff ronde 3 (21:00 WIB) — perubahan BESAR, lock-first.
5. Validasi: makefun check 0 gagal + nobody test + screenshot asli + audit keamanan, sebelum tiap submit.
6. Submit HANYA atas tap Noe / VERIFIED-READY. Entri judged: GATE DUEL berlaku; duel harness belum bisa putuskan (house judge tak terjangkau dari VM) — submit tanpa duel lolos hanya atas perintah eksplisit Noe per-kasus, dicatat jujur sebagai duel-kalah.
7. Lapor tiap tonggak ke chat makefun (list pendek + sumber).

## Batasan
- Jangan clone repo dengan --depth/shallow. Jangan baca file kode pre-open di sesi build (authored-lines rule).
- Jangan submit tanpa gate PASS + bundle lengkap + tanpa security notice terbuka.
- Jangan laporkan kontestan lain (jarak ke batas rank berbayar boleh sebagai jarak kita).

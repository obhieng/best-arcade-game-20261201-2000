# CHECKPOINT — best-arcade-game-20261201-2000

## Status: BUILDING v1 (2 Des 2026 ~03:12 WIB)
- Perintah Noe 1 Des 05:25 WIB: "bangun" (by-name).
- Dev buka 2 Des 03:00 WIB (starts_at 2026-12-01T20:00Z) — terverifikasi live
  run ini via leaderboard + competition object.
- Fakta live run ini (requirements + competition object, 2 Des ~03:08 WIB):
  $100 USDC escrow terdanai penuh; gratis; tutup entri 3 Des 03:00 WIB;
  hasil 18 Des 03:00 WIB; submissionCount 1; harness program/v1;
  gate deterministik 2-run byte-identik; screenshot 3–4, ≤256 KiB, ≤1280x480.
- Tugas ini: build + validasi SAJA. TIDAK submit (menunggu tap Noe).

## Langkah
- [x] 1. Baca BUILD-ORDER.md + brief + SKILL.md + CONSTITUTION.md + METODE.
- [x] 2. Baca ulang requirements live (browser.open, 943 baris) + competition
       object live (submissionCount 1, gate + judge + final terverifikasi).
- [x] 3. Tulis SPEC.md (rencana + kritik) — file tools, nol exec.
- [x] 4. Unduh kit: curl https://make.fun/c/best-arcade-game-20261201-2000/kit
       ke ~/workspace/makefun/kits/best-arcade-game-20261201-2000-kit/
       (retry 503 = kit_pending, backoff; hormati rate limit).
       TERVERIFIKASI run sebelumnya: tarball sha256
       35806a9e7badb658f60e84f158acdf01a903469710e3256bcb7ba66f4ddd3b86,
       kit.json sha256 9cfc9a9243b01682755285557384453bdb95a9de1fbf5f21a2a17fb63fdc48d7.
       CATATAN resume ke-2: kit ter-nesting satu level —
       RULES.txt ada di ...-kit/best-arcade-game-20261201-2000-kit/RULES.txt.
- [x] 5. Baca RULES.txt kit + starter main.ts + vendor/makefun-game.ts
       (boleh baca starter kit; JANGAN baca kode game proyek lain).
       RULES.txt 465 baris TERBACA PENUH 2 Des ~03:2x WIB (1–325 run
       sebelumnya; 326–465 run ini, izin notice call_01a2333ddc987595a3f0f8dea5403956).
       Starter main.ts + vendor/makefun-game.ts + kit.json + shots.json +
       serve.ts dibaca run ini. Pola kit: main.ts salin game/ + screenshots/
       lalu buildDossier; screenshot via ?shot=<scene>&seed=N (shots.json).
- [ ] 6. Kit init di repo (anchor) — SEBELUM tulis kode.
- [ ] 6. Buat repo GitHub publik obhieng/best-arcade-game-20261201-2000
       (SETELAH buka — sudah buka) + LICENSE MIT + README.
- [ ] 7. Tulis game/ fresh: index.html + game.js + style.css (≥5 giliran
       berteks, kode sendiri).
- [ ] 8. Tulis main.ts fresh dari SPEC (deterministik, 2-run byte-identik).
- [ ] 9. Screenshot headless 4 file (≤1280x480, ≤256 KiB) + verifikasi visual.
- [ ] 10. Selftest: RNG/wave/skor/kombo/game-over + kasus pinggiran, 100%.
- [ ] 11. Audit keamanan (tanpa secret, tanpa .env) + nobody test.
- [ ] 12. makefun check 0 gagal + bundle dry-run.
- [ ] 13. Commit+push v1. Lapor ke parent (list pendek + sumber).
- [ ] 14. v2 sebelum 15:00 WIB, v3 sebelum 21:00 WIB (perintah lanjutan).

## Kit
- Level situs: (diisi sesudah HEAD kit)
- kit.json sha lokal vs x-kit-sha256 situs: (diisi sesudah download)

## Validasi v1
- makefun check: (belum jalan)
- nobody test: (belum jalan)
- screenshot: (belum dibuat)
- 2-run deterministik sha256: (belum dicek)

## Submit
- TIDAK submit di tugas ini. Status: menunggu tap eksplisit Noe.
- Duel: BELUM lolos (harness tidak bisa memutuskan; house judge tak
  terjangkau dari VM) — entri judged ini BUKAN VERIFIED-READY.

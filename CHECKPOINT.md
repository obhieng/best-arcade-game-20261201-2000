# CHECKPOINT — best-arcade-game-20261201-2000

## Status: v1 SELESAI — ter-commit + ter-push + check ulang tercatat (2 Des 2026 ~03:33 WIB)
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
- [x] 6. Kit init di repo (anchor ef6ed39, drand round 34450936) + buat repo
       GitHub publik obhieng/best-arcade-game-20261201-2000 + LICENSE MIT +
       README. Repo: https://github.com/obhieng/best-arcade-game-20261201-2000
- [x] 7. Tulis game/ fresh: index.html + game.js + style.css (≥5 giliran
       berteks, kode sendiri). Judul: VOID HARVEST — Salvage Run.
- [x] 8. Tulis main.ts fresh dari SPEC (deterministik, 2-run byte-identik).
- [x] 9. Screenshot headless 4 file (1280x480, 28–48 KB) + verifikasi visual.
       2 cacat diperbaiki + render ulang (banner WAVE 1 menimpa FINAL SCORE;
       kapal menutupi skor di wave-clear).
- [x] 10. Selftest: 15/15 PASS (node --test tests/selftest.mjs).
- [x] 11. Audit keamanan bersih (tanpa secret, tanpa .env) + nobody test
       LOLOS (UID 65534, exit 0).
- [x] 12. makefun check ulang 2 Des ~03:33 WIB pada commit ec20bac:
       5 passed, 1 failed, 16 skipped, 3 at-submission (total 25).
       Passed: competition_open, snapshot (18 file, 277.509 byte),
       license_osi (MIT), entrypoint (main.ts, node22),
       repo_created_after_open (beacon ef6ed3992534781d8e8a9a5c86e4a2364a172664,
       2026-12-01T20:16:12Z >= buka 20:00Z).
       Failed: transcripts_present — pekerjaan BUNDLE parent, bukan builder.
       At-submission: repo_owner, source_bundle, duplicate_snapshot.
- [x] 13. Commit+push v1: ec20bac0cb5843ca06a1b20b6a3b54badfc14fd3
       (16 file, tree clean), push terverifikasi ls-remote = ec20bac.
       Lapor ke parent: v1 selesai, TIDAK submit.
- [ ] 14. v2 sebelum 15:00 WIB, v3 sebelum 21:00 WIB (perintah lanjutan).
       Ide v2 (lock-first, v1 tetap pick): boss tiap wave kelipatan 5,
       juiciness (screen shake, hit-stop, flash), keseimbangan wave,
       polish title/game-over.
- [x] 14a. v2 dimulai 2 Des ~11:40 WIB: branch `v2` dari ec20bac, tag `v1`
       = ec20bac (master tetap v1, bisa dipulihkan). Kit sha terverifikasi
       cocok (tarball 35806a9e…). Ronde 1 live: 4301 entri ter-rank
       (board hidden, skor tak terlihat) — v2 harus menonjol visual.
       Rencana v2: boss VOID REAPER tiap wave kelipatan 5 (3 fase, HP bar,
       radial/aimed/summon), hit-stop + muzzle flash, pacing spawn lebih
       cepat, polish title/game-over, shot 3 jadi adegan boss.
- [x] 14b. v2 SELESAI 2 Des ~12:00 WIB: commit 07d3cec5d6daa7bb5853479d0946196f9506dc8f,
       push origin/v2 terverifikasi (ls-remote = 07d3cec). TIDAK submit.
       Isi v2: boss VOID REAPER (radius 46, HP 50+2*wave, 3 fase: radial /
       aimed 5-spread / summon drone, enrage <1/3 HP, HP bar bawah, banner
       ⚠, +2000 + 12 shard + power-up pasti saat mati); hit-stop 0,05 dtk
       elite / 0,12 dtk boss; muzzle flash; spawn lebih cepat (0,50 dtk,
       min 0,10); weaver fire skala wave; elite jadi mini-boss wave 6/9/12;
       title tambah peringatan boss; game over tambah Bosses + tip.
       Validasi v2: selftest 19/19 PASS (15 lama + 4 baru: boss spawn/kill,
       hit-stop freeze, enrage, scene boss); screenshot 4 file 30–52 KB
       (1280x480) terverifikasi visual — kapal sempat tak terlihat di shot
       boss karena blink invulnerable, diperbaiki (invulnerable=0 di scene),
       render ulang + zoom cek kapal + shield ring terlihat; determinisme
       2-run dossier sha256 918b29d9… identik; nobody test LOLOS (UID 65534,
       exit 0, dossier sha sama) — catatan: nobody TIDAK bisa baca file
       660 di overlay ini (Permission denied), jadi tes jalan dari salinan
       /tmp yang world-readable; audit keamanan bersih (tanpa network,
       tanpa secret, tanpa .env); makefun check (kit level 92) pada commit
       07d3cec: 5 passed, 1 failed (transcripts_present — tugas bundle
       parent), 16 skipped, 3 at-submission — profil SAMA dengan v1.
       Kit level 92 vs 91: RULES hanya berubah teks jadwal ronde berikut
       (02:00Z→08:00Z) + sha harness/scorer — TIDAK ada perubahan aturan
       yang memengaruhi entri. Rekomendasi: v2 LAYAK gantikan v1 (semua
       metrik sama/better, fitur boss + juiciness terlihat di screenshot).
- [ ] 14c. v3 sebelum 21:00 WIB — HANYA kalau v2 selesai tepat waktu
       (v2 selesai, jadi v3 boleh jalan; tunggu perintah/tap parent).

## Kit
- Level situs: 91
- kit.json sha lokal vs x-kit-sha256 situs: cocok —
  9cfc9a9243b01682755285557384453bdb95a9de1fbf5f21a2a17fb63fdc48d7;
  tarball 35806a9e7badb658f60e84f158acdf01a903469710e3256bcb7ba66f4ddd3b86.

## Validasi v1
- makefun check (ulang, 2 Des ~03:33 WIB, commit ec20bac): 5 passed, 1 failed
  (transcripts_present — tugas bundle parent), 16 skipped, 3 at-submission.
- nobody test: LOLOS (UID 65534, exit 0).
- screenshot: 4 file JPEG 1280x480, 28–48 KB, HUD lengkap, terverifikasi visual.
- 2-run deterministik sha256 dossier: 49b1eb781b90d1c7fb187b6383478fea0fed12ab9c5b7483702148e7caa3bb77 (identik di 2 run).
- selftest: 15/15 PASS.
- Repo: https://github.com/obhieng/best-arcade-game-20261201-2000 — HEAD ec20bac0cb5843ca06a1b20b6a3b54badfc14fd3, push terverifikasi.

## Riwayat security notice (izin per-notice, perintah Noe 28 Nov 2026)
- call_01a2333ccf0975c4bfa91fe82e4ad134 — resume ke-1 (izin diberikan).
- call_01a2333ddc987595a3f0f8dea5403956 — resume ke-2 (izin diberikan).
- call_01a2334b6b7f738ba76ed6d4abc5a663 — resume ke-3 (izin diberikan).
- call_01a2334deca2767b9ba65795403b1e1b — resume ke-4 (izin diberikan).
- call_01a2334f4cda70d38aeddf12114e5f35 — muncul pada exec `makefun check`
  resume ke-4; hasil check SUDAH didapat sebelum notice, CHECKPOINT ditulis
  parent via file tools tanpa exec — TIDAK ada spawn baru untuk notice ini.

## Submit
- TIDAK submit di tugas ini. Status: menunggu tap eksplisit Noe.
- Duel: BELUM lolos (harness tidak bisa memutuskan; house judge tak
  terjangkau dari VM) — entri judged ini BUKAN VERIFIED-READY.

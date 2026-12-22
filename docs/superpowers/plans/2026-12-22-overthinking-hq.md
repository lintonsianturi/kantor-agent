# Overthinking HQ Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Kantor 3D bernama "Overthinking HQ" dengan empat peran tetap yang menerima tugas sesuai jenisnya.

**Architecture:** Daftar peran dan kata kunci ada di `defaults.json`. Fungsi murni `roleOf` memilih peran tiap subagent, simulasi penugasan memakainya di Node dan PHP, dan halaman menampilkan `role` dari JSON state.

**Tech Stack:** Node ≥ 18 (`node:test`), PHP ≥ 8.1, three.js r170 yang sudah disertakan.

**Spec:** `docs/superpowers/specs/2026-12-22-kantor-amoda-design.md`

## Global Constraints
- Keluaran Node dan PHP identik (`bin/parity.mjs` → `PARITY OK`). Tanpa dependensi baru.
- Hanya membaca transkrip; redaksi dan header keamanan tidak berubah.
- Nama tampilan persis `Overthinking HQ`. Nama plugin, perintah, URL, dan atribusi MIT tidak berubah.
- Peran berurutan: `3D Designer`, `Drafter`, `Estimator`, `Project Support` (Budi, Sari, Agus, Rina).
- Obrolan tidak menyebut klien, harga, atau data nyata.

## Review Focus
- Kata kunci di dalam kata lain ("bom" dalam "bombastis"): tidak cocok. (Task 1)
- Tanda hubung, garis bawah, huruf besar ("Shop-Drawing", "CUTTING_LIST"): tetap cocok. (Task 1)
- Deskripsi kosong: jenis subagent dipakai, lalu Project Support. (Task 1)
- Tiga tugas Estimator bersamaan: Agus dan dua freelancer Estimator; anggota lain tetap santai. (Task 2)
- Nama peran panjang di kartu ponsel 390 px: tidak menimbulkan scroll horizontal. (Task 3)

Semua path di bawah relatif ke `skills/kantor-agent/runtime/`.

### Task 1: Pengenal peran

**Files:** Create `lib/node/roles.mjs`, `lib/php/Roles.php`, `test/roles.test.mjs`. Modify `defaults.json`, `lib/node/config.mjs`, `lib/php/Config.php`.

**Interfaces — Produces:**
- `defaults.json` → `roles: [{ name, keywords: string[] }]`, kata kunci sesuai tabel spec ditambah `menghitung`, `perhitungan`; diteruskan sebagai `cfg.roles`.
- `roleOf(roles, description, agentType): number` dan `KRoles::of(array $roles, string $description, string $agentType): int`, mengembalikan indeks peran.

Algoritma: ubah ke huruf kecil ASCII, ganti deretan non-`[a-z0-9]` dengan satu spasi, apit dengan spasi, lalu cari `" kata "`. Posisi terkecil menang, seri dimenangkan kata kunci terpanjang. Coba deskripsi, lalu jenis subagent, lalu peran terakhir.

- [ ] Tulis tes yang gagal, satu tabel dijalankan ke Node dan PHP (`php -r`):

```js
const CASES = [
  ['Render interior unit', '', 0], ['Buat model 3D dari denah', '', 0],
  ['Shop-Drawing pintu', '', 1], ['CUTTING_LIST dari IFC', '', 1],
  ['Hitung BOQ dari shop drawing', '', 2], ['Kalkulasi AC per ruang', '', 2],
  ['Teks bombastis', '', 3], ['Balas email vendor', '', 3],
  ['', 'shop-drawing', 1], ['', 'general-purpose', 3],
];
```
- [ ] `node --test test/roles.test.mjs` → FAIL (modul belum ada).
- [ ] Implementasikan, jalankan lagi → PASS. Commit.

### Task 2: Penugasan menurut peran

**Files:** Modify `lib/node/office.mjs`, `lib/php/Office.php`, `bin/parity.mjs` bila perlu. Create `test/office.test.mjs`.

**Interfaces — Consumes:** `roleOf`, `KRoles::of`. **Produces:** `role: string` pada setiap item `team`, `freelancers`, dan `runs`.

Tes membuat transkrip sintetis di folder sementara lewat `CLAUDE_CONFIG_DIR`, lalu memanggil `buildState`.

- [ ] Tulis tes yang gagal:
  - `boq sendirian → Agus`: `team[2].state === 'bekerja'`, tiga lainnya `santai`.
  - `tiga estimator`: Agus bekerja; `freelancers.length === 2`, semua `role === 'Estimator'`.
  - `tak dikenal → Rina`: `team[3].state === 'bekerja'`.
  - `dilanjutkan`: subagent Agus yang dibangunkan lagi tetap di `team[2]`.
  - `jeda 60 detik`: tugas kedua 30 detik setelah selesai → freelancer; 61 detik → Agus.
- [ ] Jalankan → FAIL. Ganti pencarian anggota bebas pertama dengan `pool[role]` saja; perbarui komentar aturan. Jalankan → PASS.
- [ ] `node bin/parity.mjs --project=<project sintetis>` → `PARITY OK`. Commit.

### Task 3: Nama, peran, dan suasana di halaman

**Files:** Modify `views/page.html`, `public/assets/kantor.js`, `lib/node/http.mjs`, `lib/php/Http.php`.

**Interfaces — Consumes:** `role` dari state. **Produces:** `window.KANTOR.roles: string[]` (nama saja).

- [ ] Judul tab dan bar atas menjadi `Overthinking HQ · {{TITLE}}`.
- [ ] Peran menggantikan "Tim" di label, papan meja, kartu, dan riwayat. Freelancer menjadi `Freelancer · <peran>`; kelas kartu `fl` ditentukan dari jenis, bukan dari teks peran.
- [ ] Ruangan: tulisan dinding kiri "Overthinking HQ" dengan "AMODA" kecil, maket modular di meja rapat, denah berbingkai, rak sampel material. Tidak menutupi papan, pintu, atau jalur jalan.
- [ ] Ganti `QUIPS` dan `CHAT` dengan obrolan overthinking dan studio, mis. "File-nya final_v7_fix_beneran 😅".
- [ ] Jalankan server dengan data sintetis; screenshot 1440×900 dan ponsel 390 px. Harus: tanpa error konsol, `scrollWidth <= innerWidth`, semua peran terbaca. Commit.

### Task 4: Dokumentasi dan pemeriksaan akhir

**Files:** Modify `README.md`, `CHANGELOG.md`, `skills/kantor-agent/SKILL.md` (dari root repo).

- [ ] Jelaskan peran, kata kunci, dan aturan freelancer yang baru; hapus kalimat "anggota bebas pertama".
- [ ] `node --test test/*.test.mjs`, `parity.mjs`, dan `bin/check.mjs` semuanya lulus. Commit dan push.

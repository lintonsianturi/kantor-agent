# Overthinking HQ (kantor AMODA): rancangan singkat

## Tujuan
Kantor 3D ini terasa sebagai kantor AMODA, dan jenis pekerjaan yang sedang berjalan langsung terbaca dari siapa yang bekerja.
Asumsi (belum dikonfirmasi): dipakai sendiri, sesekali ditunjukkan ke tim atau tamu.

## Diputuskan pemilik
- Empat peran: 3D Designer, Drafter, Estimator, Project Support.
- Peran tetap per orang.
- Nama tampilan: "Overthinking HQ".

## Pendekatan
1. **Peran tetap per orang (dipilih).** Mudah dibaca. Konsekuensi: aturan penugasan berubah dan freelancer lebih sering muncul.
2. Label mengikuti tugas. Perubahan lebih kecil, tetapi karakter tidak punya identitas.

## Peran dan kata kunci (usulan)
| Peran | Karakter | Kata kunci awal |
|---|---|---|
| 3D Designer | Budi | 3d, sketchup, skp, ifc, render, model, modeling, visualisasi |
| Drafter | Sari | shop drawing, shopdrawing, gambar kerja, drafting, denah, dxf, dwg, ded, layout, cutting list, nesting |
| Estimator | Agus | boq, bom, rab, upa, harga, estimasi, biaya, hitung, kalkulasi, volume |
| Project Support | Rina | tanpa kata kunci: menerima semua yang tidak cocok |

- Dicocokkan ke deskripsi tugas, lalu ke jenis subagent bila deskripsi tidak cocok. Kata utuh, tanpa membedakan huruf besar/kecil.
- Bila beberapa peran cocok, kata yang muncul **paling awal** menang; bila posisinya sama, frasa terpanjang menang.
  "Hitung BOQ dari shop drawing" → Estimator. "Cutting list dari IFC" → Drafter.
- Nama peran dan kata kunci ada di `defaults.json`. Nama orang tetap bisa ditimpa per project.

## Aturan penugasan
- Tugas hanya diberikan ke pemegang perannya. Bila ia sibuk, atau baru selesai kurang dari 60 detik lalu (aturan lama), datang freelancer dengan peran yang sama.
- Peran ditentukan sekali per subagent. Subagent yang dilanjutkan tetap memakai peran dan, bila bebas, orang yang sama.
- Empat meja cadangan dan kartu "+N" tidak berubah.

## Tampilan
- Peran tampil di label karakter, papan nama meja, kartu bawah, dan riwayat. Freelancer: "Freelancer · Estimator" beserta namanya.
- Judul "Overthinking HQ" diikuti nama project. Sesi utama tetap "Ketua" (Joko).
- Ruangan: maket unit modular di meja rapat, gambar denah di dinding, rak sampel material, tulisan "Overthinking HQ" besar dan "AMODA" kecil di dinding.
- Obrolan santai bertema proyek dan kebiasaan overthinking (revisi, "final_v7", mikir ulang), tanpa klien, harga, atau data nyata.
- Logo dan warna resmi menyusul; sementara tulisan biasa dan palet yang ada.

## Batasan
- Server Node dan PHP harus menghasilkan keluaran yang sama (`bin/parity.mjs`).
- Tetap hanya membaca data, lokal, dan disensor. Tanpa dependensi baru. Lisensi MIT dan atribusi asli dipertahankan.

## Di luar cakupan
Penggabungan aktivitas dari banyak komputer, login, dan perubahan nama plugin atau perintahnya.

## Selesai bila
- Uji otomatis mencakup: tiap peran, tugas tanpa kecocokan, kecocokan ganda, peran sibuk → freelancer berperan sama, dan subagent yang dilanjutkan.
- `parity.mjs` lulus, dan tampilan desktop serta ponsel diperiksa lewat screenshot dengan transkrip sintetis.

## Diserahkan ke pembuat
Bentuk dan posisi properti ruangan, isi obrolan, serta penyesuaian kecil kata kunci.

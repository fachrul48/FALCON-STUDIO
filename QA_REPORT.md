# QA Report   Falcon Studio

Tanggal: 9 Desember 2026 · Cakupan: `index.html`, `privacy.html`, `terms.html`, `404.html`

## Ringkasan

| Pemeriksaan | Hasil |
|---|---|
| Console error / pageerror | **0** (4 halaman × 2 tema × 2 viewport) |
| Horizontal scroll | **0 px** pada 390 / 768 / 1440 px, tema terang & gelap |
| Tumpang-tindih elemen | **0** (deteksi pasangan sibling pada 13 kontainer grid/flex) |
| Teks terpotong | **0** |
| Link lokal mati | **0** |
| Anchor mati (`href="#…"`) | **0** |
| Pelanggaran kontras WCAG AA | **0** (audit compositing alpha, teks konten saja) |
| Font termuat | Montserrat ✅ · JetBrains Mono ✅ |
| Struktur heading | 1× `<h1>`, tanpa lompatan level |
| Elemen tanpa label aksesibel | **0** |
| Gambar tanpa `alt` | **0** |
| Fallback tanpa JS | Konten utuh, 12 paket harga terbaca, statistik tampil nilai final |

## Bug yang ditemukan & diperbaiki selama QA

| # | Bug | Dampak | Perbaikan |
|---|---|---|---|
| 1 | `class="ptabs"` dipakai pada kontainer **dan** tombol tab | `querySelector` mengembalikan tombol, panel harga tidak berfungsi | Kontainer diganti menjadi `.tablist` |
| 2 | `.no-js` hanya ada di `<body>`, sedangkan CSS memakai `html.no-js` | Tablist tidak tersembunyi tanpa JS | `no-js` dipindah ke `<html>` |
| 3 | Statistik hero diisi teks `0` | Tanpa JS, angka tampil "0" | Nilai final ditulis langsung di HTML, JS hanya menganimasikan |
| 4 | Kontras pill 2.29:1 | Gagal WCAG AA | `--pill-fg` digelapkan / diterangkan sesuai tema |
| 5 | Target sentuh footer 22–38 px | Sulit ditekan di ponsel | `min-height` 36–44 px, ikon sosial 44 px |
| 6 | Path absolut `/css/style.css` | Gagal saat dibuka via `file://` | Diganti path relatif |
| 7 | Teks OG image melampaui kanvas | Pratinjau sosial terpotong | Font Montserrat/JetBrains dimuat lokal + assert margin di generator |

## Verifikasi interaktif

| Fitur | Hasil |
|---|---|
| Toggle tema terang ↔ gelap | ✅ (`data-theme` berubah, tersimpan di `localStorage`) |
| Menu mobile buka/tutup | ✅ (`aria-expanded` sinkron, tutup saat link diklik / Escape / klik luar) |
| Tab harga (6 jenis) | ✅ panel berganti, `aria-selected` benar |
| Navigasi keyboard tab | ✅ panah kiri/kanan, Home, End |
| Deep-link `#paket-ecom` | ✅ membuka tab yang sesuai |
| Accordion FAQ | ✅ satu terbuka sekaligus |
| Scroll progress + header solid | ✅ |
| Counter statistik | ✅ animasi saat masuk viewport |

## Catatan

- Verifikasi visual otomatis (vision model) tidak tersedia saat QA berjalan karena penyedia layanan mengembalikan 503. Sebagai gantinya dilakukan audit geometri terprogram (posisi, ukuran, tumpang-tindih, clipping) yang mencakup seluruh elemen halaman pada 3 lebar layar dan 2 tema.
- `assets/work-simpan-pas.jpg` tidak lagi dipakai oleh halaman mana pun dan bisa dihapus.

## Perintah reproduksi

```bash
npm i --no-save playwright@1.56.0
node tools/verify.js
node tools/geom.js
node tools/audit.js
node tools/nojs.js
```

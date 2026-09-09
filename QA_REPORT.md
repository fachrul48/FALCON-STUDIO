# QA & Security Report — FALCON STUDIO WEBSITE

- **Tanggal:** 8 September 2026
- **Auditor:** Strix (profil cyber-sec, task t_f9400ff5)
- **Scope:** index.html (440 baris), css/style.css (646 baris), js/main.js (104 baris)
- **Mode:** Audit-only. Tidak ada file kode yang diubah.

---

## VERDICT: ✅ LULUS BERSYARAT

Tidak ada blocker keamanan. Kode bersih dari pola berbahaya.
Namun ada **3 temuan major** (kontras aksesibilitas + link placeholder)
yang HARUS dibereskan sebelum situs tayang produksi.

---

## 1. SECURITY — PASS ✅

Dites dengan grep pattern + pembacaan manual seluruh file:

| Cek | Hasil |
|---|---|
| `eval()`, `document.write`, `innerHTML` | ❌ tidak ada — bersih |
| Inline event handler (`onclick=` dll) | ❌ tidak ada — bersih |
| `javascript:` URL | ❌ tidak ada — bersih |
| Script eksternal | Hanya 1 inline script (baris 16, `classList.add('js')` — harmless) + `js/main.js` lokal. Tidak ada CDN script. |
| `target="_blank"` tanpa `rel="noopener"` | ✅ semua 6 tautan eksternal (baris 373, 406, 421, 424, 427) sudah pakai `rel="noopener"` |
| Form tanpa action | ✅ tidak ada `<form>` sama sekali (kontak via mailto/wa.me) |
| Komentar bocor info internal | ✅ hanya komentar pembatas section (`══ NAVBAR ══`), tidak ada TODO/credential/path internal |
| JS memproses data tak terpercaya | ✅ `main.js` hanya baca `data-count`/`data-decimals` milik sendiri via `getAttribute` + `parseFloat`, output ke `textContent` (bukan innerHTML). Aman. |

Catatan: tidak ada CSP header — wajar untuk static site, tapi kalau di-host di Nginx/Cloudflare, tambahkan `Content-Security-Policy: default-src 'self'; style-src 'self' fonts.googleapis.com 'unsafe-inline'; font-src fonts.gstatic.com` sebagai hardening (opsional, bukan syarat lulus).

## 2. VALIDITAS HTML — PASS ✅

- `html-validate index.html` → **exit 0, nol error**.
- Tidak ada duplikat id (10 id unik: hero, layanan, portofolio, proses, kenapa, testimoni, kontak, site-nav, top, year).
- Tag tertutup seimbang (section 8 buka/8 tutup, footer 1/1, main 1/1).
- ⚠️ **Minor — heading skip level:** di footer, struktur melompat `h2 → h4` (baris 396, 404, 411 — `<h4>Navigasi/Kontak/Perusahaan>` tanpa `h3` di antaranya). Secara teknis valid, tapi kurang ideal untuk screen reader. Saran: pakai `h3` atau `p.sr-heading` bergaya tebal.

## 3. LINK & ASET — PASS dengan catatan ⚠️

- ✅ Semua anchor `#section` valid: #hero, #layanan, #portofolio, #proses, #kenapa, #testimoni, #kontak → semua punya elemen target.
- ✅ Tidak ada `<img>` eksternal → nol risiko 404 gambar. Semua visual = inline SVG + placeholder CSS monokrom.
- ✅ Font: Google Fonts (Space Grotesk + Inter) dengan `preconnect` yang benar.
- ✅ Favicon = data-URI SVG, tidak ada request eksternal.
- 🔴 **MAJOR — 3 link mati `href="#"`** di footer "Perusahaan" (baris 412–414): Karier, Kebijakan Privasi, Syarat & Ketentuan. Untuk company profile yang tayang publik, Kebijakan Privasi wajib ada (apalagi kalau pasang analytics). Sebelum launch: sediakan halamannya atau sembungkan linknya.
- 🔴 **MAJOR — kontak & sosial masih placeholder:**
  - Baris 373 & 406: `https://wa.me/6281234567890` → nomor contoh, tidak valid.
  - Baris 421/424/427: `instagram.com`, `linkedin.com`, `github.com` → URL homepage, bukan profil Falcon Studio.
  - Ganti dengan data real sebelum tayang.

## 4. RESPONSIF — PASS ✅

- Mobile-first; breakpoint di `48rem` (768px) dan `64rem` (1024px) — masuk akal, konsisten rem (bukan px). Lebar 375px tertangani oleh default mobile.
- Menu hamburger < 768px dengan panel absolut + transisi visibility (bukan `display:none`, jadi animatable dan tetap accessible).
- Grid adaptif: hero-stats 2→4 kolom, portfolio 1→2→3 kolom, footer 1→4 kolom.
- `clamp()` dipakai untuk tipografi & padding section — fluid tanpa lompatan jelek.
- `overflow:hidden` hanya di `.hero` (untuk glow), tidak ada risiko horizontal scroll.
- ⚠️ Minor: `47.99rem` (baris 183) dan `48rem` (baris 202) menyisakan gap 0.01px — pola yang lazim dan tidak bermasalah, tapi bisa dirapikan jadi `max-width: 47.999rem` bila mau presisi.

## 5. AKSESIBILITAS — 1 MAJOR, sisanya PASS

- ✅ Skip-link ada (baris 19) dan muncul saat focus.
- ✅ `aria-label` pada brand, nav, tombol hamburger (`aria-expanded` + `aria-controls` dikelola JS dengan benar), ikon sosial.
- ✅ Semua SVG dekoratif `aria-hidden="true"`.
- ✅ `prefers-reduced-motion` dihormati di CSS (baris 635) DAN JS (baris 12, 48, 84).
- ✅ Fallback tanpa JS: konten tetap tampil (reveal hanya aktif dengan class `.js`).
- ✅ Focus state: tidak ada `outline:none` di seluruh CSS → indikator focus default browser utuh. ⚠️ Minor: sebaiknya tambah `:focus-visible` custom (mis. `outline: 2px solid var(--white); outline-offset: 3px`) biar konsisten dengan tema.
- 🔴 **MAJOR — kontras gagal WCAG AA pada teks abu di latar gelap.**
  Rumus rasio kontras dihitung dari nilai token:

  | Kombinasi | Rasio | Kebutuhan (teks kecil) | Status |
  |---|---|---|---|
  | `--gray-500 #6f6f6f` di `--black #0a0a0a` | **3.94:1** | 4.5:1 | ❌ FAIL |
  | `--gray-500 #6f6f6f` di `--gray-900 #151515` | **3.63:1** | 4.5:1 | ❌ FAIL |
  | `--gray-400 #9a9a9a` di latar gelap | 6.49–7.04:1 | 4.5:1 | ✅ PASS |
  | `--gray-500` di latar terang `#fafafa` | 4.81:1 | 4.5:1 | ✅ PASS |
  | putih/hitam murni | 18.97:1 | — | ✅ PASS |

  Lokasi terdampak (teks kecil, latar gelap):
  - `.stat-label` (baris css 303) — label statistik hero, di `#0a0a0a`
  - `.work-client` (css 409) — subjudul kartu portofolio, di `#0a0a0a`
  - `.footer-brand p` (css 581), `.footer-addr` (css 595), `.footer-bottom` (css 607) — di `#0a0a0a`
  **Fix:** ganti `--gray-500` → `--gray-400` (#9a9a9a) untuk semua teks di section gelap, atau turunkan `--gray-500` jadi ≤ `#8a8a8a` (≥4.5:1 di #0a0a0a).

## 6. KONSISTENSI BRAND — PASS ✅

- Seluruh warna di CSS & HTML: `#0a0a0a`, `#fafafa`, dan skala abu `#151515–#f0f0f0`. Nol warna mencolok (tidak ada hsl/rgb berwarna, semua rgba = monokrom r=g=b).
- Highlight visual murni dari gradient monokrom + glow radial — sesuai spesifikasi.

---

## Ringkasan Temuan

| # | Severity | Temuan | Lokasi |
|---|---|---|---|
| 1 | **MAJOR** | Kontras `--gray-500` di latar gelap gagal WCAG AA (3.63–3.94:1 < 4.5:1) | css 303, 409, 581, 595, 607 |
| 2 | **MAJOR** | 3 link mati `href="#"` (Karier, Kebijakan Privasi, S&K) | index.html 412–414 |
| 3 | **MAJOR** | Nomor WhatsApp & URL sosial masih placeholder | index.html 373, 406, 421, 424, 427 |
| 4 | Minor | Heading skip `h2→h4` di footer | index.html 396, 404, 411 |
| 5 | Minor | Tidak ada `:focus-visible` custom (default browser masih jalan) | style.css (global) |
| 6 | Minor | `node_modules/` 14 MB (playwright-core sisa QA developer) + `package.json` tidak ada — sisa tooling tertinggal di folder kerja | root folder |
| 7 | Minor | `preview-hero.png` (91 KB) artefak QA developer tertinggal di root | root folder |
| 8 | Minor | `og:image` belum ada di meta sosial | index.html head |

**Blocker: 0. Major: 3. Minor: 5.**

## Remediation Plan (untuk developer)

1. **(Major #1)** Ganti `color: var(--gray-500)` → `var(--gray-400)` pada selector di section gelap, ATAU ubah token `--gray-500` jadi `#8a8a8a`. Effort: 5 menit. Verifikasi: WCAG contrast ≥ 4.5:1.
2. **(Major #2)** Sediakan halaman Kebijakan Privasi & S&K (minimal 1 halaman sederhana) atau hapus link sampai tersedia. Effort: 1–2 jam.
3. **(Major #3)** Ganti nomor WA asli + URL profil sosial media Falcon Studio yang benar. Effort: 5 menit.
4. **(Minor)** Bersihkan `node_modules/` dan `preview-hero.png` dari folder rilis (sudah masuk `.gitignore`, tapi hapus fisik sebelum deploy). Effort: 1 menit.
5. **(Minor)** `h4` footer → `h3`; tambah blok `:focus-visible`; tambah `og:image`.

Setelah item 1–3 selesai, situs **layak tayang** tanpa perlu audit ulang penuh — cukup verifikasi titik oleh reviewer.

---
*Laporan ini jujur terhadap coverage: semua cek di checklist task dijalankan (statis + html-validate + hitung kontras matematis). Yang TIDAK dites: rendering browser live (diserahkan ke QA developer T1 yang sudah memverifikasi headless Edge 375/768/1440 — 0 console error), dan performa jaringan riil.*

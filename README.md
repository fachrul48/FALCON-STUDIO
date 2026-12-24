# Falcon Studio   Website Company Profile

Situs statis premium untuk agensi Falcon Studio: website, sistem internal, arsitektur software, dan infrastruktur server.
Tanpa build step, tanpa framework   buka `index.html` langsung di browser, atau host di mana saja (Netlify, Vercel, GitHub Pages, Nginx).

## Struktur

```
index.html          beranda (hero, layanan, portofolio, harga, proses, kenapa kami, tim, testimoni, FAQ, CTA)
privacy.html        kebijakan privasi
terms.html          ketentuan layanan
404.html            halaman error bermerek
favicon.svg         ikon situs
og-image.png        gambar pratinjau sosial (1200×630)
css/style.css       design system: token, layout, komponen, animasi
js/main.js          tema, menu mobile, tab harga, scroll progress, reveal, counter
tools/              generator OG image + skrip verifikasi Playwright
```

## Design system

| Aspek | Nilai |
|-------|-------|
| Ink (teks) | `#0d0d0d` |
| Paper (latar terang) | `#f2f4f0` |
| Aksen lime | `#bff549` |
| Permukaan terang | `#f5f5f7` → `#ffffff` |
| Permukaan gelap | `#0d0d0d` → `#151618` |
| Heading | **Montserrat** 700/800, tracking `-.035em` |
| Label / eyebrow | **JetBrains Mono** 700, uppercase, tracking `.16em` |

Motif visual: blok lime penanda di akhir headline hero, pill dengan titik lime, kartu bersudut 22px dengan bayangan lembut, dan tab harga yang berubah menjadi tombol solid saat dipilih.

### Tema terang & gelap

Tombol tema di header (dan di menu mobile) mengganti seluruh token lewat atribut `data-theme` pada `<html>`.
Pilihan disimpan di `localStorage` (`falcon-theme`) dan diterapkan **sebelum** paint oleh skrip inline di `<head>`   tidak ada kilatan putih saat memuat halaman gelap.

### Robot pendamping

Maskot robot hadir di semua halaman sebagai elemen `position: fixed` di pojok kanan bawah (di atas tombol WhatsApp). Robot disuntik oleh `js/main.js`, jadi markup tidak perlu diduplikasi di `index.html`, `privacy.html`, `terms.html`, dan `404.html`. Bubble pesannya mengikuti section yang sedang dilihat (`IntersectionObserver`) dan bereaksi saat ganti tema, pilih tab harga, buka FAQ, atau klik CTA WhatsApp. Status minimize disimpan di `localStorage` (`falcon-bot-min`). Tombol pendamping punya `aria-label`/`aria-expanded`, dan seluruh animasi mati pada `prefers-reduced-motion`.

## Bagian halaman

1. **Hero**   headline + blok lime, CTA WhatsApp, 4 statistik animasi
2. **Marquee klien**   logo teks berjalan, berhenti saat hover
3. **Layanan**   4 kartu layanan dengan daftar fitur
4. **Portofolio**   6 kartu dengan mockup browser dekoratif
5. **Harga**   6 tab jenis layanan × 2 paket (Basic / Premium), paket unggulan bertema gelap
6. **Cara Kerja**   4 langkah bernomor
7. **Kenapa Kami**   6 alasan
8. **Tim**   4 anggota
9. **Testimoni**   3 kutipan
10. **FAQ**   accordion (satu terbuka sekaligus)
11. **CTA**   panel gelap dengan glow lime
12. **Footer**   navigasi, kontak, sosial, legal

## Aksesibilitas

- Kontras teks **AA terverifikasi** (0 pelanggaran pada audit otomatis, terang & gelap).
- Skip-link, satu `<h1>` per halaman, hierarki heading tanpa lompatan.
- Semua tombol/link punya label; elemen dekoratif ditandai `aria-hidden`.
- Tab harga memakai pola ARIA `tablist` dengan navigasi panah, Home, dan End.
- `prefers-reduced-motion`: seluruh animasi, marquee, dan counter dimatikan; konten tetap tampil penuh.
- **Tanpa JS**: konten, navigasi, dan seluruh paket harga tetap terbaca (kelas `no-js` + fallback CSS).

## Performa

- HTML + CSS + JS ≈ 130 KB sebelum gzip, tanpa gambar raster di halaman.
- Hanya dua keluarga font (Montserrat, JetBrains Mono) via Google Fonts dengan `preconnect`.
- Mockup portofolio dibuat dengan CSS, bukan gambar   nol permintaan tambahan.
- Animasi memakai `transform`/`opacity` dan `IntersectionObserver`; listener scroll di-throttle dengan `requestAnimationFrame`.

## Verifikasi

```bash
npm i --no-save playwright@1.56.0
node tools/verify.js   # 4 halaman × 2 tema × 2 viewport: console error, overflow, dead link, no-JS
node tools/geom.js     # deteksi tumpang-tindih elemen & target sentuh
node tools/audit.js    # kontras AA, font, heading, label
node tools/shoot.js    # screenshot ke .shots/
py tools/make_og_image.py
```

Hasil terakhir: **semua lolos**   0 console error, 0 horizontal scroll, 0 link mati, 0 pelanggaran kontras.

## Deploy

Situs ini statis murni   tidak ada build step. Konfigurasi header/cache/security sudah siap di `netlify.toml` dan `vercel.json`.

### Netlify (drag-drop, tanpa Git)

1. Buka <https://app.netlify.com/drop>.
2. Seret **seluruh folder proyek ini** (bukan zip) ke area drop.
3. Netlify membaca `netlify.toml` otomatis: tanpa build, `publish = "."`, security headers + cache-control aset aktif seketika.
4. Verifikasi: `curl -sI https://<site>.netlify.app/css/style.css` → harus ada `Cache-Control: public, max-age=604800, immutable` dan `Content-Security-Policy`.

### Vercel (import Git repo)

1. Push folder ini ke repo Git (GitHub/GitLab/Bitbucket).
2. Di <https://vercel.com/new> → **Import** repo tersebut.
3. Framework preset: **Other** (Vercel mendeteksi `vercel.json`; build command dikosongkan).
4. Deploy. Header dari `vercel.json` berlaku untuk semua respons.
5. Alternatif tanpa Git: `npx vercel` di folder ini.

### Domain falconstudio.id

Belum di-connect   dilakukan setelah situs live:

- **Netlify**: Site configuration → Domain management → Add domain `falconstudio.id` (+ `www`), lalu tambahkan record DNS sesuai instruksi Netlify.
- **Vercel**: Project → Settings → Domains → tambahkan `falconstudio.id`, arahkan DNS sesuai petunjuk.
- Setelah DNS propagasi, aktifkan HTTPS (otomatis) dan redirect `www` → apex.
- Catatan: `sitemap.xml`, `robots.txt`, serta URL canonical/OG sudah memakai `https://falconstudio.id/`.

### Berkas terkait

| File | Fungsi |
|------|--------|
| `netlify.toml` | Publish root, security headers, cache 1 minggu aset, fallback 404 |
| `vercel.json` | Padanan headers untuk Vercel |
| `sitemap.xml` / `robots.txt` | SEO dasar |
| `tools/fonts/` | Montserrat & JetBrains Mono untuk generator OG image |

## Kustomisasi cepat

- **Warna aksen**: ubah `--lime` di `:root` (`css/style.css`).
- **Nomor WhatsApp**: cari `6282221925533` di `index.html` dan halaman lain, ganti seluruhnya.
- **Harga**: setiap paket ada di blok `.plan` pada bagian `#harga`; teks harga ada di `.plan-price`.
- **Tambah portofolio**: duplikasi satu `<li>` di `.pf-grid`.

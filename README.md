# Falcon Studio — Website Company Profile

Static site hitam-putih premium untuk agensi Falcon Studio.
Tanpa build step, tanpa framework — langsung buka `index.html` di browser, atau host di mana saja (Netlify, Vercel, GitHub Pages, Nginx).

## Struktur

```
index.html      — seluruh halaman (1 file, 8 section)
css/style.css   — desain sistem: token warna, layout, animasi
js/main.js      — menu mobile, reveal-on-scroll, counter statistik
```

## Palet

| Token    | Nilai    |
|----------|----------|
| Hitam    | `#0a0a0a` |
| Putih    | `#fafafa` |
| Abu-abu  | skala `#151515` – `#f0f0f0` (aksen netral saja) |

Tidak ada warna mencolok. Highlight datang dari gradient monokrom, glow radial halus, dan tipografi.

## Tipografi

- Heading: **Space Grotesk** (Google Fonts)
- Body: **Inter** (Google Fonts)

## Responsif

Diuji pada lebar 375px (mobile), 768px (tablet), 1440px (desktop). Mobile-first; menu hamburger di bawah 768px.

## Performa

Total aset HTML+CSS+JS ≈ 45 KB (sebelum gzip), jauh di bawah budget 200KB. Font dimuat dari Google Fonts dengan `preconnect`.

## Aksesibilitas & fallback

- `prefers-reduced-motion`: semua animasi dimatikan, konten tetap tampil.
- Tanpa JS: konten tetap terlihat penuh (class `.js` dipasang via inline script sebelum CSS reveal aktif).
- Skip-link, aria-label pada kontrol menu & ikon sosial, kontras AA.

## Deploy 5 menit

Situs ini static murni — tidak ada build step. Konfigurasi header/cache/security sudah siap di `netlify.toml` dan `vercel.json`; tinggal pilih salah satu jalur di bawah.

### Netlify (drag-drop, tanpa Git)

1. Buka <https://app.netlify.com/drop>.
2. Seret **seluruh folder proyek ini** (bukan zip) ke area drop.
3. Netlify membaca `netlify.toml` otomatis: tanpa build, `publish = "."`, security headers + cache-control aset aktif seketika.
4. Setelah live, cek header via `curl -sI https://<site>.netlify.app/css/style.css` → harus ada `Cache-Control: public, max-age=604800, immutable` dan `Content-Security-Policy`.
5. (Opsional) `netlify deploy --prod` dari folder ini bila Netlify CLI terpasang dan sudah login.

### Vercel (import Git repo)

1. Push folder ini ke repo Git (GitHub/GitLab/Bitbucket).
2. Di <https://vercel.com/new> → **Import** repo tersebut.
3. Framework preset: **Other** (Vercel mendeteksi `vercel.json`; build command dikosongkan).
4. Deploy. Header dari `vercel.json` berlaku untuk semua respons.
5. Alternatif tanpa Git: `npx vercel` di folder ini, ikuti prompt (proyek tanpa build, output = root).

### Domain falconstudio.id

Belum di-connect — dilakukan kemudian setelah situs live:

- **Netlify**: Site configuration → Domain management → Add domain `falconstudio.id` (+ `www`), lalu tambahkan record DNS sesuai instruksi Netlify (A/ALIAS + CNAME untuk www).
- **Vercel**: Project → Settings → Domains → tambahkan `falconstudio.id`, arahkan DNS sesuai petunjuk (A `76.76.21.21` atau CNAME `cname.vercel-dns.com`).
- Setelah DNS propagasi, aktifkan HTTPS (otomatis di kedua platform) dan pertimbangkan redirect `www` → apex.
- Catatan: `sitemap.xml`, `robots.txt`, dan URL canonical/OG di `index.html` sudah memakai `https://falconstudio.id/` — tidak perlu diubah saat domain connect.

### Berkas terkait

| File | Fungsi |
|------|--------|
| `netlify.toml` | Publish root, security headers, cache 1 minggu aset, fallback 404 |
| `vercel.json` | Padanan headers untuk Vercel |
| `404.html` | Halaman error bermerek, link kembali ke `#hero` |

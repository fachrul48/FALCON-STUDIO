# Komponen: Device Mockup 3D (`.dv`)

Laptop + HP beranimasi 3D untuk kartu portofolio. Murni CSS; JS hanya untuk mengikuti kursor.

## Pemakaian

```html
<div class="pf-media has-dv">
  <div class="dv" aria-hidden="true">
    <div class="dv-float">
      <div class="dv-scene">
        <div class="dv-laptop">
          <div class="dv-lid"><img src="assets/portfolio/SLUG-laptop.webp" alt="" width="619" height="388" loading="lazy" decoding="async"></div>
          <div class="dv-deck"></div>
          <div class="dv-lip"></div>
        </div>
        <div class="dv-phone"><img src="assets/portfolio/SLUG-hp.webp" alt="" width="214" height="465" loading="lazy" decoding="async"></div>
      </div>
    </div>
  </div>
</div>
```

## Aset

| File | Rasio | Catatan |
|---|---|---|
| `SLUG-laptop.webp` | 619 × 388 (±16:10) | Termasuk bar browser. Sisi kanan boleh tertutup HP. |
| `SLUG-hp.webp` | ±214 × 465 (9:19.5) | Layar saja; bingkai dibuat CSS. |

## Gerak

| Keadaan | Perilaku | Durasi |
|---|---|---|
| Masuk layar | Layar laptop membuka | 1,1 s (tunda 0,25 s) |
| Diam | Seluruh adegan berayun, HP melayang | 7 s / 4,5 s, bolak-balik |
| Hover (mouse) | Adegan miring mengikuti kursor (±13° / ±6°) | transisi 0,5 s |
| `prefers-reduced-motion` | Diam, laptop sudah terbuka | — |
| Tanpa JS | Laptop terbuka, ayunan tetap jalan | — |

## Token & ukuran

- Easing: `--ease`.
- Semua ukuran memakai `cqw` (relatif lebar kartu), jadi tidak perlu breakpoint.
- Warna bodi perangkat sengaja tetap di tema terang dan gelap.

## Aksesibilitas

Dekoratif (`aria-hidden`, `alt=""`). Nama proyek dibaca dari judul kartu.

## Catatan rilis

`css/style.css` dan `js/main.js` di-cache `immutable` 7 hari. Naikkan `?v=` di `index.html` setiap kali keduanya berubah.

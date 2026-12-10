# Task 2 Brief: Replace Carousel Slides 1-5 with Real Projects

**Task:** Replace 5 existing mockup carousel slides with real project data (Slides 1-5 from Boss's portfolio).

**Files:**
- Modify: `index.html:214-268`

**Requirements:**

Exactly replace the 5 `.car-slide` articles (aria-label="1 dari 5" through "5 dari 5") with these 5 projects:

| Slide | Name | URL | Description |
|-------|------|-----|-------------|
| 1 | SIMPAN PAS | lapas-simpan-pas.web.app | Sistem Manajemen Narapidana & Dokumentasi Digital |
| 2 | Studio CPNY | studio-cpny.vercel.app | Platform Kreator Konten & Portfolio Digital |
| 3 | Conexat Indonesia | conexatindo.co.id | Layanan Digital Terdepan untuk Bisnis |
| 4 | Green Guard System | websiteabsensicdc.web.app | Sistem Absensi Digital & Manajemen Magang |
| 5 | Cek Tugas | cektugas.my.id | Platform Pengelolaan Tugas & Kolaborasi Tim |

**HTML Pattern (use for each slide):**
```html
<article class="car-slide" role="group" aria-roledescription="slide" aria-label="<N> dari 9">
  <div class="car-card">
    <div class="mock-bar"><i></i><i></i><i></i><span class="mock-url"><URL></span></div>
    <div class="car-body">
      [keep existing mock-cols/ml structure from original slide <N>]
    </div>
  </div>
  <p class="car-cap"><b><NAME></b><span><DESCRIPTION></span></p>
</article>
```

**Key changes:**
- Update `aria-label` from "X dari 5" → "X dari 9" (carousel now has 9 slides total)
- Update `.mock-url` text to real domain
- Update `<b>` to project name
- Update `<span>` to project description
- Keep existing `mock-bar`, `mock-body`, `mock-cols` structure for each slide (visual variety)

**Testing:**
- Reload http://localhost:8000
- Navigate carousel to slides 1-5
- Verify each shows correct name, URL, description
- No console errors
- Robot nods on slide advance (from earlier Task 1 of prior session)

**Commit:**
```bash
git add index.html
git commit -m "feat(portfolio): replace carousel slides 1-5 with real projects"
```
